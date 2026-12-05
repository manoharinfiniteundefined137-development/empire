import type { Request, Response, NextFunction } from "express";

import { ZodError } from "zod";

export class AppError extends Error {
  constructor(
    public readonly statusCode: number,
    message: string,
  ) {
    super(message);
    this.name = "AppError";
  }
}

export function notFound(req: Request, res: Response, next: NextFunction) {
  next(new AppError(404, `Route not found: ${req.method} ${req.path}`));
}

export function errorHandler(
  error: unknown,
  req: Request,
  res: Response,
  next: NextFunction,
) {
  if (res.headersSent) {
    return next(error);
  }

  if (error instanceof ZodError) {
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      })),
    });
  }

  if (error instanceof AppError) {
    return res.status(error.statusCode).json({
      success: false,
      message: error.message,
    });
  }

  if (typeof error === "object" && error !== null) {
    if ("type" in error && error.type === "entity.parse.failed") {
      return res.status(400).json({
        success: false,
        message: "Invalid JSON request body",
      });
    }

    if ("type" in error && error.type === "entity.too.large") {
      return res.status(413).json({
        success: false,
        message: "Request body is too large",
      });
    }
  }

  console.error("Unexpected error:", error);

  return res.status(500).json({
    success: false,
    message: "Internal server error",
  });
}
