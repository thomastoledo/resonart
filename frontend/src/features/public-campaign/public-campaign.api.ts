import { apiRequest } from "@/api/client";
import type { PublicCampaignState } from "@/types/api";

export const createPublicSession = (slug: string) =>
  apiRequest<{ sessionCreated: boolean }>("/public/session", {
    method: "POST",
    body: JSON.stringify({ slug })
  });

export const getNextArtwork = (slug: string) =>
  apiRequest<PublicCampaignState>(`/public/campaign/${slug}/next-artwork`, {
    method: "GET"
  });

export const submitPublicInteraction = (
  slug: string,
  input:
    | { artworkId: string; interactionType: "SKIP" }
    | {
        artworkId: string;
        interactionType: "FEEDBACK";
        text: string;
        priceRange?: "UNDER_500" | "BETWEEN_500_1500" | "BETWEEN_1500_5000" | "ABOVE_5000" | null;
        purchaseIntent?: boolean;
      }
) =>
  apiRequest<{ interactionId: string }>(`/public/campaign/${slug}/interactions`, {
    method: "POST",
    body: JSON.stringify(input)
  });
