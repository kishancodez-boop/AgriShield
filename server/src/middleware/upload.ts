import fs from 'fs';
import path from 'path';
import multer, { FileFilterCallback } from 'multer';
import { Request, Response, NextFunction } from 'express';
import { env } from '../config/env';

export const MAX_REPORT_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB
export const MAX_ANALYZER_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB

const ALLOWED_REPORT_EXTENSIONS = new Set(['.pdf', '.jpg', '.jpeg', '.png']);
const ALLOWED_REPORT_MIME_TYPES = new Set([
  'application/pdf',
  'image/jpeg',
  'image/png',
]);

const ALLOWED_IMAGE_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.webp']);
const ALLOWED_IMAGE_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
]);

// Ensure local dev upload folders exist when running outside cloud storage
if (!env.isProduction) {
  fs.mkdirSync(env.uploadDir, { recursive: true });
  fs.mkdirSync(env.tempImageDir, { recursive: true });
}

const memoryStorage = multer.memoryStorage();

const reportFileFilter = (
  _req: Request,
  file: Express.Multer.File,
  cb: FileFilterCallback
): void => {
  const ext = path.extname(file.originalname).toLowerCase();
  const isAllowedExt = ALLOWED_REPORT_EXTENSIONS.has(ext);
  const isAllowedMime = ALLOWED_REPORT_MIME_TYPES.has(file.mimetype);

  if (!isAllowedExt || !isAllowedMime) {
    cb(
      new Error(
        'Unsupported report file format. Only PDF, JPG, JPEG, and PNG files are allowed.'
      )
    );
    return;
  }

  cb(null, true);
};

const analyzerImageFilter = (
  _req: Request,
  file: Express.Multer.File,
  cb: FileFilterCallback
): void => {
  const ext = path.extname(file.originalname).toLowerCase();
  const isAllowedExt = ALLOWED_IMAGE_EXTENSIONS.has(ext);
  const isAllowedMime = ALLOWED_IMAGE_MIME_TYPES.has(file.mimetype);

  if (!isAllowedExt || !isAllowedMime) {
    cb(
      new Error(
        'Unsupported image format. Only JPG, JPEG, PNG, and WEBP images are allowed.'
      )
    );
    return;
  }

  cb(null, true);
};

const multerReportUpload = multer({
  storage: memoryStorage,
  fileFilter: reportFileFilter,
  limits: {
    fileSize: MAX_REPORT_SIZE_BYTES,
    files: 1,
  },
});

const multerAnalyzerImageUpload = multer({
  storage: memoryStorage,
  fileFilter: analyzerImageFilter,
  limits: {
    fileSize: MAX_ANALYZER_IMAGE_BYTES,
    files: 1,
  },
});

/**
 * Accepts either multipart/form-data (with optional "reportFile")
 * or standard application/json requests seamlessly.
 */
export const handleOptionalReportUpload = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const contentType = req.headers['content-type'] || '';
  if (contentType.includes('multipart/form-data')) {
    multerReportUpload.single('reportFile')(req, res, next);
    return;
  }
  next();
};

/**
 * Handles temporary agricultural image uploads ("image" field) for AI analysis.
 */
export const handleAnalyzerImageUpload = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  multerAnalyzerImageUpload.single('image')(req, res, next);
};
