import type { NextFunction, Request, Response } from "express";
import { ZodError } from "zod";
import { env } from "@/infrastructure/config/env.js";
import { logger } from "@/infrastructure/logger/logger.js";
import { AppError, isAppError } from "@/infrastructure/utils/errors.js";

export const errorMiddleware = (
  error: unknown,
  request: Request,
  response: Response,
  _next: NextFunction
) => {
  if (error instanceof ZodError) {
    return response.status(400).json({
      error: {
        code: "VALIDATION_ERROR",
        message: "Invalid request payload.",
        details: error.flatten()
      }
    });
  }

  if (isAppError(error)) {
    return response.status(error.statusCode).json({
      error: {
        code: error.code,
        message: error.message,
        details: error.details
      }
    });
  }

  logger.error(
    {
      error,
      path: request.path,
      method: request.method
    },
    "Unhandled application error"
  );

  return response.status(500).json({
    error: {
      code: "INTERNAL_SERVER_ERROR",
      message: env.isProduction ? "Unexpected server error." : "Unexpected server error.",
      details:
        env.isProduction || !(error instanceof Error)
          ? undefined
          : {
              name: error.name,
              message: error.message
            }
    }
  });
};

export const createNotFoundError = (request: Request) =>
  new AppError(404, "NOT_FOUND", `Route ${request.method} ${request.originalUrl} was not found.`);
