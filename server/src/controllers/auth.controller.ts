import { Request, Response, NextFunction } from 'express';
import { AppError } from '../middleware/errorHandler';
import {
  loginFarmerSchema,
  registerFarmerSchema,
} from '../validators/auth.validator';
import { loginFarmer, registerFarmer } from '../services/auth.service';

export const registerFarmerController = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const validatedInput = registerFarmerSchema.parse(req.body);
    const result = await registerFarmer(validatedInput);

    res.status(201).json({
      success: true,
      message: 'Farmer account registered successfully.',
      data: result,
    });
  } catch (err) {
    next(err);
  }
};

export const loginFarmerController = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const validatedInput = loginFarmerSchema.parse(req.body);
    const result = await loginFarmer(validatedInput);

    res.status(200).json({
      success: true,
      message: 'Logged in successfully.',
      data: result,
    });
  } catch (err) {
    next(err);
  }
};

export const getCurrentFarmerController = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.farmer) {
      throw new AppError('Authentication required.', 401);
    }

    res.status(200).json({
      success: true,
      data: {
        farmer: req.farmer,
      },
    });
  } catch (err) {
    next(err);
  }
};

export const logoutFarmerController = (_req: Request, res: Response): void => {
  res.status(200).json({
    success: true,
    message: 'Logged out successfully.',
  });
};
