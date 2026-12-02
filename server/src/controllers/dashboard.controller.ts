import { Request, Response, NextFunction } from 'express';
import { AppError } from '../middleware/errorHandler';
import { getFarmerDashboard } from '../services/dashboard.service';

export const getDashboardController = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.farmer) {
      throw new AppError('Authentication required. Please log in.', 401);
    }

    const dashboardData = await getFarmerDashboard(req.farmer.id);

    res.status(200).json({
      success: true,
      data: dashboardData,
    });
  } catch (err) {
    next(err);
  }
};
