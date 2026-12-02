import { z } from 'zod';

export const IMAGE_CATEGORY_VALUES = [
  'CROP_HEALTH',
  'PEST',
  'DISEASE',
  'NUTRIENT_DEFICIENCY',
  'CROP_STRESS',
  'PESTICIDE_PRODUCT',
  'OTHER',
  'UNKNOWN',
] as const;

export const CONFIDENCE_LEVEL_VALUES = [
  'HIGH',
  'MODERATE',
  'LOW',
  'UNABLE_TO_IDENTIFY',
] as const;

const nullableTrimmedString = z.preprocess(
  (val) => {
    if (val === undefined || val === null) return null;
    if (typeof val === 'string') {
      const trimmed = val.trim();
      return trimmed === '' || trimmed.toLowerCase() === 'null' ? null : trimmed;
    }
    return val;
  },
  z.string().max(240).nullable()
);

const cleanStringArray = z.preprocess(
  (val) => (Array.isArray(val) ? val : []),
  z.array(z.string().trim().min(1).max(600)).max(15)
);

export const aiVisionOutputSchema = z.object({
  imageCategory: z.enum(IMAGE_CATEGORY_VALUES),
  identification: z.string().trim().min(1).max(300),
  scientificName: nullableTrimmedString,
  cropName: nullableTrimmedString,
  possibleIssue: z.string().trim().min(1).max(500),
  visibleSymptoms: cleanStringArray,
  confidenceLevel: z.enum(CONFIDENCE_LEVEL_VALUES),
  confidenceScore: z.coerce.number().finite().min(0).max(100),
  explanation: z.string().trim().min(1).max(2000),
  recommendedActions: cleanStringArray,
  organicAlternatives: z.object({
    soilFertilitySupport: cleanStringArray,
    nonChemicalPestControls: cleanStringArray,
    distinctionNote: z.string().trim().max(600).optional().default(''),
  }),
  pesticideGuidance: z.object({
    verifiedLabelAvailable: z.boolean().optional().default(false),
    mandatoryNotice: z.string().trim().max(600).optional().default(''),
    labelObservations: cleanStringArray,
    ipmPriorityNote: z.string().trim().max(600).optional().default(''),
  }),
  safetyPrecautions: cleanStringArray,
  additionalInformationNeeded: cleanStringArray,
  expertConsultationRequired: z.boolean(),
  limitations: cleanStringArray,
});

export type ValidatedAiVisionOutput = z.infer<typeof aiVisionOutputSchema>;
