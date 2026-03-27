import { billingService } from "@/billing/services/billing.service.js";
import { feedbackService } from "@/feedback/services/feedback.service.js";
import { AppError } from "@/infrastructure/utils/errors.js";
import { dashboardRepository } from "@/dashboard/repositories/dashboard.repository.js";

class DashboardService {
  async getSummary(artistId: string) {
    const [summary, balance, purchases] = await Promise.all([
      dashboardRepository.getArtistSummary(artistId),
      billingService.getBalance(artistId),
      billingService.listHistory(artistId)
    ]);

    const feedbacks = summary.interactions.filter((item) => item.interactionType === "FEEDBACK").length;
    const skips = summary.interactions.filter((item) => item.interactionType === "SKIP").length;

    return {
      activeArtworks: summary.activeArtworks,
      publicSessions: summary.publicSessions,
      feedbacks,
      skips,
      creditsRemaining: balance,
      purchaseHistory: purchases
    };
  }

  async getArtworkTable(artistId: string) {
    const artworks = await dashboardRepository.getArtistArtworksWithInteractions(artistId);

    return artworks.map((artwork) => {
      const totalInteractions = artwork.interactions.length;
      const feedbacks = artwork.interactions.filter((item) => item.interactionType === "FEEDBACK").length;
      const skips = artwork.interactions.filter((item) => item.interactionType === "SKIP").length;

      return {
        id: artwork.id,
        title: artwork.title,
        isArchived: artwork.isArchived,
        createdAt: artwork.createdAt,
        totalInteractions,
        feedbacks,
        skips,
        feedbackRate: totalInteractions === 0 ? 0 : Number(((feedbacks / totalInteractions) * 100).toFixed(1))
      };
    });
  }

  async getArtworkDetail(artistId: string, artworkId: string) {
    const artwork = await dashboardRepository.getArtworkWithInteractions(artistId, artworkId);

    if (!artwork) {
      throw new AppError(404, "ARTWORK_NOT_FOUND", "Artwork was not found.");
    }

    return {
      artwork: {
        id: artwork.id,
        title: artwork.title,
        imageUrl: artwork.imageUrl,
        description: artwork.description,
        isArchived: artwork.isArchived,
        createdAt: artwork.createdAt
      },
      analytics: feedbackService.summarizeArtworkInteractions(artwork.interactions)
    };
  }
}

export const dashboardService = new DashboardService();
