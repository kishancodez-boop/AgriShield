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

const rawPort = Number(process.env.PORT ?? 5000);

export const env = {
  host: process.env.HOST || '0.0.0.0',
  port: Number.isFinite(rawPort) && rawPort > 0 ? rawPort : 5000,
  clientOrigin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
  allowLanCors: process.env.ALLOW_LAN_CORS
    ? process.env.ALLOW_LAN_CORS.toLowerCase() === 'true'
    : process.env.NODE_ENV !== 'production',
  databaseUrl: process.env.DATABASE_URL || '',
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
};

export interface SafeEnvDiagnostics {
  envFilePath: string;
  envFileLoaded: boolean;
  aiProviderPresent: boolean;
  aiApiKeyPresent: boolean;
  aiModelPresent: boolean;
}

export const getSafeEnvDiagnostics = (): SafeEnvDiagnostics => ({
  envFilePath: serverEnvPath,
  envFileLoaded,
  aiProviderPresent: Boolean(process.env.AI_PROVIDER?.trim()),
  aiApiKeyPresent: Boolean(env.aiApiKey),
  aiModelPresent: Boolean(process.env.AI_MODEL?.trim()),
});
