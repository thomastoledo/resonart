import type { FeedbackInteraction, PriceRange } from "@prisma/client";

const priceRangeLabels: Record<PriceRange, string> = {
  UNDER_500: "Under 500 EUR",
  BETWEEN_500_1500: "500 to 1,500 EUR",
  BETWEEN_1500_5000: "1,500 to 5,000 EUR",
  ABOVE_5000: "Above 5,000 EUR"
};

class FeedbackService {
  summarizeArtworkInteractions(interactions: FeedbackInteraction[]) {
    const feedbacks = interactions.filter((interaction) => interaction.interactionType === "FEEDBACK");
    const skips = interactions.filter((interaction) => interaction.interactionType === "SKIP");
    const total = interactions.length;

    const purchaseIntent = {
      yes: feedbacks.filter((item) => item.purchaseIntent === true).length,
      maybe: feedbacks.filter((item) => item.purchaseIntent === false).length,
      unspecified: feedbacks.filter((item) => item.purchaseIntent == null).length
    };

    const priceDistribution = Object.entries(priceRangeLabels).map(([value, label]) => ({
      value,
      label,
      count: feedbacks.filter((item) => item.priceRange === value).length
    }));

    return {
      totalInteractions: total,
      feedbacks: feedbacks.length,
      skips: skips.length,
      feedbackRate: total === 0 ? 0 : Number(((feedbacks.length / total) * 100).toFixed(1)),
      purchaseIntent,
      priceDistribution,
      textFeedbacks: feedbacks
        .filter((item) => item.text)
        .map((item) => ({
          id: item.id,
          text: item.text,
          createdAt: item.createdAt
        }))
    };
  }
}

export const feedbackService = new FeedbackService();
