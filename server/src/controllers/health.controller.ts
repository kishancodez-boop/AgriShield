import { Request, Response } from 'express';
import { env, isCloudinaryConfigured } from '../config/env';

export const getHealthStatus = (_req: Request, res: Response): void => {
  res.status(200).json({
    success: true,
    status: 'ok',
    service: 'AgriShield API',
    environment: env.nodeEnv,
    timestamp: new Date().toISOString(),
    databaseConfigured: Boolean(env.databaseUrl && !env.databaseUrl.includes('POSTGRES_USER')),
    cloudinaryConfigured: isCloudinaryConfigured(),
  });
};
