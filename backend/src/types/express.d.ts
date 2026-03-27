import type { JwtPayload } from "@/infrastructure/security/tokens.js";

declare global {
  namespace Express {
    interface Request {
      auth?: JwtPayload;
    }
  }
}

export {};
