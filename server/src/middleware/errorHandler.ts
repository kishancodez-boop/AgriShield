import fs from 'fs';
import { Request, Response, NextFunction } from 'express';
import { MulterError } from 'multer';
import { ZodError } from 'zod';

export class AppError extends Error {
  public readonly statusCode: number;
  public readonly details?: unknown;

  constructor(message: string, statusCode = 500, details?: unknown) {
    super(message);
    this.statusCode = statusCode;
    this.details = details;
    Object.setPrototypeOf(this, AppError.prototype);
  }
}

export const cleanupUploadedFile = (filePath?: string): void => {
  if (!filePath) return;
  try {
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
  } catch {
    // Ignore file cleanup errors
  }
};

export const notFoundHandler = (_req: Request, res: Response): void => {
  res.status(404).json({
    success: false,
    message: 'Requested API endpoint was not found.',
  });
};

export const errorHandler = (
  err: unknown,
  req: Request,
  res: Response,
  _next: NextFunction
): void => {
  // Remove any file written by Multer if the request failed
  if (req.file?.path) {
    cleanupUploadedFile(req.file.path);
  }

  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      success: false,
      message: err.message,
      ...(err.details ? { details: err.details } : {}),
    });
    return;
  }

  if (err instanceof ZodError) {
    res.status(400).json({
      success: false,
      message: 'Validation failed. Please review the entered values and fields.',
      details: err.issues.map((issue) => ({
        path: issue.path.join('.'),
        message: issue.message,
      })),
    });
    return;
  }

  if (err instanceof MulterError) {
    const message =
      err.code === 'LIMIT_FILE_SIZE'
        ? 'Uploaded file exceeds the 5 MB file size limit.'
        : `File upload error: ${err.message}`;
    res.status(400).json({
      success: false,
      message,
    });
    return;
  }

  if (err instanceof Error) {
    // Multer custom fileFilter error
    if (
      err.message.includes('Unsupported report file format') ||
      err.message.includes('Unsupported image format')
    ) {
      res.status(400).json({
        success: false,
        message: err.message,
      });
      return;
    }

    // Prisma connection / database configuration errors
    const errName = err.name || '';
    const errMsg = err.message || '';
    if (
      errName.includes('PrismaClientInitializationError') ||
      errMsg.includes('Can\'t reach database server') ||
      errMsg.includes('Environment variable not found: DATABASE_URL') ||
      errMsg.includes('Authentication failed against database server') ||
      errMsg.includes('does not exist on the database server')
    ) {
      res.status(503).json({
        success: false,
        message:
          'Database connection is not available. Please configure PostgreSQL DATABASE_URL in server/.env and run Prisma migrations.',
      });
      return;
    }
  }

  console.error('Unhandled server error:', err);
  res.status(500).json({
    success: false,
    message: 'An unexpected internal server error occurred.',
  });
};
