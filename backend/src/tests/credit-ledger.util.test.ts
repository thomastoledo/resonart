import { describe, expect, it } from "vitest";
import { calculateCreditBalance } from "@/billing/services/credit-ledger.util.js";

describe("calculateCreditBalance", () => {
  it("sums positive and negative ledger amounts", () => {
    const balance = calculateCreditBalance([
      { amount: 100 },
      { amount: 500 },
      { amount: -1 },
      { amount: -1 },
      { amount: -8 }
    ]);

    expect(balance).toBe(590);
  });
});
