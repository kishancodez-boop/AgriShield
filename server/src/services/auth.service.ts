import bcrypt from 'bcryptjs';
import jwt, { SignOptions } from 'jsonwebtoken';
import { prisma } from '../config/prisma';
import { env, isJwtSecretValid } from '../config/env';
import { AppError } from '../middleware/errorHandler';
import {
  LoginFarmerInput,
  RegisterFarmerInput,
} from '../validators/auth.validator';

const BCRYPT_SALT_ROUNDS = 12;

export interface SafeFarmerProfile {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  location: string | null;
  createdAt: Date;
  updatedAt?: Date;
}

export const sanitizeFarmer = (farmer: {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  location: string | null;
  createdAt: Date;
  updatedAt?: Date;
}): SafeFarmerProfile => ({
  id: farmer.id,
  name: farmer.name,
  email: farmer.email,
  phone: farmer.phone,
  location: farmer.location,
  createdAt: farmer.createdAt,
  ...(farmer.updatedAt ? { updatedAt: farmer.updatedAt } : {}),
});

const signFarmerToken = (farmer: { id: string; email: string }): string => {
  if (!isJwtSecretValid(env.jwtSecret, env.isProduction)) {
    throw new AppError(
      'Server authentication secret (JWT_SECRET) is not configured properly.',
      500
    );
  }

  return jwt.sign(
    { sub: farmer.id, email: farmer.email },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn as SignOptions['expiresIn'] }
  );
};

export const registerFarmer = async (input: RegisterFarmerInput) => {
  const existing = await prisma.farmer.findUnique({
    where: { email: input.email },
    select: { id: true },
  });

  if (existing) {
    throw new AppError(
      'An account with this email address is already registered.',
      409
    );
  }

  const passwordHash = await bcrypt.hash(input.password, BCRYPT_SALT_ROUNDS);

  const created = await prisma.farmer.create({
    data: {
      name: input.name,
      email: input.email,
      passwordHash,
      phone: input.phone ?? null,
      location: input.location ?? null,
    },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      location: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  const token = signFarmerToken({ id: created.id, email: created.email });

  return {
    token,
    farmer: sanitizeFarmer(created),
  };
};

export const loginFarmer = async (input: LoginFarmerInput) => {
  const farmer = await prisma.farmer.findUnique({
    where: { email: input.email },
    select: {
      id: true,
      name: true,
      email: true,
      passwordHash: true,
      phone: true,
      location: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  if (!farmer) {
    throw new AppError('Invalid email or password.', 401);
  }

  const passwordMatches = await bcrypt.compare(input.password, farmer.passwordHash);
  if (!passwordMatches) {
    throw new AppError('Invalid email or password.', 401);
  }

  const token = signFarmerToken({ id: farmer.id, email: farmer.email });

  return {
    token,
    farmer: sanitizeFarmer(farmer),
  };
};
