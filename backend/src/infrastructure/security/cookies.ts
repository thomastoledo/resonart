import type { CookieOptions, Response } from "express";
import { env } from "@/infrastructure/config/env.js";

const baseCookieOptions: CookieOptions = {
  httpOnly: true,
  sameSite: "lax",
  secure: env.isProduction,
  signed: true,
  path: "/"
};

export const refreshTokenCookieName = "resonart_refresh";

export const setRefreshTokenCookie = (response: Response, token: string) => {
  response.cookie(refreshTokenCookieName, token, {
    ...baseCookieOptions,
    maxAge: env.REFRESH_TOKEN_TTL_DAYS * 24 * 60 * 60 * 1000
  });
};

export const clearRefreshTokenCookie = (response: Response) => {
  response.clearCookie(refreshTokenCookieName, baseCookieOptions);
};

export const publicSessionCookieName = (slug: string) =>
  `resonart_public_${slug.replace(/[^a-z0-9_-]/gi, "")}`;

export const setPublicSessionCookie = (response: Response, slug: string, token: string) => {
  response.cookie(publicSessionCookieName(slug), token, {
    ...baseCookieOptions,
    maxAge: 30 * 24 * 60 * 60 * 1000
  });
};
