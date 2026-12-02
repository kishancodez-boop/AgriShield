import express from 'express';
import cors from 'cors';
import { env } from './config/env';
import healthRoutes from './routes/health.routes';
import authRoutes from './routes/auth.routes';
import dashboardRoutes from './routes/dashboard.routes';
import soilTestRoutes from './routes/soilTest.routes';
import advisoryRoutes from './routes/advisory.routes';
import imageAnalysisRoutes, {
  createImageAnalysisRouter,
} from './routes/imageAnalysis.routes';
import { VisionAnalyzeFn } from './services/imageAnalysis/visionProvider';
import { errorHandler, notFoundHandler } from './middleware/errorHandler';

export interface CreateAppOptions {
  visionAnalyzeFn?: VisionAnalyzeFn;
}

const allowedOrigins = new Set(
  env.clientOrigin
    .split(',')
    .map((o) => o.trim().replace(/\/+$/, ''))
    .filter(Boolean)
);

const LAN_ORIGIN_REGEX =
  /^https?:\/\/(localhost|127\.0\.0\.1|10\.\d{1,3}\.\d{1,3}\.\d{1,3}|172\.(1[6-9]|2\d|3[01])\.\d{1,3}\.\d{1,3}|192\.168\.\d{1,3}\.\d{1,3})(:\d+)?$/;

export const createApp = (options: CreateAppOptions = {}) => {
  const app = express();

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

        if (env.allowLanCors && LAN_ORIGIN_REGEX.test(normalized)) {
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

  // API Routes
  app.use('/api', healthRoutes);
  app.use('/api/auth', authRoutes);
  app.use('/api/dashboard', dashboardRoutes);
  app.use('/api/soil-tests', soilTestRoutes);
  app.use('/api/advisories', advisoryRoutes);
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
