import { FastifyReply } from 'fastify';
import { ZodError } from 'zod';
import { logger } from './logger';

export class AppError extends Error {
  constructor(
    public statusCode: number,
    public message: string,
    public code?: string,
    public details?: unknown
  ) {
    super(message);
    this.name = 'AppError';
    Error.captureStackTrace(this, this.constructor);
  }
}

export class ValidationError extends AppError {
  constructor(message: string, details?: unknown) {
    super(400, message, 'VALIDATION_ERROR', details);
    this.name = 'ValidationError';
  }
}

export class NotFoundError extends AppError {
  constructor(resource: string, id?: string) {
    super(404, `${resource}${id ? ` with id ${id}` : ''} not found`, 'NOT_FOUND');
    this.name = 'NotFoundError';
  }
}

export class ConflictError extends AppError {
  constructor(message: string) {
    super(409, message, 'CONFLICT');
    this.name = 'ConflictError';
  }
}

export class UnauthorizedError extends AppError {
  constructor(message = 'Unauthorized') {
    super(401, message, 'UNAUTHORIZED');
    this.name = 'UnauthorizedError';
  }
}

export class ForbiddenError extends AppError {
  constructor(message = 'Forbidden') {
    super(403, message, 'FORBIDDEN');
    this.name = 'ForbiddenError';
  }
}

export interface ErrorResponse {
  error: {
    message: string;
    code?: string;
    details?: unknown;
    statusCode: number;
  };
}

export function handleError(error: unknown, reply: FastifyReply): void {
  // Handle Zod validation errors
  if (error instanceof ZodError) {
    const formattedErrors = error.errors.map((err) => ({
      path: err.path.join('.'),
      message: err.message,
    }));

    logger.warn({ error: formattedErrors }, 'Validation error');

    reply.code(400).send({
      error: {
        message: 'Validation failed',
        code: 'VALIDATION_ERROR',
        details: formattedErrors,
        statusCode: 400,
      },
    } as ErrorResponse);
    return;
  }

  // Handle custom AppError
  if (error instanceof AppError) {
    logger.warn({ error: error.message, code: error.code }, 'Application error');

    reply.code(error.statusCode).send({
      error: {
        message: error.message,
        code: error.code,
        details: error.details,
        statusCode: error.statusCode,
      },
    } as ErrorResponse);
    return;
  }

  // Handle Prisma errors
  if (error && typeof error === 'object' && 'code' in error) {
    const prismaError = error as { code: string; meta?: unknown };

    if (prismaError.code === 'P2002') {
      logger.warn({ error: prismaError }, 'Unique constraint violation');
      reply.code(409).send({
        error: {
          message: 'Resource already exists',
          code: 'CONFLICT',
          statusCode: 409,
        },
      } as ErrorResponse);
      return;
    }

    if (prismaError.code === 'P2025') {
      logger.warn({ error: prismaError }, 'Record not found');
      reply.code(404).send({
        error: {
          message: 'Resource not found',
          code: 'NOT_FOUND',
          statusCode: 404,
        },
      } as ErrorResponse);
      return;
    }
  }

  // Handle unknown errors
  logger.error({ error }, 'Unexpected error');

  const message = error instanceof Error ? error.message : 'Internal server error';

  reply.code(500).send({
    error: {
      message: process.env.NODE_ENV === 'production' ? 'Internal server error' : message,
      code: 'INTERNAL_ERROR',
      statusCode: 500,
    },
  } as ErrorResponse);
}
