import { z } from 'zod';

export const PH_UNITS = ['pH scale (0–14)'] as const;
export const EC_UNITS = ['dS/m', 'mS/cm', 'µS/cm'] as const;
export const ORGANIC_CARBON_UNITS = ['%', 'g/kg'] as const;
export const MACRO_NUTRIENT_UNITS = ['kg/ha', 'ppm (mg/kg)', 'mg/100g', '%'] as const;
export const MICRO_NUTRIENT_UNITS = ['ppm (mg/kg)', 'mg/kg', 'kg/ha'] as const;

const requiredNonNegativeNumber = (label: string) =>
  z.coerce
    .number({ invalid_type_error: `${label} must be a valid number.` })
    .finite(`${label} must be a finite number.`)
    .min(0, `${label} cannot be negative.`);

const optionalNonNegativeNumber = (label: string) =>
  z.preprocess(
    (val) => (val === '' || val === null || val === undefined ? undefined : val),
    z.coerce
      .number({ invalid_type_error: `${label} must be a valid number.` })
      .finite(`${label} must be a finite number.`)
      .min(0, `${label} cannot be negative.`)
      .optional()
  );

const nutrientUnitsSchema = z.object({
  ph: z.enum(PH_UNITS, {
    errorMap: () => ({ message: 'Soil pH unit must be "pH scale (0–14)".' }),
  }),
  electricalConductivity: z.enum(EC_UNITS, {
    errorMap: () => ({
      message: 'Electrical Conductivity unit must be selected (dS/m, mS/cm, or µS/cm).',
    }),
  }),
  organicCarbon: z.enum(ORGANIC_CARBON_UNITS, {
    errorMap: () => ({
      message: 'Organic Carbon unit must be selected (% or g/kg).',
    }),
  }),
  nitrogen: z.enum(MACRO_NUTRIENT_UNITS, {
    errorMap: () => ({
      message: 'Nitrogen (N) unit must be selected (kg/ha, ppm (mg/kg), mg/100g, or %).',
    }),
  }),
  phosphorus: z.enum(MACRO_NUTRIENT_UNITS, {
    errorMap: () => ({
      message: 'Phosphorus (P) unit must be selected (kg/ha, ppm (mg/kg), mg/100g, or %).',
    }),
  }),
  potassium: z.enum(MACRO_NUTRIENT_UNITS, {
    errorMap: () => ({
      message: 'Potassium (K) unit must be selected (kg/ha, ppm (mg/kg), mg/100g, or %).',
    }),
  }),
  zinc: z.enum(MICRO_NUTRIENT_UNITS).optional(),
  iron: z.enum(MICRO_NUTRIENT_UNITS).optional(),
  sulphur: z.enum(MICRO_NUTRIENT_UNITS).optional(),
  boron: z.enum(MICRO_NUTRIENT_UNITS).optional(),
});

export const createSoilTestSchema = z
  .object({
    farmerId: z.string().trim().min(1).optional(),
    farmId: z.string().trim().min(1).optional(),
    ph: z.coerce
      .number({ invalid_type_error: 'Soil pH must be a valid number.' })
      .finite('Soil pH must be a finite number.')
      .min(0, 'Soil pH cannot be less than 0.')
      .max(14, 'Soil pH cannot exceed 14.'),
    electricalConductivity: requiredNonNegativeNumber('Electrical Conductivity (EC)'),
    organicCarbon: requiredNonNegativeNumber('Organic Carbon'),
    nitrogen: requiredNonNegativeNumber('Available Nitrogen (N)'),
    phosphorus: requiredNonNegativeNumber('Available Phosphorus (P)'),
    potassium: requiredNonNegativeNumber('Available Potassium (K)'),
    zinc: optionalNonNegativeNumber('Zinc (Zn)'),
    iron: optionalNonNegativeNumber('Iron (Fe)'),
    sulphur: optionalNonNegativeNumber('Sulphur (S)'),
    boron: optionalNonNegativeNumber('Boron (B)'),
    nutrientUnits: nutrientUnitsSchema,
  })
  .superRefine((data, ctx) => {
    if (data.nutrientUnits.organicCarbon === '%' && data.organicCarbon > 100) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['organicCarbon'],
        message: 'Organic Carbon percentage (%) cannot exceed 100.',
      });
    }
    if (data.nutrientUnits.organicCarbon === 'g/kg' && data.organicCarbon > 1000) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['organicCarbon'],
        message: 'Organic Carbon in g/kg cannot exceed 1000.',
      });
    }

    const percentageCheck = [
      { key: 'nitrogen' as const, label: 'Available Nitrogen (N)' },
      { key: 'phosphorus' as const, label: 'Available Phosphorus (P)' },
      { key: 'potassium' as const, label: 'Available Potassium (K)' },
    ];
    for (const macro of percentageCheck) {
      if (data.nutrientUnits[macro.key] === '%' && data[macro.key] > 100) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: [macro.key],
          message: `${macro.label} percentage (%) cannot exceed 100.`,
        });
      }
    }

    const optionalFields = [
      { key: 'zinc' as const, label: 'Zinc (Zn)' },
      { key: 'iron' as const, label: 'Iron (Fe)' },
      { key: 'sulphur' as const, label: 'Sulphur (S)' },
      { key: 'boron' as const, label: 'Boron (B)' },
    ];

    for (const opt of optionalFields) {
      if (data[opt.key] !== undefined && !data.nutrientUnits[opt.key]) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['nutrientUnits', opt.key],
          message: `Please specify the unit for ${opt.label} when entering a value.`,
        });
      }
    }
  });

export type CreateSoilTestInput = z.infer<typeof createSoilTestSchema>;
