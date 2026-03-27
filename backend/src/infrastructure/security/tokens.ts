import jwt from "jsonwebtoken";
import { env } from "@/infrastructure/config/env.js";

export type JwtPayload = {
  artistId: string;
};

export const signAccessToken = (payload: JwtPayload) =>
  jwt.sign(payload, env.ACCESS_TOKEN_SECRET, {
    expiresIn: `${env.ACCESS_TOKEN_TTL_MINUTES}m`,
    subject: payload.artistId
  });

export const verifyAccessToken = (token: string) =>
  jwt.verify(token, env.ACCESS_TOKEN_SECRET) as JwtPayload & jwt.JwtPayload;
