import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { v2 as cloudinary } from 'cloudinary';
import { env, isCloudinaryConfigured } from '../../config/env';
import { AppError } from '../../middleware/errorHandler';

export interface StoredReportResult {
  storedFilePath: string;
  storageProvider: 'cloudinary' | 'local';
}

export type ReportStorageFn = (
  file: Express.Multer.File
) => Promise<StoredReportResult>;

const ALLOWED_REPORT_EXTENSIONS = new Set(['.pdf', '.jpg', '.jpeg', '.png']);

const uploadBufferToCloudinary = async (
  file: Express.Multer.File
): Promise<string> => {
  cloudinary.config({
    cloud_name: env.cloudinaryCloudName,
    api_key: env.cloudinaryApiKey,
    api_secret: env.cloudinaryApiSecret,
    secure: true,
  });

  const resourceType =
    file.mimetype === 'application/pdf' ? 'raw' : 'image';
  const baseName = path
    .basename(file.originalname, path.extname(file.originalname))
    .replace(/[^\w-]+/g, '_')
    .slice(0, 60);
  const publicId = `${Date.now()}-${crypto.randomUUID()}-${baseName || 'report'}`;

  return new Promise<string>((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: 'agrishield/soil-reports',
        resource_type: resourceType,
        public_id: publicId,
        type: 'authenticated',
      },
      (error, result) => {
        if (error || !result?.secure_url) {
          reject(
            new AppError(
              'Failed to store uploaded soil report in cloud storage. Please try again.',
              502
            )
          );
          return;
        }
        resolve(result.secure_url);
      }
    );

    stream.end(file.buffer);
  });
};

const saveBufferLocally = async (
  file: Express.Multer.File
): Promise<string> => {
  fs.mkdirSync(env.uploadDir, { recursive: true });
  const ext = path.extname(file.originalname).toLowerCase();
  const safeExt = ALLOWED_REPORT_EXTENSIONS.has(ext) ? ext : '';
  const uniqueName = `${Date.now()}-${crypto.randomUUID()}${safeExt}`;
  const targetPath = path.join(env.uploadDir, uniqueName);
  await fs.promises.writeFile(targetPath, file.buffer);
  return uniqueName;
};

export const createSoilReportStorage = (options?: {
  isProduction?: boolean;
  cloudinaryEnabled?: boolean;
  cloudinaryUploader?: (file: Express.Multer.File) => Promise<string>;
}): ReportStorageFn => {
  return async (file: Express.Multer.File): Promise<StoredReportResult> => {
    if (!file.buffer || file.buffer.length === 0) {
      throw new AppError('Uploaded soil report file is empty.', 400);
    }

    const useProduction = options?.isProduction ?? env.isProduction;
    const hasCloudinary =
      options?.cloudinaryEnabled ?? isCloudinaryConfigured();

    if (hasCloudinary) {
      const uploader = options?.cloudinaryUploader ?? uploadBufferToCloudinary;
      try {
        const secureUrl = await uploader(file);
        return {
          storedFilePath: secureUrl,
          storageProvider: 'cloudinary',
        };
      } catch (err) {
        if (err instanceof AppError) {
          throw err;
        }
        throw new AppError(
          'Failed to store uploaded soil report in cloud storage. Please try again.',
          502
        );
      }
    }

    if (useProduction) {
      throw new AppError(
        'Persistent cloud file storage (Cloudinary) is not configured for production report uploads.',
        503
      );
    }

    const localFilename = await saveBufferLocally(file);
    return {
      storedFilePath: localFilename,
      storageProvider: 'local',
    };
  };
};

export const saveSoilReportFile: ReportStorageFn = createSoilReportStorage();
