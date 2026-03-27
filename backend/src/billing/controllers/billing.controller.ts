import type { Request, Response } from "express";
import { billingService } from "@/billing/services/billing.service.js";
import { asyncHandler } from "@/infrastructure/utils/async-handler.js";
import { AppError } from "@/infrastructure/utils/errors.js";

class BillingController {
  credits = asyncHandler(async (request: Request, response: Response) => {
    if (!request.auth?.artistId) {
      throw new AppError(401, "UNAUTHORIZED", "Authentication is required.");
    }

    const summary = await billingService.getCreditsSummary(request.auth.artistId);
    response.json({ data: summary });
  });

  createCheckoutSession = asyncHandler(async (request: Request, response: Response) => {
    if (!request.auth?.artistId) {
      throw new AppError(401, "UNAUTHORIZED", "Authentication is required.");
    }

    const checkout = await billingService.createCheckoutSession(request.auth.artistId);
    response.status(201).json({ data: checkout });
  });

  history = asyncHandler(async (request: Request, response: Response) => {
    if (!request.auth?.artistId) {
      throw new AppError(401, "UNAUTHORIZED", "Authentication is required.");
    }

    const history = await billingService.listHistory(request.auth.artistId);
    response.json({ data: history });
  });

  handleWebhook = asyncHandler(async (request: Request, response: Response) => {
    const signature = request.header("stripe-signature");

    if (!signature) {
      throw new AppError(400, "MISSING_STRIPE_SIGNATURE", "Missing Stripe signature.");
    }

    const result = await billingService.handleWebhook(request.body as Buffer, signature);
    response.json(result);
  });
}

export const billingController = new BillingController();
