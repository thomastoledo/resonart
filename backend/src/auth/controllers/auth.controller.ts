import type { Request, Response } from "express";
import { refreshTokenCookieName, clearRefreshTokenCookie, setRefreshTokenCookie } from "@/infrastructure/security/cookies.js";
import { asyncHandler } from "@/infrastructure/utils/async-handler.js";
import { AppError } from "@/infrastructure/utils/errors.js";
import { authService } from "@/auth/services/auth.service.js";

const sessionContextFromRequest = (request: Request) => ({
  ipAddress: request.ip ?? null,
  userAgent: request.header("user-agent") ?? null
});

class AuthController {
  register = asyncHandler(async (request: Request, response: Response) => {
    const result = await authService.register(request.body, sessionContextFromRequest(request));
    setRefreshTokenCookie(response, result.refreshToken);

    response.status(201).json({
      data: {
        artist: result.artist,
        accessToken: result.accessToken
      }
    });
  });

  login = asyncHandler(async (request: Request, response: Response) => {
    const result = await authService.login(request.body, sessionContextFromRequest(request));
    setRefreshTokenCookie(response, result.refreshToken);

    response.json({
      data: {
        artist: result.artist,
        accessToken: result.accessToken
      }
    });
  });

  logout = asyncHandler(async (request: Request, response: Response) => {
    const refreshToken = request.signedCookies?.[refreshTokenCookieName];
    await authService.logout(typeof refreshToken === "string" ? refreshToken : undefined);
    clearRefreshTokenCookie(response);
    response.status(204).send();
  });

  refresh = asyncHandler(async (request: Request, response: Response) => {
    const refreshToken = request.signedCookies?.[refreshTokenCookieName];
    if (typeof refreshToken !== "string") {
      throw new AppError(401, "UNAUTHORIZED", "Session could not be refreshed.");
    }

    const result = await authService.refresh(refreshToken, sessionContextFromRequest(request));
    setRefreshTokenCookie(response, result.refreshToken);

    response.json({
      data: {
        artist: result.artist,
        accessToken: result.accessToken
      }
    });
  });

  me = asyncHandler(async (request: Request, response: Response) => {
    if (!request.auth?.artistId) {
      throw new AppError(401, "UNAUTHORIZED", "Authentication is required.");
    }

    const artist = await authService.getMe(request.auth.artistId);
    response.json({ data: artist });
  });

  resendVerification = asyncHandler(async (request: Request, response: Response) => {
    if (!request.auth?.artistId) {
      throw new AppError(401, "UNAUTHORIZED", "Authentication is required.");
    }

    const result = await authService.resendVerification(request.auth.artistId);
    response.json({
      data: {
        message: result.alreadyVerified
          ? "Your email is already verified."
          : "A new verification email has been sent."
      }
    });
  });

  verifyEmail = asyncHandler(async (request: Request, response: Response) => {
    const result = await authService.verifyEmail(String(request.query.token));
    response.json({
      data: result
    });
  });
}

export const authController = new AuthController();
