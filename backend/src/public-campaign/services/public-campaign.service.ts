import { Prisma } from "@prisma/client";
import { billingService } from "@/billing/services/billing.service.js";
import { feedbackRepository } from "@/feedback/repositories/feedback.repository.js";
import { publicCampaignRepository } from "@/public-campaign/repositories/public.repository.js";
import { prisma } from "@/infrastructure/prisma/client.js";
import { generateOpaqueToken, hashToken } from "@/infrastructure/utils/crypto.js";
import { AppError } from "@/infrastructure/utils/errors.js";
import { sanitizeOptionalText } from "@/infrastructure/utils/sanitize.js";

type EnsureSessionResult = {
  artist: {
    id: string;
    slug: string;
  };
  session: {
    id: string;
  };
  rawToken: string;
  isNewSession: boolean;
};

export const chooseArtwork = <T>(artworks: T[], random = Math.random) => {
  if (artworks.length === 0) {
    return null;
  }

  const index = Math.floor(random() * artworks.length);
  return artworks[index] ?? artworks[0] ?? null;
};

export class PublicCampaignService {
  constructor(private readonly random = Math.random) {}

  async ensureSession(slug: string, existingRawToken?: string | null): Promise<EnsureSessionResult> {
    const artist = await publicCampaignRepository.findArtistBySlug(slug);

    if (!artist) {
      throw new AppError(404, "CAMPAIGN_NOT_FOUND", "This campaign could not be found.");
    }

    if (existingRawToken) {
      const existingSession = await publicCampaignRepository.findSessionByTokenHash(
        artist.id,
        hashToken(existingRawToken)
      );

      if (existingSession) {
        await publicCampaignRepository.touchSession(existingSession.id);
        return {
          artist: { id: artist.id, slug: artist.slug },
          session: { id: existingSession.id },
          rawToken: existingRawToken,
          isNewSession: false
        };
      }
    }

    const rawToken = generateOpaqueToken(40);
    const session = await publicCampaignRepository.createSession(artist.id, hashToken(rawToken));

    return {
      artist: { id: artist.id, slug: artist.slug },
      session: { id: session.id },
      rawToken,
      isNewSession: true
    };
  }

  async getNextArtwork(slug: string, existingRawToken?: string | null) {
    const context = await this.ensureSession(slug, existingRawToken);
    const balance = await billingService.getBalance(context.artist.id);

    if (balance < 1) {
      return {
        status: "SUSPENDED" as const,
        creditsRemaining: balance,
        session: context
      };
    }

    const unseenArtworks = await publicCampaignRepository.listUnseenArtworks(
      context.artist.id,
      context.session.id
    );

    const artwork = chooseArtwork(unseenArtworks, this.random);
    if (!artwork) {
      return {
        status: "COMPLETE" as const,
        creditsRemaining: balance,
        session: context
      };
    }

    return {
      status: "READY" as const,
      creditsRemaining: balance,
      session: context,
      artwork: {
        id: artwork.id,
        title: artwork.title,
        imageUrl: artwork.imageUrl,
        description: artwork.description
      }
    };
  }

  async submitInteraction(
    slug: string,
    existingRawToken: string | null | undefined,
    input: {
      artworkId: string;
      interactionType: "SKIP" | "FEEDBACK";
      text?: string | null;
      priceRange?: "UNDER_500" | "BETWEEN_500_1500" | "BETWEEN_1500_5000" | "ABOVE_5000" | null;
      purchaseIntent?: boolean | null;
    }
  ) {
    const context = await this.ensureSession(slug, existingRawToken);

    const interaction = await prisma.$transaction(
      async (db) => {
        const artwork = await publicCampaignRepository.findActiveArtworkForArtist(
          input.artworkId,
          context.artist.id,
          db
        );

        if (!artwork) {
          throw new AppError(404, "ARTWORK_NOT_FOUND", "Artwork was not found.");
        }

        const alreadySeen = await feedbackRepository.hasInteraction(artwork.id, context.session.id, db);
        if (alreadySeen) {
          throw new AppError(409, "INTERACTION_ALREADY_RECORDED", "This artwork has already been seen in this session.");
        }

        const createdInteraction = await feedbackRepository.createInteraction(
          {
            artworkId: artwork.id,
            publicSessionId: context.session.id,
            interactionType: input.interactionType,
            text:
              input.interactionType === "FEEDBACK" ? sanitizeOptionalText(input.text) : null,
            priceRange: input.interactionType === "FEEDBACK" ? input.priceRange ?? null : null,
            purchaseIntent:
              input.interactionType === "FEEDBACK" ? input.purchaseIntent ?? null : null
          },
          db
        );

        await billingService.consumeCredit(
          {
            artistId: context.artist.id,
            sourceReference: `interaction:${createdInteraction.id}`,
            reason: "Public campaign interaction",
            metadata: {
              artworkId: artwork.id,
              publicSessionId: context.session.id,
              interactionType: createdInteraction.interactionType
            }
          },
          db
        );

        return createdInteraction;
      },
      {
        isolationLevel: Prisma.TransactionIsolationLevel.Serializable
      }
    );

    return {
      interaction,
      session: context
    };
  }
}

export const publicCampaignService = new PublicCampaignService();
