import type { Request, Response } from "express";
import { dashboardService } from "@/dashboard/services/dashboard.service.js";
import { asyncHandler } from "@/infrastructure/utils/async-handler.js";
import { AppError } from "@/infrastructure/utils/errors.js";

class DashboardController {
  summary = asyncHandler(async (request: Request, response: Response) => {
    if (!request.auth?.artistId) {
      throw new AppError(401, "UNAUTHORIZED", "Authentication is required.");
    }

    const summary = await dashboardService.getSummary(request.auth.artistId);
    response.json({ data: summary });
  });

  artworks = asyncHandler(async (request: Request, response: Response) => {
    if (!request.auth?.artistId) {
      throw new AppError(401, "UNAUTHORIZED", "Authentication is required.");
    }

    const artworks = await dashboardService.getArtworkTable(request.auth.artistId);
    response.json({ data: artworks });
  });

  artworkDetail = asyncHandler(async (request: Request, response: Response) => {
    if (!request.auth?.artistId) {
      throw new AppError(401, "UNAUTHORIZED", "Authentication is required.");
    }

    const detail = await dashboardService.getArtworkDetail(request.auth.artistId, String(request.params.id));
    response.json({ data: detail });
  });
}

export const dashboardController = new DashboardController();
