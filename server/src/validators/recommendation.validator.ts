import { z } from 'zod';

export const GROWTH_STAGE_ENUM = z.enum([
  'seedling',
  'vegetative',
  'flowering',
  'fruiting',
  'maturity',
]);

export const SEVERITY_ENUM = z.enum(['low', 'moderate', 'severe']);

export const generateAdvisorySchema = z
  .object({
    cropId: z.string().trim().min(1).max(100).optional(),
    cropName: z.string().trim().min(1).max(120).optional(),
    growthStage: GROWTH_STAGE_ENUM,
    pestId: z.string().trim().min(1).max(120).optional(),
    pestName: z.string().trim().min(1).max(120).optional(),
    symptoms: z
      .string({ required_error: 'Observed crop symptoms are required.' })
      .trim()
      .min(10, 'Please describe observed symptoms in at least 10 characters.')
      .max(2000, 'Symptoms description cannot exceed 2000 characters.'),
    severity: SEVERITY_ENUM.optional().nullable(),
    soilTestId: z.string().trim().min(1).max(120).optional().nullable(),
  })
  .superRefine((data, ctx) => {
    if (!data.cropId && !data.cropName) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['cropId'],
        message: 'A crop selection (cropId or cropName) is required.',
      });
    }
  });

export type GenerateAdvisoryInput = z.infer<typeof generateAdvisorySchema>;
