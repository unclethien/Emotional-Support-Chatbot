/**
 * Error handling middleware for Express
 */

import type { Request, Response, NextFunction } from "express";
import type { ErrorResponse } from "../types/index.js";

/**
 * Custom error class with status code
 */
export class AppError extends Error {
  statusCode: number;

  constructor(message: string, statusCode: number = 500) {
    super(message);
    this.statusCode = statusCode;
    this.name = "AppError";
  }
}

/**
 * Global error handler middleware
 */
export const errorHandler = (
  err: Error | AppError,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  console.error("Error:", err);

  const statusCode = (err as AppError).statusCode || 500;
  const message = err.message || "An unexpected error occurred";

  const response: ErrorResponse = {
    error: err.name || "Error",
    message,
    statusCode,
  };

  res.status(statusCode).json(response);
};

/**
 * Async error wrapper for route handlers
 */
export const asyncHandler = (
  fn: (req: Request, res: Response, next: NextFunction) => Promise<void>
) => {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

/**
 * 404 handler for undefined routes
 */
export const notFoundHandler = (req: Request, res: Response): void => {
  res.status(404).json({
    error: "NotFound",
    message: `Route ${req.originalUrl} not found`,
    statusCode: 404,
  });
};
