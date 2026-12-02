import { CropCatalogEntry } from './cropsAndPestsCatalog';
import { AGRI_SOURCES } from './sources';
import { EvidenceStatus, RecommendationItem } from '../../types/recommendation';

export interface SoilTestRecordLike {
  id: string;
  ph: number;
  electricalConductivity: number;
  organicCarbon: number;
  nitrogen: number;
  phosphorus: number;
  potassium: number;
  zinc: number | null;
  iron: number | null;
  sulphur: number | null;
  boron: number | null;
  nutrientUnits: unknown;
}

export interface NormalizedUnitResult {
  comparableValue: number | null;
  comparableUnit: string | null;
  conversionNote: string | null;
}

export const extractNutrientUnitsMap = (raw: unknown): Record<string, string> => {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return {};
  }
  const map: Record<string, string> = {};
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    if (typeof v === 'string' && v.trim() !== '') {
      map[k] = v.trim();
    }
  }
  return map;
};

/**
 * Performs ONLY exact physical/SI metric unit conversions.
 * Never assumes soil bulk density or sampling depth to convert ppm or % into kg/ha.
 */
export const normalizeEcToDsPerM = (
  value: number,
  unit: string | undefined
): NormalizedUnitResult => {
  if (!unit) {
    return {
      comparableValue: null,
      comparableUnit: null,
      conversionNote: 'Measurement unit for Electrical Conductivity (EC) was not provided.',
    };
  }
  if (unit === 'dS/m') {
    return { comparableValue: value, comparableUnit: 'dS/m', conversionNote: null };
  }
  if (unit === 'mS/cm') {
    return {
      comparableValue: value,
      comparableUnit: 'dS/m',
      conversionNote: `${value} mS/cm is physically equivalent to ${value} dS/m (1 mS/cm = 1 dS/m).`,
    };
  }
  if (unit === 'µS/cm') {
    const converted = Number((value / 1000).toFixed(4));
    return {
      comparableValue: converted,
      comparableUnit: 'dS/m',
      conversionNote: `${value} µS/cm converts directly to ${converted} dS/m (1,000 µS/cm = 1 dS/m).`,
    };
  }
  return {
    comparableValue: null,
    comparableUnit: null,
    conversionNote: `Unrecognized EC unit "${unit}". Local lab verification required.`,
  };
};

export const normalizeOcToPercent = (
  value: number,
  unit: string | undefined
): NormalizedUnitResult => {
  if (!unit) {
    return {
      comparableValue: null,
      comparableUnit: null,
      conversionNote: 'Measurement unit for Organic Carbon (OC) was not provided.',
    };
  }
  if (unit === '%') {
    return { comparableValue: value, comparableUnit: '%', conversionNote: null };
  }
  if (unit === 'g/kg') {
    const converted = Number((value / 10).toFixed(3));
    return {
      comparableValue: converted,
      comparableUnit: '%',
      conversionNote: `${value} g/kg converts directly to ${converted}% (10 g/kg = 1%).`,
    };
  }
  return {
    comparableValue: null,
    comparableUnit: null,
    conversionNote: `Unrecognized Organic Carbon unit "${unit}". Local lab verification required.`,
  };
};

export const evaluatePhRule = (
  ph: number,
  unit: string | undefined,
  crop: CropCatalogEntry | null
): {
  interpretation: string;
  evidenceStatus: EvidenceStatus;
  recommendation: RecommendationItem | null;
} => {
  if (unit !== 'pH scale (0–14)') {
    return {
      interpretation: `${ph} (${unit || 'Missing unit'}) — cannot evaluate without pH scale (0–14) confirmation.`,
      evidenceStatus: 'NEEDS_LOCAL_VERIFICATION',
      recommendation: {
        id: 'soil-ph-unit-missing',
        category: 'soil',
        title: 'Soil pH Unit Requires Confirmation',
        description: `Measured soil pH was recorded as ${ph} with unit "${unit || 'unspecified'}".`,
        reason: 'Soil reaction assessment requires standard pH scale (0–14) readings.',
        actions: ['Confirm the pH scale and suspension method on your soil test report with the testing laboratory.'],
        evidenceStatus: 'NEEDS_LOCAL_VERIFICATION',
        sourceReferences: [AGRI_SOURCES.PIB_SHC],
        limitations: ['Did not interpret soil acidity or alkalinity because the expected unit was missing or non-standard.'],
      },
    };
  }

  let shcCategory = 'Neutral (6.5–7.5)';
  if (ph < 4.5) shcCategory = 'Extremely Acidic (< 4.5)';
  else if (ph < 5.5) shcCategory = 'Strongly Acidic (4.5–5.4)';
  else if (ph < 6.5) shcCategory = 'Slightly to Moderately Acidic (5.5–6.4)';
  else if (ph <= 7.5) shcCategory = 'Neutral / Optimal Range (6.5–7.5)';
  else if (ph <= 8.5) shcCategory = 'Moderately Alkaline (7.6–8.5)';
  else shcCategory = 'Strongly Alkaline / Sodic (> 8.5)';

  const cropRange = crop?.documentedPhRange;
  const outsideCropRange = cropRange ? ph < cropRange.min || ph > cropRange.max : false;

  const actions: string[] = [];
  const limitations = [
    'Do not apply chemical soil amendments (such as agricultural lime or gypsum) without a soil laboratory buffer/gypsum requirement test.',
  ];

  if (ph < 6.0) {
    actions.push(
      'Consult your local Soil Testing Laboratory or Krishi Vigyan Kendra (KVK) to check if agricultural lime requirement testing is needed.',
      'Incorporate well-decomposed compost or farmyard manure to help buffer acidic root-zone conditions over time.'
    );
  } else if (ph > 7.5) {
    actions.push(
      'Consult your local Soil Testing Laboratory or KVK to assess alkalinity/sodicity and whether gypsum and drainage improvements are appropriate.',
      'Build soil organic matter through compost or green manure to improve soil structure and nutrient availability.'
    );
  } else {
    actions.push(
      'Maintain current soil reaction by avoiding excessive acidifying chemical fertilizers and recycling crop residues or compost.'
    );
  }

  if (outsideCropRange && cropRange) {
    actions.unshift(
      `Measured pH (${ph}) falls outside AgriShield's general pH reference range for ${crop?.name} (${cropRange.min}–${cropRange.max}); verify variety suitability or soil amendment steps with your local KVK.`
    );
    limitations.push(
      'Crop-specific pH tolerance bands are general reference profiles (rather than site-calibrated official thresholds) and require local KVK or Soil Testing Laboratory confirmation.'
    );
  }

  return {
    interpretation: outsideCropRange && cropRange
      ? `${shcCategory}; outside general ${crop?.name} pH reference (${cropRange.min}–${cropRange.max})`
      : shcCategory,
    evidenceStatus: outsideCropRange ? 'GENERAL_GUIDANCE' : 'VERIFIED_SOURCE',
    recommendation: {
      id: 'soil-ph-assessment',
      category: 'soil',
      title: `Soil Reaction (pH ${ph}): ${shcCategory}`,
      description:
        outsideCropRange && cropRange
          ? `Soil pH is ${ph} (${shcCategory}). ${cropRange.note} Current measurement falls outside that general reference band.`
          : `Soil pH is ${ph}, categorized as ${shcCategory} under Government of India Soil Health Card (SHC) soil reaction baselines.`,
      reason:
        'Soil pH governs nutrient solubility and microbial activity in the root zone under ICAR and Soil Health Card standards.',
      actions,
      evidenceStatus: outsideCropRange ? 'GENERAL_GUIDANCE' : 'VERIFIED_SOURCE',
      sourceReferences: [AGRI_SOURCES.PIB_SHC, AGRI_SOURCES.ICAR_SOIL],
      limitations,
      metadata: {
        measuredPh: ph,
        unit,
        shcCategory,
      },
    },
  };
};
