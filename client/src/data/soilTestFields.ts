import {
  SoilFieldConfig,
  SoilFieldKey,
  SoilTestFormValues,
  SoilTestUnitErrors,
  SoilTestUnitSelections,
  SoilTestValueErrors,
} from '../types/soilTest';

export const FIXED_PH_UNIT = 'pH scale (0–14)';

export const INITIAL_SOIL_VALUES: SoilTestFormValues = {
  ph: '',
  ec: '',
  organicCarbon: '',
  nitrogen: '',
  phosphorus: '',
  potassium: '',
  zinc: '',
  iron: '',
  sulphur: '',
  boron: '',
};

export const INITIAL_SOIL_UNITS: SoilTestUnitSelections = {
  ph: FIXED_PH_UNIT,
  ec: '',
  organicCarbon: '',
  nitrogen: '',
  phosphorus: '',
  potassium: '',
  zinc: '',
  iron: '',
  sulphur: '',
  boron: '',
};

export const CORE_SOIL_FIELDS: SoilFieldConfig[] = [
  {
    key: 'ph',
    label: 'Soil pH',
    unitOptions: [FIXED_PH_UNIT],
    fixedUnit: FIXED_PH_UNIT,
    placeholder: 'e.g. 6.8',
    helperText:
      'Measures how acidic or alkaline your soil is on the 0 to 14 pH scale.',
    required: true,
    min: 0,
    max: 14,
  },
  {
    key: 'ec',
    label: 'Electrical Conductivity (EC)',
    unitOptions: ['dS/m', 'mS/cm', 'µS/cm'],
    placeholder: 'e.g. 0.45',
    helperText:
      'Shows total dissolved salts in soil water. Select the exact conductivity unit printed on your report.',
    required: true,
    min: 0,
  },
  {
    key: 'organicCarbon',
    label: 'Organic Carbon',
    unitOptions: ['%', 'g/kg'],
    placeholder: 'e.g. 0.62',
    helperText:
      'Indicates decomposed organic matter in topsoil. Select % or g/kg as listed on your lab sheet.',
    required: true,
    min: 0,
  },
  {
    key: 'nitrogen',
    label: 'Available Nitrogen (N)',
    unitOptions: ['kg/ha', 'ppm (mg/kg)', 'mg/100g', '%'],
    placeholder: 'e.g. 240',
    helperText:
      'Supports leafy plant growth. Select the exact reporting unit shown on your lab sheet.',
    required: true,
    min: 0,
  },
  {
    key: 'phosphorus',
    label: 'Available Phosphorus (P)',
    unitOptions: ['kg/ha', 'ppm (mg/kg)', 'mg/100g', '%'],
    placeholder: 'e.g. 18',
    helperText:
      'Supports root development and flowering. Select the exact unit shown on your lab sheet.',
    required: true,
    min: 0,
  },
  {
    key: 'potassium',
    label: 'Available Potassium (K)',
    unitOptions: ['kg/ha', 'ppm (mg/kg)', 'mg/100g', '%'],
    placeholder: 'e.g. 190',
    helperText:
      'Supports water regulation and grain quality. Select the exact unit shown on your lab sheet.',
    required: true,
    min: 0,
  },
];

export const OPTIONAL_SOIL_FIELDS: SoilFieldConfig[] = [
  {
    key: 'zinc',
    label: 'Zinc (Zn)',
    unitOptions: ['ppm (mg/kg)', 'mg/kg', 'kg/ha'],
    placeholder: 'e.g. 0.8',
    helperText:
      'Supports enzyme activity and early shoot growth. Choose the unit if entering a value.',
    required: false,
    min: 0,
  },
  {
    key: 'iron',
    label: 'Iron (Fe)',
    unitOptions: ['ppm (mg/kg)', 'mg/kg', 'kg/ha'],
    placeholder: 'e.g. 4.5',
    helperText:
      'Essential for chlorophyll production. Choose the unit if entering a value.',
    required: false,
    min: 0,
  },
  {
    key: 'sulphur',
    label: 'Sulphur (S)',
    unitOptions: ['ppm (mg/kg)', 'mg/kg', 'kg/ha'],
    placeholder: 'e.g. 12',
    helperText:
      'Supports protein formation in pulses and oilseeds. Choose the unit if entering a value.',
    required: false,
    min: 0,
  },
  {
    key: 'boron',
    label: 'Boron (B)',
    unitOptions: ['ppm (mg/kg)', 'mg/kg', 'kg/ha'],
    placeholder: 'e.g. 0.5',
    helperText:
      'Supports pollination and seed setting. Choose the unit if entering a value.',
    required: false,
    min: 0,
  },
];

export const ALL_SOIL_FIELDS: SoilFieldConfig[] = [
  ...CORE_SOIL_FIELDS,
  ...OPTIONAL_SOIL_FIELDS,
];

export const ALLOWED_REPORT_EXTENSIONS = ['pdf', 'jpg', 'jpeg', 'png'] as const;
export const ALLOWED_REPORT_MIME_TYPES = [
  'application/pdf',
  'image/jpeg',
  'image/png',
];
export const MAX_REPORT_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

export const formatFileSize = (bytes: number): string => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
};

export const validateReportFile = (file: File): string | null => {
  const extension = file.name.split('.').pop()?.toLowerCase() ?? '';
  const hasValidExt = (ALLOWED_REPORT_EXTENSIONS as readonly string[]).includes(
    extension
  );
  const hasValidMime =
    file.type === '' ? hasValidExt : ALLOWED_REPORT_MIME_TYPES.includes(file.type);

  if (!hasValidExt || !hasValidMime) {
    return 'Unsupported file format. Please select a PDF, JPG, JPEG, or PNG soil test report.';
  }

  if (file.size === 0) {
    return 'The selected file is empty. Please choose a valid soil test report.';
  }

  if (file.size > MAX_REPORT_FILE_SIZE_BYTES) {
    return 'File size exceeds the 5 MB limit. Please choose a smaller report file.';
  }

  return null;
};

const DECIMAL_PATTERN = /^-?(\d+\.?\d*|\.\d+)$/;

export const validateSingleSoilField = (
  config: SoilFieldConfig,
  rawValue: string,
  unitValue: string
): { valueError?: string; unitError?: string } => {
  const trimmedValue = rawValue.trim();
  const trimmedUnit = unitValue.trim();

  let valueError: string | undefined;
  let unitError: string | undefined;

  if (trimmedValue === '') {
    if (config.required) {
      valueError = `${config.label} is required.`;
    }
  } else if (!DECIMAL_PATTERN.test(trimmedValue)) {
    valueError = `Enter a valid numeric value for ${config.label}.`;
  } else {
    const numericValue = Number(trimmedValue);
    if (!Number.isFinite(numericValue)) {
      valueError = `Enter a valid finite number for ${config.label}.`;
    } else if (config.min !== undefined && numericValue < config.min) {
      valueError = `${config.label} cannot be less than ${config.min}.`;
    } else if (config.max !== undefined && numericValue > config.max) {
      valueError = `${config.label} cannot exceed ${config.max}.`;
    } else if (trimmedUnit === '%' && numericValue > 100) {
      valueError = `${config.label} percentage (%) cannot exceed 100.`;
    } else if (trimmedUnit === 'g/kg' && numericValue > 1000) {
      valueError = `${config.label} in g/kg cannot exceed 1000.`;
    }
  }

  // Unit validation: required fields always need a valid unit; optional fields need a unit if a value is entered
  if (config.required) {
    if (!trimmedUnit || !config.unitOptions.includes(trimmedUnit)) {
      unitError = `Select the unit for ${config.label}.`;
    }
  } else if (trimmedValue !== '') {
    if (!trimmedUnit || !config.unitOptions.includes(trimmedUnit)) {
      unitError = `Select the unit for ${config.label}.`;
    }
  }

  return { valueError, unitError };
};

export const validateSoilForm = (
  values: SoilTestFormValues,
  units: SoilTestUnitSelections
): {
  isValid: boolean;
  valueErrors: SoilTestValueErrors;
  unitErrors: SoilTestUnitErrors;
} => {
  const valueErrors: SoilTestValueErrors = {};
  const unitErrors: SoilTestUnitErrors = {};

  for (const field of ALL_SOIL_FIELDS) {
    const { valueError, unitError } = validateSingleSoilField(
      field,
      values[field.key],
      units[field.key]
    );
    if (valueError) {
      valueErrors[field.key] = valueError;
    }
    if (unitError) {
      unitErrors[field.key] = unitError;
    }
  }

  const isValid =
    (Object.keys(valueErrors) as SoilFieldKey[]).length === 0 &&
    (Object.keys(unitErrors) as SoilFieldKey[]).length === 0;

  return { isValid, valueErrors, unitErrors };
};
