import path from 'path';
import { prisma } from '../config/prisma';
import { AppError } from '../middleware/errorHandler';
import { CreateSoilTestInput } from '../validators/soilTest.validator';
import {
  ReportStorageFn,
  saveSoilReportFile,
} from './storage/reportStorage.service';

export interface UploadedFileMetadata {
  storedFilename: string;
  originalName: string;
  mimeType: string;
}

export const createSoilTestRecord = async (
  input: CreateSoilTestInput,
  file?: Express.Multer.File,
  authenticatedFarmerId?: string | null,
  reportStorage: ReportStorageFn = saveSoilReportFile
) => {
  const safeOriginalName = file
    ? path.basename(file.originalname).replace(/[^\w.\-() ]+/g, '_').slice(0, 180)
    : null;

  const storedReport = file ? await reportStorage(file) : null;

  const record = await prisma.soilTest.create({
    data: {
      farmerId: authenticatedFarmerId ?? null,
      farmId: input.farmId ?? null,
      ph: input.ph,
      electricalConductivity: input.electricalConductivity,
      organicCarbon: input.organicCarbon,
      nitrogen: input.nitrogen,
      phosphorus: input.phosphorus,
      potassium: input.potassium,
      zinc: input.zinc ?? null,
      iron: input.iron ?? null,
      sulphur: input.sulphur ?? null,
      boron: input.boron ?? null,
      nutrientUnits: input.nutrientUnits,
      reportFilePath: storedReport ? storedReport.storedFilePath : null,
      reportFileName: safeOriginalName,
      reportMimeType: file ? file.mimetype : null,
    },
  });

  return record;
};

export const getSoilTestById = async (
  id: string,
  authenticatedFarmerId?: string | null
) => {
  const record = await prisma.soilTest.findUnique({
    where: { id },
  });

  if (!record) {
    return null;
  }

  if (record.farmerId !== null) {
    if (!authenticatedFarmerId) {
      throw new AppError(
        'Authentication required to access this private soil test record.',
        401
      );
    }
    if (record.farmerId !== authenticatedFarmerId) {
      throw new AppError(
        'You do not have permission to access this soil test record.',
        403
      );
    }
  }

  return record;
};

export const listRecentSoilTests = async (
  limit = 20,
  authenticatedFarmerId?: string | null
) => {
  return prisma.soilTest.findMany({
    where: {
      farmerId: authenticatedFarmerId ?? null,
    },
    orderBy: { createdAt: 'desc' },
    take: limit,
  });
};
