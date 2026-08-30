import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import { Prisma } from '@prisma/client';
import { MulterError } from 'multer';
import { AppError } from '../utils/errors';
import { ErrorCode } from '../constants/errors';
import { logger } from '../utils/logger';

export const errorHandler = (err: Error, _req: Request, res: Response, _next: NextFunction) => {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      error: { code: err.code, message: err.message, details: err.details },
    });
  }

  if (err instanceof ZodError) {
    const { fieldErrors, formErrors } = err.flatten();
    return res.status(422).json({
      error: {
        code: ErrorCode.VALIDATION_ERROR,
        message: 'Validation failed',
        details: { fieldErrors, formErrors },
      },
    });
  }

  if (
    err instanceof MulterError ||
    err.message === 'Unsupported file type' ||
    err.message === 'File exceeds maximum allowed size'
  ) {
    return res.status(422).json({
      error: {
        code: ErrorCode.VALIDATION_ERROR,
        message:
          err instanceof MulterError && err.code === 'LIMIT_FILE_SIZE'
            ? 'File exceeds maximum allowed size'
            : err.message,
        details: {},
      },
    });
  }

  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === 'P2002') {
      return res.status(409).json({
        error: {
          code: ErrorCode.CONFLICT,
          message: 'A record with this value already exists',
          details: {},
        },
      });
    }
    if (err.code === 'P2025') {
      return res.status(404).json({
        error: { code: ErrorCode.NOT_FOUND, message: 'Resource not found', details: {} },
      });
    }
  }

  logger.error({ err: err.message, stack: err.stack }, 'Unexpected error');
  res.status(500).json({
    error: {
      code: ErrorCode.INTERNAL_ERROR,
      message: 'Internal server error',
      details: {},
    },
  });
};
