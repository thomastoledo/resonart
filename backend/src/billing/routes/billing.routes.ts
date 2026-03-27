import { Router } from "express";
import { billingController } from "@/billing/controllers/billing.controller.js";
import { checkoutSessionSchema } from "@/billing/validators/billing.validators.js";
import { requireAuth, requireVerifiedArtist } from "@/infrastructure/middleware/auth.middleware.js";
import { billingRateLimiter } from "@/infrastructure/middleware/rate-limit.middleware.js";
import { validate } from "@/infrastructure/middleware/validate.middleware.js";

export const billingRouter = Router();

billingRouter.use(requireAuth, requireVerifiedArtist);
billingRouter.get("/credits", billingController.credits);
billingRouter.get("/history", billingController.history);
billingRouter.post(
  "/checkout-session",
  billingRateLimiter,
  validate({ body: checkoutSessionSchema }),
  billingController.createCheckoutSession
);
