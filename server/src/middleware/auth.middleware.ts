import { Request, Response, NextFunction } from 'express';
import jwt, { JsonWebTokenError, TokenExpiredError } from 'jsonwebtoken';
import { env, isJwtSecretValid } from '../config/env';
import { prisma } from '../config/prisma';
import { AppError } from './errorHandler';

export interface AuthenticatedFarmer {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  location: string | null;
  createdAt: Date;
}

declare global {
  namespace Express {
    interface Request {
      farmer?: AuthenticatedFarmer;
    }
  }
}

interface JwtTokenPayload {
  sub?: string;
  email?: string;
}

const extractBearerToken = (req: Request): string | null => {
  const header = req.headers.authorization;
  if (header === undefined) {
    return null;
  }

  const trimmed = header.trim();
  if (!trimmed.toLowerCase().startsWith('bearer ')) {
    throw new AppError('Invalid authorization header format. Expected Bearer token.', 401);
  }

  const token = trimmed.slice(7).trim();
  if (!token) {
    throw new AppError('Authentication token is missing.', 401);
  }

  return token;
};

const verifyTokenAndLoadFarmer = async (
  token: string
): Promise<AuthenticatedFarmer> => {
  if (!isJwtSecretValid(env.jwtSecret, env.isProduction)) {
    throw new AppError(
      'Server authentication secret (JWT_SECRET) is not configured properly.',
      500
    );
  }

  let decoded: JwtTokenPayload;
  try {
    decoded = jwt.verify(token, env.jwtSecret) as JwtTokenPayload;
  } catch (err) {
    if (err instanceof TokenExpiredError) {
      throw new AppError('Your login session has expired. Please log in again.', 401);
    }
    if (err instanceof JsonWebTokenError) {
      throw new AppError('Invalid authentication token. Please log in again.', 401);
    }
    throw new AppError('Authentication failed.', 401);
  }

  if (!decoded?.sub || typeof decoded.sub !== 'string') {
    throw new AppError('Invalid authentication token payload.', 401);
  }

  const farmer = await prisma.farmer.findUnique({
    where: { id: decoded.sub },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      location: true,
      createdAt: true,
    },
  });

  if (!farmer) {
    throw new AppError('Farmer account associated with this token was not found.', 401);
  }

  return farmer;
};

export const requireAuth = async (
  req: Request,
  _res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const token = extractBearerToken(req);
    if (!token) {
      throw new AppError('Authentication required. Please log in.', 401);
    }

    req.farmer = await verifyTokenAndLoadFarmer(token);
    next();
  } catch (err) {
    next(err);
  }
};

export const optionalAuth = async (
  req: Request,
  _res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const token = extractBearerToken(req);
    if (!token) {
      req.farmer = undefined;
      next();
      return;
    }

    req.farmer = await verifyTokenAndLoadFarmer(token);
    next();
  } catch (err) {
    next(err);
  }
};
