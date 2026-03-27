import type { Request, Response } from "express";
import { publicSessionCookieName, setPublicSessionCookie } from "@/infrastructure/security/cookies.js";
import { asyncHandler } from "@/infrastructure/utils/async-handler.js";
import { publicCampaignService } from "@/public-campaign/services/public-campaign.service.js";

const readPublicSessionCookie = (request: Request, slug: string) => {
  const cookieValue = request.signedCookies?.[publicSessionCookieName(slug)];
  return typeof cookieValue === "string" ? cookieValue : null;
};

class PublicController {
  createSession = asyncHandler(async (request: Request, response: Response) => {
    const slug = request.body.slug;
    const result = await publicCampaignService.ensureSession(slug, readPublicSessionCookie(request, slug));

    if (result.isNewSession) {
      setPublicSessionCookie(response, slug, result.rawToken);
    }

    response.status(201).json({
      data: {
        sessionCreated: result.isNewSession
      }
    });
  });

  nextArtwork = asyncHandler(async (request: Request, response: Response) => {
    const slug = String(request.params.slug);
    const result = await publicCampaignService.getNextArtwork(slug, readPublicSessionCookie(request, slug));

    if (result.session.isNewSession) {
      setPublicSessionCookie(response, slug, result.session.rawToken);
    }

    response.json({
      data: {
        status: result.status,
        creditsRemaining: result.creditsRemaining,
        artwork: "artwork" in result ? result.artwork : null
      }
    });
  });

  submitInteraction = asyncHandler(async (request: Request, response: Response) => {
    const slug = String(request.params.slug);
    const result = await publicCampaignService.submitInteraction(
      slug,
      readPublicSessionCookie(request, slug),
      request.body
    );

    if (result.session.isNewSession) {
      setPublicSessionCookie(response, slug, result.session.rawToken);
    }

    response.status(201).json({
      data: {
        interactionId: result.interaction.id
      }
    });
  });
}

export const publicController = new PublicController();
