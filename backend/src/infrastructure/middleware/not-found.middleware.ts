import type { NextFunction, Request, Response } from "express";
import { createNotFoundError } from "@/infrastructure/middleware/error.middleware.js";

export const notFoundMiddleware = (request: Request, _response: Response, next: NextFunction) => {
  next(createNotFoundError(request));
};
