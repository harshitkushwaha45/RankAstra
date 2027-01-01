import { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';
import { env } from '../config/env.js';

export class AppError extends Error {
  public readonly statusCode: number;
  public readonly code: string;
  public readonly details?: unknown;

  constructor(message: string, statusCode = 500, code = 'INTERNAL_ERROR', details?: unknown) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
    Object.setPrototypeOf(this, AppError.prototype);
  }
}

export const notFoundHandler = (req: Request, _res: Response, next: NextFunction): void => {
  next(new AppError(`Route not found: ${req.method} ${req.originalUrl}`, 404, 'NOT_FOUND'));
};

export const errorHandler = (
  err: Error | AppError | ZodError,
  _req: Request,
  res: Response,
  _next: NextFunction
): void => {
  if (err instanceof ZodError) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of err.issues) {
      const pathKey = issue.path.join('.') || 'form';
      if (!fieldErrors[pathKey]) {
        fieldErrors[pathKey] = issue.message;
      }
    }

    res.status(400).json({
      success: false,
      code: 'VALIDATION_ERROR',
      message: 'Please review the highlighted fields and try again.',
      errors: fieldErrors,
    });
    return;
  }

  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      success: false,
      code: err.code,
      message: err.message,
      ...(err.details ? { details: err.details } : {}),
    });
    return;
  }

  const mongooseErr = err as { name?: string; code?: number };
  if (mongooseErr.name === 'ValidationError') {
    res.status(400).json({
      success: false,
      code: 'DATABASE_VALIDATION_ERROR',
      message: 'The submitted data failed validation.',
    });
    return;
  }

  if (mongooseErr.code === 11000) {
    res.status(409).json({
      success: false,
      code: 'DUPLICATE_ENTRY',
      message: 'A matching record already exists.',
    });
    return;
  }

  console.error('[Server Error]', err);
  res.status(500).json({
    success: false,
    code: 'INTERNAL_SERVER_ERROR',
    message: env.isProduction
      ? 'An unexpected error occurred. Please try again later.'
      : err.message || 'Internal server error',
  });
};
