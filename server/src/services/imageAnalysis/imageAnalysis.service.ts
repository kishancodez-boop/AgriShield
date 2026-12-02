import fs from 'fs';
import { Prisma } from '@prisma/client';
import { prisma } from '../../config/prisma';
import { AppError, cleanupUploadedFile } from '../../middleware/errorHandler';
import {
  findCropEntry,
  findPestEntry,
} from '../../data/recommendationRules/cropsAndPestsCatalog';
import { AGRI_SOURCES } from '../../data/recommendationRules/sources';
import { ImageAnalysisResult } from '../../types/imageAnalysis';
import {
  aiVisionOutputSchema,
  ValidatedAiVisionOutput,
} from '../../validators/imageAnalysis.validator';
import {
  callConfiguredVisionProvider,
  VisionAnalyzeFn,
} from './visionProvider';

export const MANDATORY_IMAGE_PESTICIDE_FALLBACK =
  'No verified pesticide label recommendation is available for this case. Consult your local KVK or agricultural department before selecting a pesticide.';

const ORGANIC_DISTINCTION_NOTE =
  'Important Distinction: Organic soil fertility practices (compost, vermicompost, green manure, biofertilizers) nourish soil health—they are NOT pesticides and do not eradicate pests on their own. Biological, cultural, and mechanical controls help manage pest pressure without guaranteeing complete elimination.';

const IMAGE_DIAGNOSIS_LIMITATION =
  'Visual image analysis highlights directly observable indicators and possible hypotheses only. It does NOT confirm a plant disease, pest species, or soil nutrient deficiency without laboratory or physical field inspection.';

export const enforceAgriculturalSafetyRules = (
  validated: ValidatedAiVisionOutput
): ImageAnalysisResult => {
  const isLowOrUnknown =
    validated.confidenceLevel === 'LOW' ||
    validated.confidenceLevel === 'UNABLE_TO_IDENTIFY' ||
    validated.imageCategory === 'UNKNOWN';

  const matchedCrop = validated.cropName
    ? findCropEntry(undefined, validated.cropName)
    : null;
  const matchedPest = findPestEntry(undefined, validated.identification);

  const labelObservations = [...validated.pesticideGuidance.labelObservations];
  if (
    validated.imageCategory === 'PESTICIDE_PRODUCT' &&
    labelObservations.length === 0
  ) {
    labelObservations.push(
      'Product text could not be verified clearly from this photo. Upload a clearer, well-lit close-up of the official CIB&RC container label and leaflet, or consult your local KVK.'
    );
  }

  const safetyPrecautions = [...validated.safetyPrecautions];
  if (safetyPrecautions.length === 0) {
    safetyPrecautions.push(
      'Always read the full legal product label and safety leaflet before opening or applying any crop protection input.',
      'Do not spray during strong winds, before rain, or during active pollinator foraging without official KVK/label instructions.'
    );
  }
  if (validated.imageCategory === 'PESTICIDE_PRODUCT') {
    safetyPrecautions.unshift(
      'Do not assume a pesticide bottle shown in a photo is approved or suitable for your crop or pest without checking CIB&RC label claims with a local agricultural officer.'
    );
  }

  const additionalInformationNeeded = [...validated.additionalInformationNeeded];
  if (additionalInformationNeeded.length === 0) {
    additionalInformationNeeded.push(
      'Confirm crop name, growth stage, field spread severity, and recent soil test report values.'
    );
  }

  const limitations = new Set<string>(validated.limitations);
  limitations.add(IMAGE_DIAGNOSIS_LIMITATION);
  if (isLowOrUnknown) {
    limitations.add(
      'Image identification confidence is low or unclear. Upload a brighter, closer, focused photo or consult your nearest Krishi Vigyan Kendra (KVK) before taking action.'
    );
  }

  const sources = [
    AGRI_SOURCES.ICAR_IPM,
    AGRI_SOURCES.NHB_BGAP,
    AGRI_SOURCES.ICAR_SOIL,
    ...(validated.imageCategory === 'PESTICIDE_PRODUCT'
      ? [AGRI_SOURCES.PIB_PESTICIDE_LABEL, AGRI_SOURCES.IPMS_PORTAL]
      : []),
  ];

  return {
    imageCategory: validated.imageCategory,
    identification: validated.identification,
    scientificName: validated.scientificName,
    cropName: validated.cropName,
    possibleIssue: validated.possibleIssue,
    visibleSymptoms:
      validated.visibleSymptoms.length > 0
        ? validated.visibleSymptoms
        : ['No clear symptom markers extracted directly from the image.'],
    confidenceLevel: validated.confidenceLevel,
    confidenceScore: Math.round(validated.confidenceScore),
    explanation: validated.explanation,
    recommendedActions:
      validated.recommendedActions.length > 0
        ? validated.recommendedActions
        : [
            'Inspect multiple plants in the field closely and consult your local Krishi Vigyan Kendra (KVK) for physical confirmation.',
          ],
    organicAlternatives: {
      soilFertilitySupport: validated.organicAlternatives.soilFertilitySupport,
      nonChemicalPestControls:
        validated.organicAlternatives.nonChemicalPestControls,
      distinctionNote: ORGANIC_DISTINCTION_NOTE,
    },
    pesticideGuidance: {
      // Strictly never present unverified product recommendations as verified
      verifiedLabelAvailable: false,
      mandatoryNotice: MANDATORY_IMAGE_PESTICIDE_FALLBACK,
      labelObservations,
      ipmPriorityNote:
        validated.pesticideGuidance.ipmPriorityNote ||
        'Follow Integrated Pest Management (IPM): prioritize monitoring, cultural sanitation, mechanical removal, and biological controls before considering any chemical intervention.',
    },
    safetyPrecautions,
    additionalInformationNeeded,
    expertConsultationRequired:
      isLowOrUnknown ? true : validated.expertConsultationRequired,
    limitations: Array.from(limitations),
    matchedCropId: matchedCrop?.id ?? null,
    matchedPestId: matchedPest?.id ?? null,
    sources,
  };
};

export const analyzeAndSaveAgriculturalImage = async (params: {
  file: Express.Multer.File;
  farmerId?: string | null;
  visionAnalyzeFn?: VisionAnalyzeFn;
}) => {
  const {
    file,
    farmerId = null,
    visionAnalyzeFn = callConfiguredVisionProvider,
  } = params;

  let imageBuffer: Buffer;
  try {
    if (file.buffer && file.buffer.length > 0) {
      imageBuffer = file.buffer;
    } else if (file.path) {
      imageBuffer = fs.readFileSync(file.path);
    } else {
      throw new AppError('Uploaded agricultural image file is empty.', 400);
    }
  } finally {
    // Delete any temporary uploaded file if present on disk
    cleanupUploadedFile(file.path);
  }

  const rawAiOutput = await visionAnalyzeFn({
    imageBuffer,
    mimeType: file.mimetype,
    originalName: file.originalname,
  });

  const parsedResult = aiVisionOutputSchema.safeParse(rawAiOutput);
  if (!parsedResult.success) {
    throw new AppError(
      'AI Vision model returned an invalid or incomplete agricultural analysis payload. Please try again with a clearer image.',
      502,
      parsedResult.error.issues.map((issue) => ({
        path: issue.path.join('.'),
        message: issue.message,
      }))
    );
  }

  const safeAnalysis = enforceAgriculturalSafetyRules(parsedResult.data);

  const savedRecord = await prisma.imageAnalysis.create({
    data: {
      farmerId: farmerId ?? null,
      imageCategory: safeAnalysis.imageCategory,
      identification: safeAnalysis.identification,
      confidenceLevel: safeAnalysis.confidenceLevel,
      analysisResult: safeAnalysis as unknown as Prisma.InputJsonValue,
    },
  });

  return savedRecord;
};

export const listRecentImageAnalyses = async (
  limit = 10,
  authenticatedFarmerId?: string | null
) => {
  return prisma.imageAnalysis.findMany({
    where: {
      farmerId: authenticatedFarmerId ?? null,
    },
    orderBy: { createdAt: 'desc' },
    take: limit,
  });
};

export const getImageAnalysisById = async (
  id: string,
  authenticatedFarmerId?: string | null
) => {
  const record = await prisma.imageAnalysis.findUnique({
    where: { id },
  });

  if (!record) {
    return null;
  }

  if (record.farmerId !== null) {
    if (!authenticatedFarmerId) {
      throw new AppError(
        'Authentication required to access this private image analysis record.',
        401
      );
    }
    if (record.farmerId !== authenticatedFarmerId) {
      throw new AppError(
        'You do not have permission to access this image analysis record.',
        403
      );
    }
  }

  return record;
};
