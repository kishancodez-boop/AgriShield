import { Request, Response, NextFunction } from 'express';
import { AppError } from '../middleware/errorHandler';
import { generateAdvisorySchema } from '../validators/recommendation.validator';
import {
  generateAndSaveAdvisory,
  getAdvisoryById,
  listRecentAdvisories,
} from '../services/advisory.service';

export const generateAdvisoryController = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const validatedInput = generateAdvisorySchema.parse(req.body);
    const createdAdvisory = await generateAndSaveAdvisory(
      validatedInput,
      req.farmer?.id ?? null
    );

    res.status(201).json({
      success: true,
      message: 'Advisory generated and saved successfully.',
      data: createdAdvisory,
    });
  } catch (err) {
    next(err);
  }
};

export const getAdvisoryByIdController = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;
    if (!id || id.trim() === '') {
      throw new AppError('Advisory ID is required.', 400);
    }

    const advisory = await getAdvisoryById(id.trim(), req.farmer?.id ?? null);
    if (!advisory) {
      throw new AppError(`No advisory record found for ID "${id}".`, 404);
    }

    res.status(200).json({
      success: true,
      data: advisory,
    });
  } catch (err) {
    next(err);
  }
};

export const listAdvisoriesController = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const records = await listRecentAdvisories(20, req.farmer?.id ?? null);
    res.status(200).json({
      success: true,
      data: records,
    });
  } catch (err) {
    next(err);
  }
};
