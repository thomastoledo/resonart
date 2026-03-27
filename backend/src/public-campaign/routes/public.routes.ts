import { Router } from "express";
import { publicController } from "@/public-campaign/controllers/public.controller.js";
import {
  publicInteractionSchema,
  publicSessionSchema,
  publicSlugParamsSchema
} from "@/public-campaign/validators/public.validators.js";
import { publicInteractionRateLimiter } from "@/infrastructure/middleware/rate-limit.middleware.js";
import { validate } from "@/infrastructure/middleware/validate.middleware.js";

export const publicRouter = Router();

publicRouter.post("/session", validate({ body: publicSessionSchema }), publicController.createSession);
publicRouter.get(
  "/campaign/:slug/next-artwork",
  validate({ params: publicSlugParamsSchema }),
  publicController.nextArtwork
);
publicRouter.post(
  "/campaign/:slug/interactions",
  publicInteractionRateLimiter,
  validate({ params: publicSlugParamsSchema, body: publicInteractionSchema }),
  publicController.submitInteraction
);
