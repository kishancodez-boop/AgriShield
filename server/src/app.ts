import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { env } from './config/env';
import healthRoutes from './routes/health.routes';
import authRoutes from './routes/auth.routes';
import dashboardRoutes from './routes/dashboard.routes';
import soilTestRoutes, { createSoilTestRouter } from './routes/soilTest.routes';
import advisoryRoutes from './routes/advisory.routes';
import imageAnalysisRoutes, {
  createImageAnalysisRouter,
} from './routes/imageAnalysis.routes';
import { VisionAnalyzeFn } from './services/imageAnalysis/visionProvider';
import { ReportStorageFn } from './services/storage/reportStorage.service';
import { errorHandler, notFoundHandler } from './middleware/errorHandler';

export interface CreateAppOptions {
  visionAnalyzeFn?: VisionAnalyzeFn;
  reportStorage?: ReportStorageFn;
  isProduction?: boolean;
  clientOrigin?: string;
  allowLanCors?: boolean;
  authRateLimitMax?: number;
  imageAnalysisRateLimitMax?: number;
}

const LAN_ORIGIN_REGEX =
  /^https?:\/\/(localhost|127\.0\.0\.1|10\.\d{1,3}\.\d{1,3}\.\d{1,3}|172\.(1[6-9]|2\d|3[01])\.\d{1,3}\.\d{1,3}|192\.168\.\d{1,3}\.\d{1,3})(:\d+)?$/;

export const createApp = (options: CreateAppOptions = {}) => {
  const app = express();
  const isProd = options.isProduction ?? env.isProduction;
  const rawClientOrigin = options.clientOrigin ?? env.clientOrigin;
  const effectiveAllowLanCors =
    options.allowLanCors ?? (isProd ? false : env.allowLanCors);

  const allowedOrigins = new Set(
    rawClientOrigin
      .split(',')
      .map((o) => o.trim().replace(/\/+$/, ''))
      .filter(Boolean)
  );

  // Trust Render / reverse proxy X-Forwarded-For headers for accurate rate limiting
  app.set('trust proxy', 1);

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    })
  );

  app.use(
    cors({
      origin: (origin, callback) => {
        if (!origin) {
          callback(null, true);
          return;
        }

        const normalized = origin.replace(/\/+$/, '');
        if (allowedOrigins.has(normalized)) {
          callback(null, true);
          return;
        }

        if (effectiveAllowLanCors && LAN_ORIGIN_REGEX.test(normalized)) {
          callback(null, true);
          return;
        }

        callback(null, false);
      },
      methods: ['GET', 'POST', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
    })
  );

  app.use(express.json({ limit: '1mb' }));

  const authRateLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: options.authRateLimitMax ?? 40,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    handler: (_req, res) => {
      res.status(429).json({
        success: false,
        message:
          'Too many authentication attempts. Please wait a few minutes and try again.',
      });
    },
  });

  const imageAnalysisRateLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: options.imageAnalysisRateLimitMax ?? 25,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    handler: (_req, res) => {
      res.status(429).json({
        success: false,
        message:
          'Too many image analysis requests. Please wait a few minutes and try again.',
      });
    },
  });

  // API Routes
  app.use('/api', healthRoutes);
  app.use('/api/auth/login', authRateLimiter);
  app.use('/api/auth/register', authRateLimiter);
  app.use('/api/auth', authRoutes);
  app.use('/api/dashboard', dashboardRoutes);
  app.use(
    '/api/soil-tests',
    options.reportStorage
      ? createSoilTestRouter(options.reportStorage)
      : soilTestRoutes
  );
  app.use('/api/advisories', advisoryRoutes);
  app.use('/api/image-analysis/analyze', imageAnalysisRateLimiter);
  app.use(
    '/api/image-analysis',
    options.visionAnalyzeFn
      ? createImageAnalysisRouter(options.visionAnalyzeFn)
      : imageAnalysisRoutes
  );

  // 404 and Centralized Error Handling
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
};

const app = createApp();
export default app;
