import { Request, Response, NextFunction } from 'express';
import { AppError } from '../middleware/errorHandler';
import {
  analyzeAndSaveAgriculturalImage,
  getImageAnalysisById,
  listRecentImageAnalyses,
} from '../services/imageAnalysis/imageAnalysis.service';
import { VisionAnalyzeFn } from '../services/imageAnalysis/visionProvider';

export const createAnalyzeImageController =
  (visionAnalyzeFn?: VisionAnalyzeFn) =>
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.file) {
        throw new AppError(
          'Please attach an agricultural image file (JPG, JPEG, PNG, or WEBP) under field name "image".',
          400
        );
      }

      const saved = await analyzeAndSaveAgriculturalImage({
        file: req.file,
        farmerId: req.farmer?.id ?? null,
        visionAnalyzeFn,
      });

      res.status(201).json({
        success: true,
        message: 'Agricultural image analyzed successfully.',
        data: saved,
      });
    } catch (err) {
      next(err);
    }
  };

export const analyzeImageController = createAnalyzeImageController();

export const listImageAnalysesController = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const records = await listRecentImageAnalyses(10, req.farmer?.id ?? null);
    res.status(200).json({
      success: true,
      data: records,
    });
  } catch (err) {
    next(err);
  }
};

export const getImageAnalysisByIdController = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;
    if (!id || id.trim() === '') {
      throw new AppError('Image analysis ID is required.', 400);
    }

    const record = await getImageAnalysisById(
      id.trim(),
      req.farmer?.id ?? null
    );
    if (!record) {
      throw new AppError(
        `No image analysis record found for ID "${id}".`,
        404
      );
    }

    res.status(200).json({
      success: true,
      data: record,
    });
  } catch (err) {
    next(err);
  }
};
