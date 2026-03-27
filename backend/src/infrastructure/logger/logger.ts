import pino from "pino";
import type { NextFunction, Request, Response } from "express";
import { env } from "@/infrastructure/config/env.js";

export const logger = pino({
  level: env.LOG_LEVEL,
  redact: {
    paths: [
      "req.headers.authorization",
      "req.headers.cookie",
      "res.headers['set-cookie']",
      "body.password",
      "body.token"
    ],
    censor: "[REDACTED]"
  },
  transport: env.isDevelopment
    ? {
        target: "pino-pretty",
        options: {
          colorize: true
        }
      }
    : undefined
});

export const httpLogger = (request: Request, response: Response, next: NextFunction) => {
  const startedAt = Date.now();

  response.on("finish", () => {
    logger.info(
      {
        method: request.method,
        path: request.originalUrl,
        statusCode: response.statusCode,
        durationMs: Date.now() - startedAt
      },
      "HTTP request completed"
    );
  });

  next();
};
