export type Artist = {
  id: string;
  email: string;
  slug: string;
  emailVerifiedAt: string | null;
  createdAt: string;
};

export type Artwork = {
  id: string;
  artistId: string;
  title: string;
  imageUrl: string;
  description: string | null;
  isArchived: boolean;
  createdAt: string;
  updatedAt: string;
};

export type DashboardSummary = {
  activeArtworks: number;
  publicSessions: number;
  feedbacks: number;
  skips: number;
  creditsRemaining: number;
  purchaseHistory: BillingPurchase[];
};

export type ArtworkMetrics = {
  id: string;
  title: string;
  isArchived: boolean;
  createdAt: string;
  totalInteractions: number;
  feedbacks: number;
  skips: number;
  feedbackRate: number;
};

export type ArtworkAnalytics = {
  artwork: {
    id: string;
    title: string;
    imageUrl: string;
    description: string | null;
    isArchived: boolean;
    createdAt: string;
  };
  analytics: {
    totalInteractions: number;
    feedbacks: number;
    skips: number;
    feedbackRate: number;
    purchaseIntent: {
      yes: number;
      maybe: number;
      unspecified: number;
    };
    priceDistribution: Array<{
      value: string;
      label: string;
      count: number;
    }>;
    textFeedbacks: Array<{
      id: string;
      text: string;
      createdAt: string;
    }>;
  };
};

export type BillingPurchase = {
  id: string;
  stripeCheckoutSessionId: string;
  amountCents: number;
  currency: string;
  creditsGranted: number;
  status: "PENDING" | "COMPLETED" | "CANCELLED" | "FAILED";
  createdAt: string;
  completedAt: string | null;
};

export type CreditsSummary = {
  balance: number;
  packAmountCents: number;
  packCredits: number;
  purchases: BillingPurchase[];
};

export type PublicArtwork = {
  id: string;
  title: string;
  imageUrl: string;
  description: string | null;
};

export type PublicCampaignState = {
  status: "READY" | "COMPLETE" | "SUSPENDED";
  creditsRemaining: number;
  artwork: PublicArtwork | null;
};
