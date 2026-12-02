import { Router } from 'express';
import { optionalAuth } from '../middleware/auth.middleware';
import { handleAnalyzerImageUpload } from '../middleware/upload';
import {
  analyzeImageController,
  createAnalyzeImageController,
  getImageAnalysisByIdController,
  listImageAnalysesController,
} from '../controllers/imageAnalysis.controller';
import { VisionAnalyzeFn } from '../services/imageAnalysis/visionProvider';

export const createImageAnalysisRouter = (visionAnalyzeFn?: VisionAnalyzeFn) => {
  const router = Router();

  router.get('/', optionalAuth, listImageAnalysesController);
  router.post(
    '/analyze',
    optionalAuth,
    handleAnalyzerImageUpload,
    visionAnalyzeFn
      ? createAnalyzeImageController(visionAnalyzeFn)
      : analyzeImageController
  );
  router.get('/:id', optionalAuth, getImageAnalysisByIdController);

  return router;
};

export default createImageAnalysisRouter();
