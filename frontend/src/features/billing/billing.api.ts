import { apiRequest } from "@/api/client";
import type { BillingPurchase, CreditsSummary } from "@/types/api";

export const getCreditsSummary = () =>
  apiRequest<CreditsSummary>("/billing/credits", {
    method: "GET",
    auth: true
  });

export const createCheckoutSession = () =>
  apiRequest<{ checkoutUrl: string | null; sessionId: string }>("/billing/checkout-session", {
    method: "POST",
    auth: true,
    body: JSON.stringify({})
  });

export const getBillingHistory = () =>
  apiRequest<BillingPurchase[]>("/billing/history", {
    method: "GET",
    auth: true
  });
