import { beforeEach, describe, expect, it, vi } from "vitest";

const mockGetCreditBalance = vi.fn();
const mockCreateCreditLedgerEntry = vi.fn();
const mockCreateProcessedWebhookEvent = vi.fn();
const mockFindPurchaseBySessionId = vi.fn();
const mockUpdatePurchaseBySessionId = vi.fn();
const mockCreatePurchase = vi.fn();
const mockConstructWebhookEvent = vi.fn();
const mockTransaction = vi.fn();

vi.mock("@/billing/repositories/billing.repository.js", () => ({
  billingRepository: {
    getCreditBalance: mockGetCreditBalance,
    createCreditLedgerEntry: mockCreateCreditLedgerEntry,
    createProcessedWebhookEvent: mockCreateProcessedWebhookEvent,
    findPurchaseBySessionId: mockFindPurchaseBySessionId,
    updatePurchaseBySessionId: mockUpdatePurchaseBySessionId,
    createPurchase: mockCreatePurchase,
    listPurchases: vi.fn().mockResolvedValue([])
  }
}));

vi.mock("@/billing/services/stripe.service.js", () => ({
  stripeService: {
    createCheckoutSession: vi.fn(),
    constructWebhookEvent: mockConstructWebhookEvent
  }
}));

vi.mock("@/artists/repositories/artists.repository.js", () => ({
  artistsRepository: {
    findById: vi.fn()
  }
}));

vi.mock("@/infrastructure/prisma/client.js", () => ({
  prisma: {
    $transaction: mockTransaction
  }
}));

describe("BillingService", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockTransaction.mockImplementation(async (handler: (db: object) => Promise<unknown>) => handler({}));
  });

  it("records a consumption ledger entry when balance is sufficient", async () => {
    const { BillingService } = await import("@/billing/services/billing.service.js");
    const service = new BillingService();
    mockGetCreditBalance.mockResolvedValue(5);
    mockCreateCreditLedgerEntry.mockResolvedValue({
      id: "ledger_1"
    });

    await service.consumeCredit({
      artistId: "artist_1",
      sourceReference: "interaction:abc",
      reason: "Public campaign interaction"
    });

    expect(mockCreateCreditLedgerEntry).toHaveBeenCalledWith(
      expect.objectContaining({
        artistId: "artist_1",
        amount: -1,
        sourceReference: "interaction:abc"
      }),
      expect.anything()
    );
  });

  it("ignores duplicate stripe webhook events idempotently", async () => {
    const { BillingService } = await import("@/billing/services/billing.service.js");
    const service = new BillingService();

    mockConstructWebhookEvent.mockReturnValue({
      id: "evt_1",
      type: "checkout.session.completed",
      data: {
        object: {
          id: "cs_test_1",
          payment_status: "paid",
          metadata: { artistId: "artist_1" },
          currency: "eur"
        }
      }
    });
    mockCreateProcessedWebhookEvent.mockRejectedValue({ code: "P2002" });

    const result = await service.handleWebhook(Buffer.from("{}"), "signature");

    expect(result).toEqual({
      received: true,
      ignored: true
    });
  });
});
