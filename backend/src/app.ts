import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import helmet from "helmet";
import { authRouter } from "@/auth/routes/auth.routes.js";
import { artworksRouter } from "@/artworks/routes/artworks.routes.js";
import { billingController } from "@/billing/controllers/billing.controller.js";
import { billingRouter } from "@/billing/routes/billing.routes.js";
import { dashboardRouter } from "@/dashboard/routes/dashboard.routes.js";
import { env } from "@/infrastructure/config/env.js";
import { emailService } from "@/infrastructure/email/email.factory.js";
import { errorMiddleware } from "@/infrastructure/middleware/error.middleware.js";
import { notFoundMiddleware } from "@/infrastructure/middleware/not-found.middleware.js";
import { httpLogger } from "@/infrastructure/logger/logger.js";
import { publicRouter } from "@/public-campaign/routes/public.routes.js";

void emailService;

export const createApp = () => {
  const app = express();

  if (env.TRUST_PROXY) {
    app.set("trust proxy", 1);
  }

  app.use(httpLogger);

  app.post(
    "/api/billing/webhook",
    express.raw({ type: "application/json" }),
    billingController.handleWebhook
  );

  app.use(
    cors({
      origin: (origin, callback) => {
        if (!origin || env.corsOrigins.includes(origin)) {
          return callback(null, true);
        }

        return callback(new Error("Origin not allowed by CORS"));
      },
      credentials: true
    })
  );

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: "cross-origin" }
    })
  );
  app.use(express.json({ limit: "1mb" }));
  app.use(express.urlencoded({ extended: false }));
  app.use(cookieParser([env.COOKIE_SIGNING_SECRET, env.PUBLIC_SESSION_COOKIE_SIGNING_SECRET]));

  app.get("/api/health", (_request, response) => {
    response.json({ status: "ok" });
  });

  app.use("/api/auth", authRouter);
  app.use("/api/artworks", artworksRouter);
  app.use("/api/public", publicRouter);
  app.use("/api/dashboard", dashboardRouter);
  app.use("/api/billing", billingRouter);

  app.use(notFoundMiddleware);
  app.use(errorMiddleware);

  return app;
};
