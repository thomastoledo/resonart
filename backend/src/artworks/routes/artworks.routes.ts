import { Router } from "express";
import { artworksController } from "@/artworks/controllers/artworks.controller.js";
import {
  createArtworkSchema,
  updateArtworkParamsSchema,
  updateArtworkSchema
} from "@/artworks/validators/artworks.validators.js";
import { requireAuth, requireVerifiedArtist } from "@/infrastructure/middleware/auth.middleware.js";
import { validate } from "@/infrastructure/middleware/validate.middleware.js";

export const artworksRouter = Router();

artworksRouter.use(requireAuth, requireVerifiedArtist);
artworksRouter.get("/", artworksController.list);
artworksRouter.post("/", validate({ body: createArtworkSchema }), artworksController.create);
artworksRouter.get("/:id", validate({ params: updateArtworkParamsSchema }), artworksController.getOne);
artworksRouter.patch(
  "/:id",
  validate({ params: updateArtworkParamsSchema, body: updateArtworkSchema }),
  artworksController.update
);
