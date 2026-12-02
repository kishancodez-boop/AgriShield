import { Prisma } from '@prisma/client';
import { prisma } from '../config/prisma';
import { AppError } from '../middleware/errorHandler';
import { findCropEntry } from '../data/recommendationRules/cropsAndPestsCatalog';
import { GenerateAdvisoryInput } from '../validators/recommendation.validator';
import { runRecommendationEngine } from './recommendation/recommendationEngine';

export const generateAndSaveAdvisory = async (
  input: GenerateAdvisoryInput,
  authenticatedFarmerId?: string | null
) => {
  let soilTest = null;
  if (input.soilTestId) {
    soilTest = await prisma.soilTest.findUnique({
      where: { id: input.soilTestId },
    });

    if (!soilTest) {
      throw new AppError(
        `No soil test record found for ID "${input.soilTestId}". Please verify the Soil Test ID.`,
        404
      );
    }

    if (soilTest.farmerId !== null) {
      if (!authenticatedFarmerId) {
        throw new AppError(
          'Authentication required to use this private soil test record.',
          401
        );
      }
      if (soilTest.farmerId !== authenticatedFarmerId) {
        throw new AppError(
          'You do not have permission to attach another farmer\'s soil test record.',
          403
        );
      }
    }
  }

  const structuredPayload = runRecommendationEngine({
    cropId: input.cropId,
    cropName: input.cropName,
    growthStage: input.growthStage,
    pestId: input.pestId,
    pestName: input.pestName,
    symptoms: input.symptoms,
    severity: input.severity ?? null,
    soilTest,
  });

  const matchedCrop = findCropEntry(input.cropId, input.cropName);
  const persistedCropName = structuredPayload.cropPestAssessment.cropName;
  const persistedScientificName = matchedCrop?.scientificName ?? null;
  const persistedPestName =
    structuredPayload.cropPestAssessment.pestName || 'Unidentified / Symptom Observation';

  const savedAdvisory = await prisma.$transaction(async (tx) => {
    const cropRecord = await tx.crop.upsert({
      where: { name: persistedCropName },
      update: persistedScientificName
        ? { scientificName: persistedScientificName }
        : {},
      create: {
        name: persistedCropName,
        scientificName: persistedScientificName,
      },
    });

    const pestObsRecord = await tx.pestObservation.create({
      data: {
        cropId: cropRecord.id,
        pestName: persistedPestName,
        symptoms: input.symptoms,
        severity: input.severity ?? null,
      },
    });

    return tx.advisory.create({
      data: {
        farmerId: authenticatedFarmerId ?? null,
        soilTestId: soilTest?.id ?? null,
        cropId: cropRecord.id,
        pestObservationId: pestObsRecord.id,
        recommendationType: structuredPayload.advisoryType,
        recommendationData: structuredPayload as unknown as Prisma.InputJsonValue,
        sourceReferences: JSON.stringify(structuredPayload.sources),
      },
      include: {
        crop: true,
        pestObservation: true,
        soilTest: true,
      },
    });
  });

  return savedAdvisory;
};

export const getAdvisoryById = async (
  id: string,
  authenticatedFarmerId?: string | null
) => {
  const advisory = await prisma.advisory.findUnique({
    where: { id },
    include: {
      crop: true,
      pestObservation: true,
      soilTest: true,
    },
  });

  if (!advisory) {
    return null;
  }

  if (advisory.farmerId !== null) {
    if (!authenticatedFarmerId) {
      throw new AppError(
        'Authentication required to access this private advisory record.',
        401
      );
    }
    if (advisory.farmerId !== authenticatedFarmerId) {
      throw new AppError(
        'You do not have permission to access this advisory record.',
        403
      );
    }
  }

  return advisory;
};

export const listRecentAdvisories = async (
  limit = 20,
  authenticatedFarmerId?: string | null
) => {
  return prisma.advisory.findMany({
    where: {
      farmerId: authenticatedFarmerId ?? null,
    },
    orderBy: { createdAt: 'desc' },
    take: limit,
    include: {
      crop: true,
      pestObservation: true,
    },
  });
};
