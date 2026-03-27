import { Router } from "express";
import { authController } from "@/auth/controllers/auth.controller.js";
import { loginSchema, registerSchema, verifyEmailQuerySchema } from "@/auth/validators/auth.validators.js";
import { requireAuth } from "@/infrastructure/middleware/auth.middleware.js";
import { authRateLimiter, verificationRateLimiter } from "@/infrastructure/middleware/rate-limit.middleware.js";
import { validate } from "@/infrastructure/middleware/validate.middleware.js";

export const authRouter = Router();

authRouter.post("/register", authRateLimiter, validate({ body: registerSchema }), authController.register);
authRouter.post("/login", authRateLimiter, validate({ body: loginSchema }), authController.login);
authRouter.post("/logout", authController.logout);
authRouter.post("/refresh", authController.refresh);
authRouter.get("/me", requireAuth, authController.me);
authRouter.post("/resend-verification", verificationRateLimiter, requireAuth, authController.resendVerification);
authRouter.get(
  "/verify-email",
  verificationRateLimiter,
  validate({ query: verifyEmailQuerySchema }),
  authController.verifyEmail
);
