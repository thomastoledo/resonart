import rateLimit from "express-rate-limit";

const defaultMessage = {
  error: {
    code: "RATE_LIMITED",
    message: "Too many attempts. Please wait a moment before trying again."
  }
};

const buildLimiter = (max: number, windowMs = 15 * 60 * 1000) =>
  rateLimit({
    windowMs,
    max,
    standardHeaders: true,
    legacyHeaders: false,
    message: defaultMessage
  });

export const authRateLimiter = buildLimiter(10);
export const verificationRateLimiter = buildLimiter(8);
export const billingRateLimiter = buildLimiter(20);
export const publicInteractionRateLimiter = buildLimiter(60, 60 * 1000);
