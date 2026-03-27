import type { NextFunction, Request, Response } from "express";
import { artistsRepository } from "@/artists/repositories/artists.repository.js";
import { verifyAccessToken } from "@/infrastructure/security/tokens.js";
import { AppError } from "@/infrastructure/utils/errors.js";

const readBearerToken = (request: Request) => {
  const header = request.header("authorization");
  if (!header || !header.startsWith("Bearer ")) {
    return null;
  }

  return header.slice("Bearer ".length);
};

export const requireAuth = async (request: Request, _response: Response, next: NextFunction) => {
  const token = readBearerToken(request);

  if (!token) {
    return next(new AppError(401, "UNAUTHORIZED", "Authentication is required."));
  }

  try {
    const payload = verifyAccessToken(token);
    request.auth = {
      artistId: payload.artistId
    };
    return next();
  } catch {
    return next(new AppError(401, "UNAUTHORIZED", "Authentication is required."));
  }
};

export const requireVerifiedArtist = async (
  request: Request,
  _response: Response,
  next: NextFunction
) => {
  if (!request.auth?.artistId) {
    return next(new AppError(401, "UNAUTHORIZED", "Authentication is required."));
  }

  const artist = await artistsRepository.findById(request.auth.artistId);

  if (!artist) {
    return next(new AppError(401, "UNAUTHORIZED", "Authentication is required."));
  }

  if (!artist.emailVerifiedAt) {
    return next(
      new AppError(
        403,
        "EMAIL_NOT_VERIFIED",
        "Please verify your email address before accessing the dashboard."
      )
    );
  }

  return next();
};
