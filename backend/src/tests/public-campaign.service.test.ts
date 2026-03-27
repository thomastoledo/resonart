import { beforeEach, describe, expect, it, vi } from "vitest";

const mockFindArtistBySlug = vi.fn();
const mockFindSessionByTokenHash = vi.fn();
const mockTouchSession = vi.fn();
const mockCreateSession = vi.fn();
const mockListUnseenArtworks = vi.fn();
const mockFindActiveArtworkForArtist = vi.fn();
const mockGetBalance = vi.fn();
const mockConsumeCredit = vi.fn();
const mockHasInteraction = vi.fn();
const mockCreateInteraction = vi.fn();
const mockTransaction = vi.fn();

vi.mock("@/public-campaign/repositories/public.repository.js", () => ({
  publicCampaignRepository: {
    findArtistBySlug: mockFindArtistBySlug,
    findSessionByTokenHash: mockFindSessionByTokenHash,
    touchSession: mockTouchSession,
    createSession: mockCreateSession,
    listUnseenArtworks: mockListUnseenArtworks,
    findActiveArtworkForArtist: mockFindActiveArtworkForArtist
  }
}));

vi.mock("@/billing/services/billing.service.js", () => ({
  billingService: {
    getBalance: mockGetBalance,
    consumeCredit: mockConsumeCredit
  }
}));

vi.mock("@/feedback/repositories/feedback.repository.js", () => ({
  feedbackRepository: {
    hasInteraction: mockHasInteraction,
    createInteraction: mockCreateInteraction
  }
}));

vi.mock("@/infrastructure/prisma/client.js", () => ({
  prisma: {
    $transaction: mockTransaction
  }
}));

describe("PublicCampaignService", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockTransaction.mockImplementation(async (handler: (db: object) => Promise<unknown>) => handler({}));
    mockFindArtistBySlug.mockResolvedValue({ id: "artist_1", slug: "atelier-demo" });
    mockFindSessionByTokenHash.mockResolvedValue({ id: "session_1" });
  });

  it("selects a next unseen artwork without repeating the same session path", async () => {
    const { PublicCampaignService } = await import("@/public-campaign/services/public-campaign.service.js");
    const service = new PublicCampaignService(() => 0.51);

    mockGetBalance.mockResolvedValue(12);
    mockListUnseenArtworks.mockResolvedValue([
      { id: "artwork_1", title: "A", imageUrl: "https://example.com/1.jpg", description: null },
      { id: "artwork_2", title: "B", imageUrl: "https://example.com/2.jpg", description: null },
      { id: "artwork_3", title: "C", imageUrl: "https://example.com/3.jpg", description: null }
    ]);

    const result = await service.getNextArtwork("atelier-demo", "existing-session-token");

    expect(result.status).toBe("READY");
    expect(result.artwork?.id).toBe("artwork_2");
    expect(mockTouchSession).toHaveBeenCalledWith("session_1");
  });

  it("does not consume a credit if interaction creation fails", async () => {
    const { PublicCampaignService } = await import("@/public-campaign/services/public-campaign.service.js");
    const service = new PublicCampaignService();

    mockFindActiveArtworkForArtist.mockResolvedValue({
      id: "artwork_1",
      artistId: "artist_1"
    });
    mockHasInteraction.mockResolvedValue(false);
    mockCreateInteraction.mockRejectedValue(new Error("write failed"));

    await expect(
      service.submitInteraction("atelier-demo", "existing-session-token", {
        artworkId: "artwork_1",
        interactionType: "SKIP"
      })
    ).rejects.toThrow("write failed");

    expect(mockConsumeCredit).not.toHaveBeenCalled();
  });
});
