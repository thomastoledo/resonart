import type { Request, Response } from "express";
import { artworksService } from "@/artworks/services/artworks.service.js";
import { asyncHandler } from "@/infrastructure/utils/async-handler.js";
import { AppError } from "@/infrastructure/utils/errors.js";

class ArtworksController {
  list = asyncHandler(async (request: Request, response: Response) => {
    if (!request.auth?.artistId) {
      throw new AppError(401, "UNAUTHORIZED", "Authentication is required.");
    }

    const artworks = await artworksService.listArtworks(request.auth.artistId);
    response.json({ data: artworks });
  });

  create = asyncHandler(async (request: Request, response: Response) => {
    if (!request.auth?.artistId) {
      throw new AppError(401, "UNAUTHORIZED", "Authentication is required.");
    }

    const artwork = await artworksService.createArtwork(request.auth.artistId, request.body);
    response.status(201).json({ data: artwork });
  });

  update = asyncHandler(async (request: Request, response: Response) => {
    if (!request.auth?.artistId) {
      throw new AppError(401, "UNAUTHORIZED", "Authentication is required.");
    }

    const artwork = await artworksService.updateArtwork(
      request.auth.artistId,
      String(request.params.id),
      request.body
    );

    response.json({ data: artwork });
  });

  getOne = asyncHandler(async (request: Request, response: Response) => {
    if (!request.auth?.artistId) {
      throw new AppError(401, "UNAUTHORIZED", "Authentication is required.");
    }

    const artwork = await artworksService.getArtwork(request.auth.artistId, String(request.params.id));
    response.json({ data: artwork });
  });
}

export const artworksController = new ArtworksController();
