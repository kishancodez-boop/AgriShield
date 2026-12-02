import { CropCatalogEntry } from '../../data/recommendationRules/cropsAndPestsCatalog';
import {
  evaluatePhRule,
  extractNutrientUnitsMap,
  normalizeEcToDsPerM,
  normalizeOcToPercent,
  SoilTestRecordLike,
} from '../../data/recommendationRules/soilRules';
import { AGRI_SOURCES } from '../../data/recommendationRules/sources';
import {
  EvidenceStatus,
  RecommendationItem,
  SoilAnalysisSection,
} from '../../types/recommendation';

export interface AnalyzedSoilSignals {
  lowOrganicCarbon: boolean;
  lowNitrogenKgHa: boolean;
  highNitrogenKgHa: boolean;
  salinityWatch: boolean;
  acidicSoil: boolean;
  alkalineSoil: boolean;
  section: SoilAnalysisSection;
}

const evaluateMacroNutrient = (
  key: 'nitrogen' | 'phosphorus' | 'potassium',
  label: string,
  value: number,
  unit: string | undefined,
  lowLimit: number,
  highLimit: number
): {
  interpretation: string;
  evidenceStatus: EvidenceStatus;
  band: 'low' | 'medium' | 'high' | 'unverified';
  recommendation: RecommendationItem | null;
} => {
  if (unit !== 'kg/ha') {
    return {
      interpretation: `${value} ${unit || '(unit missing)'} — cannot compare against kg/ha Soil Health Card benchmarks without laboratory bulk-density and extraction verification.`,
      evidenceStatus: 'NEEDS_LOCAL_VERIFICATION',
      band: 'unverified',
      recommendation: {
        id: `soil-${key}-unit-local-verify`,
        category: 'soil',
        title: `${label}: Lab Unit Requires Local Conversion (${value} ${unit || 'unspecified'})`,
        description: `Your soil test reports ${label} as ${value} ${unit || 'without a unit'}. Standard Indian Soil Health Card national reference classes are calibrated in kg/ha using specific extraction protocols.`,
        reason:
          'AgriShield never converts mg/kg (ppm), mg/100g, or % into kg/ha by assuming soil bulk density or sampling depth.',
        actions: [
          `Share your ${label} reading (${value} ${unit || 'unspecified'}) with your soil-testing lab or local KVK to confirm equivalent kg/ha status using their extraction method.`,
        ],
        evidenceStatus: 'NEEDS_LOCAL_VERIFICATION',
        sourceReferences: [AGRI_SOURCES.PIB_SHC, AGRI_SOURCES.ICAR_SOIL],
        limitations: [
          'Cross-unit nutrient classification skipped intentionally to avoid misleading assumptions.',
        ],
        metadata: { parameter: key, measuredValue: value, unit: unit ?? null },
      },
    };
  }

  let band: 'low' | 'medium' | 'high' = 'medium';
  let bandLabel = `Medium (${lowLimit}–${highLimit} kg/ha general SHC baseline)`;
  if (value < lowLimit) {
    band = 'low';
    bandLabel = `Low (< ${lowLimit} kg/ha general SHC baseline)`;
  } else if (value > highLimit) {
    band = 'high';
    bandLabel = `High (> ${highLimit} kg/ha general SHC baseline)`;
  }

  const actionsByBand: Record<'low' | 'medium' | 'high', string[]> = {
    low: [
      `Follow Soil Test Crop Response (STCR) or State Agricultural University (SAU) ${label} schedules suited to your target crop rather than blanket dosing.`,
      key === 'nitrogen'
        ? 'Combine organic nitrogen sources (compost, legume crop rotation, or crop-specific biofertilizers) with split nutrient scheduling where locally advised.'
        : 'Pair organic matter additions with KVK-verified soil nutrient corrections during basal field preparation.',
    ],
    medium: [
      `Maintain balanced ${label} application in line with local crop recommendations without over-dosing.`,
    ],
    high: [
      `Avoid excess ${label} top-dressing; check with your local KVK whether maintenance or reduced dosing is advised under Soil Health Card guidelines.`,
    ],
  };

  return {
    interpretation: bandLabel,
    evidenceStatus: 'GENERAL_GUIDANCE',
    band,
    recommendation:
      band === 'low' || band === 'high'
        ? {
            id: `soil-${key}-${band}`,
            category: 'soil',
            title: `${label} (${value} kg/ha): ${band === 'low' ? 'Below General Baseline' : 'Above General Baseline'}`,
            description: `Measured ${label} is ${value} kg/ha (${bandLabel}).`,
            reason:
              'Interpreted against general Indian Soil Health Card national reference classes in kg/ha while preserving unit fidelity.',
            actions: actionsByBand[band],
            evidenceStatus: 'GENERAL_GUIDANCE',
            sourceReferences: [AGRI_SOURCES.PIB_SHC, AGRI_SOURCES.ICAR_SOIL],
            limitations: [
              'National SHC boundaries can differ across states and extraction methods (e.g., Olsen vs. Bray P, or elemental P vs. P₂O₅); confirm exact fertilizer dose with your local KVK/STCR calculator.',
            ],
            metadata: { parameter: key, measuredValue: value, unit: 'kg/ha', band },
          }
        : null,
  };
};

export const analyzeSoilTest = (
  soilTest: SoilTestRecordLike | null,
  crop: CropCatalogEntry | null
): AnalyzedSoilSignals => {
  if (!soilTest) {
    const missingItem: RecommendationItem = {
      id: 'soil-test-not-provided',
      category: 'soil',
      title: 'No Soil Test Report Attached',
      description:
        'This advisory was generated from crop and pest inputs without a linked laboratory soil test report.',
      reason:
        'Soil pH, salinity (EC), organic carbon, and nutrient levels cannot be assessed reliably by visual crop symptoms alone.',
      actions: [
        'Collect representative composite topsoil samples and submit a soil test through your local Soil Health Card laboratory or Krishi Vigyan Kendra (KVK).',
        'Enter or upload your laboratory values on AgriShield’s Soil Test page, then re-run Get Advisory with the saved report attached.',
      ],
      evidenceStatus: 'NEEDS_LOCAL_VERIFICATION',
      sourceReferences: [AGRI_SOURCES.PIB_SHC, AGRI_SOURCES.ICAR_SOIL],
      limitations: [
        'Without measured laboratory values, AgriShield withholds site-specific nutrient and pH amendment guidance.',
      ],
    };

    return {
      lowOrganicCarbon: false,
      lowNitrogenKgHa: false,
      highNitrogenKgHa: false,
      salinityWatch: false,
      acidicSoil: false,
      alkalineSoil: false,
      section: {
        hasSoilTest: false,
        soilTestId: null,
        measuredSummary: [],
        recommendations: [missingItem],
        overallNote:
          'No soil test record was attached. Attach a soil test on /soil-test to unlock unit-verified soil health analysis.',
      },
    };
  }

  const units = extractNutrientUnitsMap(soilTest.nutrientUnits);
  const measuredSummary: SoilAnalysisSection['measuredSummary'] = [];
  const recommendations: RecommendationItem[] = [];

  // 1. Soil pH
  const phEval = evaluatePhRule(soilTest.ph, units.ph, crop);
  measuredSummary.push({
    parameter: 'Soil pH',
    value: soilTest.ph,
    unit: units.ph || 'Unit missing',
    interpretation: phEval.interpretation,
    evidenceStatus: phEval.evidenceStatus,
  });
  if (phEval.recommendation) {
    recommendations.push(phEval.recommendation);
  }

  // 2. Electrical Conductivity (EC)
  const ecNorm = normalizeEcToDsPerM(
    soilTest.electricalConductivity,
    units.electricalConductivity
  );
  let salinityWatch = false;
  if (ecNorm.comparableValue === null) {
    measuredSummary.push({
      parameter: 'Electrical Conductivity (EC)',
      value: soilTest.electricalConductivity,
      unit: units.electricalConductivity || 'Unit missing',
      interpretation: ecNorm.conversionNote || 'Local lab verification required.',
      evidenceStatus: 'NEEDS_LOCAL_VERIFICATION',
    });
    recommendations.push({
      id: 'soil-ec-unit-verify',
      category: 'soil',
      title: 'Electrical Conductivity (EC) Requires Unit Confirmation',
      description: `EC value is ${soilTest.electricalConductivity} (${units.electricalConductivity || 'missing unit'}).`,
      reason: 'Salinity interpretation requires confirmed dS/m, mS/cm, or µS/cm measurement units.',
      actions: ['Confirm the exact EC unit on your laboratory sheet before evaluating salt stress.'],
      evidenceStatus: 'NEEDS_LOCAL_VERIFICATION',
      sourceReferences: [AGRI_SOURCES.PIB_SHC],
      limitations: ['Did not apply salinity thresholds due to missing or unrecognized unit.'],
    });
  } else {
    const ecVal = ecNorm.comparableValue;
    let ecInterp = 'Normal / Safe (< 1.0 dS/m)';
    if (ecVal >= 1.0 && ecVal <= 2.0) {
      ecInterp = 'Slightly Elevated / Watch Germination (1.0–2.0 dS/m)';
      salinityWatch = true;
    } else if (ecVal > 2.0) {
      ecInterp = 'Elevated Salinity Risk (> 2.0 dS/m)';
      salinityWatch = true;
    }

    measuredSummary.push({
      parameter: 'Electrical Conductivity (EC)',
      value: soilTest.electricalConductivity,
      unit: units.electricalConductivity || 'dS/m',
      interpretation: ecNorm.conversionNote ? `${ecInterp} (${ecNorm.conversionNote})` : ecInterp,
      evidenceStatus: 'VERIFIED_SOURCE',
    });

    if (salinityWatch) {
      recommendations.push({
        id: 'soil-ec-salinity',
        category: 'soil',
        title: `Elevated Electrical Conductivity (${ecVal} dS/m Equivalent)`,
        description: `Measured EC (${soilTest.electricalConductivity} ${units.electricalConductivity}) equates to ${ecVal} dS/m, above the < 1.0 dS/m normal range.`,
        reason:
          'Soluble salt levels above 1.0 dS/m can stress seed germination and water uptake, particularly above 2.0 dS/m.',
        actions: [
          'Check irrigation water quality (EC/TDS) and ensure proper field drainage to prevent salt buildup.',
          'Consult your local KVK before leaching or applying any soil reclamation amendments.',
        ],
        evidenceStatus: 'VERIFIED_SOURCE',
        sourceReferences: [AGRI_SOURCES.PIB_SHC, AGRI_SOURCES.ICAR_SOIL],
        limitations: [
          'Salt tolerance varies across crops and growth stages; verify crop-specific threshold with your local KVK.',
        ],
      });
    }
  }

  // 3. Organic Carbon (OC)
  const ocNorm = normalizeOcToPercent(soilTest.organicCarbon, units.organicCarbon);
  let lowOrganicCarbon = false;
  if (ocNorm.comparableValue === null) {
    measuredSummary.push({
      parameter: 'Organic Carbon (OC)',
      value: soilTest.organicCarbon,
      unit: units.organicCarbon || 'Unit missing',
      interpretation: ocNorm.conversionNote || 'Local lab verification required.',
      evidenceStatus: 'NEEDS_LOCAL_VERIFICATION',
    });
    recommendations.push({
      id: 'soil-oc-unit-verify',
      category: 'soil',
      title: 'Organic Carbon Unit Requires Confirmation',
      description: `Organic Carbon recorded as ${soilTest.organicCarbon} (${units.organicCarbon || 'unit missing'}).`,
      reason: 'Soil Health Card OC classes require % or g/kg measurement confirmation.',
      actions: ['Verify Organic Carbon units (% or g/kg) with your soil testing lab.'],
      evidenceStatus: 'NEEDS_LOCAL_VERIFICATION',
      sourceReferences: [AGRI_SOURCES.PIB_SHC],
      limitations: ['Skipped Organic Carbon classification because unit was missing or unrecognized.'],
    });
  } else {
    const ocPct = ocNorm.comparableValue;
    let ocInterp = 'Medium Organic Carbon (0.50%–0.75%)';
    if (ocPct < 0.5) {
      ocInterp = 'Low Organic Carbon (< 0.50%)';
      lowOrganicCarbon = true;
    } else if (ocPct > 0.75) {
      ocInterp = 'High Organic Carbon (> 0.75%)';
    }

    measuredSummary.push({
      parameter: 'Organic Carbon (OC)',
      value: soilTest.organicCarbon,
      unit: units.organicCarbon || '%',
      interpretation: ocNorm.conversionNote ? `${ocInterp} (${ocNorm.conversionNote})` : ocInterp,
      evidenceStatus: 'VERIFIED_SOURCE',
    });

    if (lowOrganicCarbon) {
      recommendations.push({
        id: 'soil-oc-low',
        category: 'soil',
        title: `Low Soil Organic Carbon (${ocPct}% Equivalent)`,
        description: `Measured Organic Carbon (${soilTest.organicCarbon} ${units.organicCarbon}) corresponds to ${ocPct}%, below the 0.50% Soil Health Card threshold.`,
        reason:
          'Low organic carbon weakens water retention, soil aggregation, and beneficial microbial activity.',
        actions: [
          'Prioritize clean compost, vermicompost, crop residue retention, or green manuring between crop cycles.',
          'Avoid burning crop residues after harvest so organic matter gradually rebuilds.',
        ],
        evidenceStatus: 'VERIFIED_SOURCE',
        sourceReferences: [AGRI_SOURCES.PIB_SHC, AGRI_SOURCES.ICAR_SOIL, AGRI_SOURCES.NHB_BGAP],
        limitations: [
          'Building soil organic carbon occurs over multiple seasons and does not replace direct pest management.',
        ],
      });
    }
  }

  // 4. Macronutrients (N, P, K)
  const nEval = evaluateMacroNutrient(
    'nitrogen',
    'Available Nitrogen (N)',
    soilTest.nitrogen,
    units.nitrogen,
    280,
    560
  );
  measuredSummary.push({
    parameter: 'Available Nitrogen (N)',
    value: soilTest.nitrogen,
    unit: units.nitrogen || 'Unit missing',
    interpretation: nEval.interpretation,
    evidenceStatus: nEval.evidenceStatus,
  });
  if (nEval.recommendation) recommendations.push(nEval.recommendation);

  const pEval = evaluateMacroNutrient(
    'phosphorus',
    'Available Phosphorus (P)',
    soilTest.phosphorus,
    units.phosphorus,
    10,
    25
  );
  measuredSummary.push({
    parameter: 'Available Phosphorus (P)',
    value: soilTest.phosphorus,
    unit: units.phosphorus || 'Unit missing',
    interpretation: pEval.interpretation,
    evidenceStatus: pEval.evidenceStatus,
  });
  if (pEval.recommendation) recommendations.push(pEval.recommendation);

  const kEval = evaluateMacroNutrient(
    'potassium',
    'Available Potassium (K)',
    soilTest.potassium,
    units.potassium,
    110,
    280
  );
  measuredSummary.push({
    parameter: 'Available Potassium (K)',
    value: soilTest.potassium,
    unit: units.potassium || 'Unit missing',
    interpretation: kEval.interpretation,
    evidenceStatus: kEval.evidenceStatus,
  });
  if (kEval.recommendation) recommendations.push(kEval.recommendation);

  // 5. Optional Micronutrients (Zn, Fe, S, B) — never invent universal thresholds
  const optionalMicros: Array<{ key: 'zinc' | 'iron' | 'sulphur' | 'boron'; label: string; value: number | null }> = [
    { key: 'zinc', label: 'Zinc (Zn)', value: soilTest.zinc },
    { key: 'iron', label: 'Iron (Fe)', value: soilTest.iron },
    { key: 'sulphur', label: 'Sulphur (S)', value: soilTest.sulphur },
    { key: 'boron', label: 'Boron (B)', value: soilTest.boron },
  ];

  const presentMicros = optionalMicros.filter((m) => m.value !== null);
  for (const micro of presentMicros) {
    const mUnit = units[micro.key] || 'Unit missing';
    measuredSummary.push({
      parameter: micro.label,
      value: micro.value as number,
      unit: mUnit,
      interpretation: `Measured ${micro.value} ${mUnit}; requires local soil laboratory critical-limit interpretation for crop and soil pH.`,
      evidenceStatus: 'NEEDS_LOCAL_VERIFICATION',
    });
  }

  if (presentMicros.length > 0) {
    recommendations.push({
      id: 'soil-micronutrients-local-lab',
      category: 'soil',
      title: 'Secondary & Micronutrient Values Recorded — Confirm Local Critical Limits',
      description: `Recorded optional parameters: ${presentMicros
        .map((m) => `${m.label}: ${m.value} ${units[m.key] || '(unit missing)'}`)
        .join(', ')}.`,
      reason:
        'Critical deficiency thresholds for Zn, Fe, S, and B vary by extraction reagent (e.g., DTPA vs. hot-water extraction), soil pH, and target crop.',
      actions: [
        'Confirm deficiency or sufficiency status directly against the critical-limit chart printed on your Soil Health Card or with your local KVK.',
      ],
      evidenceStatus: 'NEEDS_LOCAL_VERIFICATION',
      sourceReferences: [AGRI_SOURCES.PIB_SHC, AGRI_SOURCES.ICAR_SOIL],
      limitations: [
        'AgriShield avoids inventing universal low/medium/high micronutrient cutoffs where reagent and soil context are unconfirmed.',
      ],
    });
  }

  return {
    lowOrganicCarbon,
    lowNitrogenKgHa: nEval.band === 'low',
    highNitrogenKgHa: nEval.band === 'high',
    salinityWatch,
    acidicSoil: soilTest.ph < 6.0 && units.ph === 'pH scale (0–14)',
    alkalineSoil: soilTest.ph > 7.5 && units.ph === 'pH scale (0–14)',
    section: {
      hasSoilTest: true,
      soilTestId: soilTest.id,
      measuredSummary,
      recommendations,
      overallNote:
        'Soil values were evaluated strictly against their recorded units. Cross-unit conversions were limited to verified SI/metric equivalents (EC and OC), while unit-dependent or lab-method-dependent readings are flagged for local verification.',
    },
  };
};
