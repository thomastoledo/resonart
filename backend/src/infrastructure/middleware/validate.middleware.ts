import type { NextFunction, Request, Response } from "express";
import type { AnyZodObject, ZodSchema } from "zod";

type RequestSchema = {
  body?: ZodSchema;
  query?: AnyZodObject;
  params?: AnyZodObject;
};

export const validate =
  (schema: RequestSchema) => (request: Request, _response: Response, next: NextFunction) => {
    if (schema.body) {
      request.body = schema.body.parse(request.body);
    }

    if (schema.query) {
      request.query = schema.query.parse(request.query);
    }

    if (schema.params) {
      request.params = schema.params.parse(request.params);
    }

    next();
  };
