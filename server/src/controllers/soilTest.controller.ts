import { Request, Response, NextFunction } from 'express';
import { createSoilTestSchema } from '../validators/soilTest.validator';
import {
  createSoilTestRecord,
  getSoilTestById,
  listRecentSoilTests,
} from '../services/soilTest.service';
import { ReportStorageFn } from '../services/storage/reportStorage.service';
import { AppError } from '../middleware/errorHandler';

const parseRequestBody = (body: Record<string, unknown>): unknown => {
  if (typeof body.payload === 'string') {
    try {
      return JSON.parse(body.payload);
    } catch {
      throw new AppError('Invalid JSON format in soil test payload.', 400);
    }
  }
  return body;
};

export const createSoilTestControllerFactory =
  (reportStorage?: ReportStorageFn) =>
  async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const rawPayload = parseRequestBody(req.body as Record<string, unknown>);
      const validatedData = createSoilTestSchema.parse(rawPayload);

      const created = await createSoilTestRecord(
        validatedData,
        req.file,
        req.farmer?.id ?? null,
        reportStorage
      );

      res.status(201).json({
        success: true,
        message: 'Soil test record saved successfully.',
        data: created,
      });
    } catch (err) {
      next(err);
    }
  };

export const createSoilTestController = createSoilTestControllerFactory();

export const getSoilTestByIdController = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;
    if (!id || id.trim() === '') {
      throw new AppError('Soil test ID is required.', 400);
    }

    const record = await getSoilTestById(id.trim(), req.farmer?.id ?? null);
    if (!record) {
      throw new AppError(`No soil test record found for ID "${id}".`, 404);
    }

    res.status(200).json({
      success: true,
      data: record,
    });
  } catch (err) {
    next(err);
  }
};

export const listSoilTestsController = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const records = await listRecentSoilTests(20, req.farmer?.id ?? null);
    res.status(200).json({
      success: true,
      data: records,
    });
  } catch (err) {
    next(err);
  }
};
