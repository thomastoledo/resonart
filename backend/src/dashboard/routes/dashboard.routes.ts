import { Router } from "express";
import { dashboardController } from "@/dashboard/controllers/dashboard.controller.js";
import { artworkParamsSchema } from "@/dashboard/validators/dashboard.validators.js";
import { requireAuth, requireVerifiedArtist } from "@/infrastructure/middleware/auth.middleware.js";
import { validate } from "@/infrastructure/middleware/validate.middleware.js";

export const dashboardRouter = Router();

dashboardRouter.use(requireAuth, requireVerifiedArtist);
dashboardRouter.get("/summary", dashboardController.summary);
dashboardRouter.get("/artworks", dashboardController.artworks);
dashboardRouter.get(
  "/artworks/:id",
  validate({ params: artworkParamsSchema }),
  dashboardController.artworkDetail
);
