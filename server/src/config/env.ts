import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';

const serverEnvPath = path.resolve(__dirname, '../../.env');
let envFileLoaded = false;

if (fs.existsSync(serverEnvPath)) {
  const result = dotenv.config({ path: serverEnvPath });
  envFileLoaded = !result.error;
  if (result.parsed) {
    // Fill keys that were inherited as empty strings in the parent shell without overriding non-empty values
    for (const [key, value] of Object.entries(result.parsed)) {
      if (process.env[key] === '') {
        process.env[key] = value;
      }
    }
  }
} else {
  const fallback = dotenv.config();
  envFileLoaded = !fallback.error;
}

if (!process.env.DIRECT_URL && process.env.DATABASE_URL) {
  process.env.DIRECT_URL = process.env.DATABASE_URL;
}

const rawPort = Number(process.env.PORT ?? 5000);
const nodeEnv = (process.env.NODE_ENV || 'development').trim();
const isProduction = nodeEnv === 'production';

export const env = {
  nodeEnv,
  isProduction,
  host: process.env.HOST || '0.0.0.0',
  port: Number.isFinite(rawPort) && rawPort > 0 ? rawPort : 5000,
  clientOrigin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
  allowLanCors: process.env.ALLOW_LAN_CORS
    ? process.env.ALLOW_LAN_CORS.toLowerCase() === 'true'
    : !isProduction,
  databaseUrl: process.env.DATABASE_URL || '',
  directUrl: process.env.DIRECT_URL || '',
  uploadDir: path.resolve(
    process.cwd(),
    process.env.UPLOAD_DIR || './uploads/soil-reports'
  ),
  tempImageDir: path.resolve(
    process.cwd(),
    process.env.TEMP_IMAGE_DIR || './uploads/image-analysis-tmp'
  ),
  jwtSecret: process.env.JWT_SECRET || '',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  aiProvider: (process.env.AI_PROVIDER || 'gemini').trim().toLowerCase(),
  aiApiKey: (process.env.AI_API_KEY || '').trim(),
  aiModel: (process.env.AI_MODEL || 'gemini-3.5-flash-lite').trim(),
  aiApiUrl: (process.env.AI_API_URL || '').trim(),
  cloudinaryCloudName: (process.env.CLOUDINARY_CLOUD_NAME || '').trim(),
  cloudinaryApiKey: (process.env.CLOUDINARY_API_KEY || '').trim(),
  cloudinaryApiSecret: (process.env.CLOUDINARY_API_SECRET || '').trim(),
};

export const isCloudinaryConfigured = (cfg = env): boolean =>
  Boolean(
    cfg.cloudinaryCloudName &&
      cfg.cloudinaryApiKey &&
      cfg.cloudinaryApiSecret
  );

export const isPlaceholderJwtSecret = (secret: string): boolean => {
  const normalized = secret.trim().toLowerCase();
  return (
    normalized === '' ||
    normalized.includes('replace-with') ||
    normalized.includes('placeholder') ||
    normalized.includes('changeme') ||
    normalized.includes('your-jwt-secret') ||
    normalized.includes('dev-secret') ||
    normalized.includes('example-secret')
  );
};

export const isJwtSecretValid = (
  secret = env.jwtSecret,
  prodMode = env.isProduction
): boolean => {
  const trimmed = secret.trim();
  if (trimmed.length < 16) {
    return false;
  }
  if (prodMode) {
    if (trimmed.length < 32 || isPlaceholderJwtSecret(trimmed)) {
      return false;
    }
  }
  return true;
};

export const validateProductionEnvironment = (): void => {
  if (!env.isProduction) {
    return;
  }
  if (!isJwtSecretValid(env.jwtSecret, true)) {
    throw new Error(
      'Invalid JWT_SECRET for production: must be at least 32 characters and not a placeholder.'
    );
  }
  if (!env.databaseUrl.trim()) {
    throw new Error('DATABASE_URL must be configured in production.');
  }
  if (!env.clientOrigin.trim()) {
    throw new Error('CLIENT_ORIGIN must be configured in production.');
  }
};

export interface SafeEnvDiagnostics {
  nodeEnv: string;
  envFilePath: string;
  envFileLoaded: boolean;
  aiProviderPresent: boolean;
  aiApiKeyPresent: boolean;
  aiModelPresent: boolean;
  cloudinaryConfigured: boolean;
}

export const getSafeEnvDiagnostics = (): SafeEnvDiagnostics => ({
  nodeEnv: env.nodeEnv,
  envFilePath: serverEnvPath,
  envFileLoaded,
  aiProviderPresent: Boolean(process.env.AI_PROVIDER?.trim()),
  aiApiKeyPresent: Boolean(env.aiApiKey),
  aiModelPresent: Boolean(process.env.AI_MODEL?.trim()),
  cloudinaryConfigured: isCloudinaryConfigured(),
});
