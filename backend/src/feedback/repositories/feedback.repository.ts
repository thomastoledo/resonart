import type { Prisma, PrismaClient, PriceRange } from "@prisma/client";
import { prisma } from "@/infrastructure/prisma/client.js";

type DbClient = PrismaClient | Prisma.TransactionClient;

class FeedbackRepository {
  async hasInteraction(artworkId: string, publicSessionId: string, db: DbClient = prisma) {
    const interaction = await db.feedbackInteraction.findUnique({
      where: {
        artworkId_publicSessionId: {
          artworkId,
          publicSessionId
        }
      },
      select: { id: true }
    });

    return Boolean(interaction);
  }

  async createInteraction(
    data: {
      artworkId: string;
      publicSessionId: string;
      interactionType: "SKIP" | "FEEDBACK";
      text?: string | null;
      priceRange?: PriceRange | null;
      purchaseIntent?: boolean | null;
    },
    db: DbClient = prisma
  ) {
    return db.feedbackInteraction.create({
      data
    });
  }

  async listArtworkInteractions(artworkId: string, db: DbClient = prisma) {
    return db.feedbackInteraction.findMany({
      where: { artworkId },
      orderBy: { createdAt: "desc" }
    });
  }
}

export const feedbackRepository = new FeedbackRepository();
