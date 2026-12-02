import {
  CropCatalogEntry,
  PestCatalogEntry,
} from '../../data/recommendationRules/cropsAndPestsCatalog';
import {
  assessSymptomSufficiency,
  countMatchingSymptomKeywords,
  GROWTH_STAGE_GUIDANCE,
  GROWTH_STAGE_LABELS,
  severityNote,
} from '../../data/recommendationRules/pestRules';
import { AGRI_SOURCES } from '../../data/recommendationRules/sources';
import {
  CropPestAssessmentSection,
  CropPestConsistencyResult,
  GrowthStageValue,
  RecommendationItem,
  SeverityValue,
} from '../../types/recommendation';
import { AnalyzedSoilSignals } from './soilAnalysis';

const UNIDENTIFIED_PEST_ID = '__unidentified__';

export const analyzePestAndCropContext = (params: {
  crop: CropCatalogEntry | null;
  cropNameInput: string;
  growthStage: GrowthStageValue;
  pest: PestCatalogEntry | null;
  pestIdInput?: string;
  pestNameInput?: string;
  symptoms: string;
  severity: SeverityValue | null;
  soilSignals: AnalyzedSoilSignals;
}): {
  assessment: CropPestAssessmentSection;
  pestManagement: RecommendationItem[];
} => {
  const {
    crop,
    cropNameInput,
    growthStage,
    pest,
    pestIdInput,
    pestNameInput,
    symptoms,
    severity,
    soilSignals,
  } = params;

  const resolvedCropName = crop?.name ?? cropNameInput;
  const isExplicitUnidentified =
    pestIdInput === UNIDENTIFIED_PEST_ID ||
    (!pest && !pestNameInput);

  let consistency: CropPestConsistencyResult;

  if (pest && crop && pest.affectedCropId !== crop.id) {
    consistency = {
      isConsistent: false,
      status: 'CROP_PEST_MISMATCH',
      explanation: `Warning: "${pest.name}" in AgriShield's dataset is primarily documented on ${pest.affectedCropName}, whereas your selected crop is ${crop.name}. Confirm pest identification with your local KVK before taking pest-specific action.`,
      selectedCropName: resolvedCropName,
      selectedPestName: pest.name,
      expectedCropForPest: pest.affectedCropName,
    };
  } else if (pest && !crop) {
    consistency = {
      isConsistent: false,
      status: 'CROP_PEST_MISMATCH',
      explanation: `Warning: "${pest.name}" is documented on ${pest.affectedCropName}, whereas custom crop "${resolvedCropName}" was entered. Confirm host-crop suitability with your local KVK.`,
      selectedCropName: resolvedCropName,
      selectedPestName: pest.name,
      expectedCropForPest: pest.affectedCropName,
    };
  } else if (isExplicitUnidentified || !pest) {
    consistency = {
      isConsistent: true,
      status: pestNameInput ? 'CUSTOM_CROP_OR_PEST' : 'UNKNOWN_PEST',
      explanation: pestNameInput
        ? `Custom pest name "${pestNameInput}" entered alongside ${resolvedCropName}. Confirm exact species identification with your local KVK before selecting targeted controls.`
        : `No specific pest was identified (${resolvedCropName}). AgriShield cannot confirm an exact species from symptom text alone—expert local verification is advised.`,
      selectedCropName: resolvedCropName,
      selectedPestName: pestNameInput ?? null,
      expectedCropForPest: null,
    };
  } else {
    consistency = {
      isConsistent: true,
      status: 'MATCHED',
      explanation: `${pest.name} (${pest.scientificName}) matches documented pests affecting ${resolvedCropName}. Field verification of physical signs is still required.`,
      selectedCropName: resolvedCropName,
      selectedPestName: pest.name,
      expectedCropForPest: pest.affectedCropName,
    };
  }

  const symptomCheck = assessSymptomSufficiency(symptoms);
  const keywordHits = pest ? countMatchingSymptomKeywords(symptoms, pest) : 0;

  const assessment: CropPestAssessmentSection = {
    cropName: resolvedCropName,
    cropScientificName: crop?.scientificName ?? null,
    growthStage,
    growthStageLabel: GROWTH_STAGE_LABELS[growthStage],
    pestName: pest?.name ?? pestNameInput ?? null,
    pestScientificName: pest?.scientificName ?? null,
    severity,
    symptomsProvided: symptoms,
    consistency,
    diagnosisDisclaimer:
      'Important: Farmer-entered symptoms help structure field inspection and do NOT represent a confirmed laboratory or entomologist diagnosis. Always verify physical insects, larvae, or disease lesions in the field before applying any treatment.',
  };

  const pestManagement: RecommendationItem[] = [];

  // 1. Identification & Symptom Verification Card
  if (consistency.status === 'CROP_PEST_MISMATCH' && pest) {
    pestManagement.push({
      id: 'pest-mismatch-verification',
      category: 'pest',
      title: `Verify Pest vs. Host Crop Mismatch (${pest.name} on ${resolvedCropName})`,
      description: consistency.explanation,
      reason:
        'Applying controls meant for a different pest or crop wastes resources and risks off-target crop or predator harm.',
      actions: [
        'Inspect affected plants closely or photograph the insect and damaged tissue for your local Krishi Vigyan Kendra (KVK) or plant clinic.',
        'Double-check whether a different pest affecting your crop is responsible for the observed symptoms.',
        GROWTH_STAGE_GUIDANCE[growthStage],
      ],
      evidenceStatus: 'NEEDS_LOCAL_VERIFICATION',
      sourceReferences: [AGRI_SOURCES.ICAR_IPM],
      limitations: [
        'Pest-specific control prescriptions for a mismatched pest-crop pair are intentionally withheld until verified.',
      ],
    });
  } else if (pest) {
    const symptomConfidenceMsg =
      keywordHits > 0
        ? `Your symptom description overlaps with ${keywordHits} reference indicator(s) for ${pest.name}.`
        : 'Confirm the physical diagnostic signs listed below directly on plants in your field.';

    pestManagement.push({
      id: `pest-verify-${pest.id}`,
      category: 'pest',
      title: `Field Verification Checklist: ${pest.name} (${pest.scientificName})`,
      description: `${symptomConfidenceMsg} ${symptomCheck.note}`,
      reason: `${GROWTH_STAGE_GUIDANCE[growthStage]} ${severityNote(severity)}`,
      actions: [
        ...pest.symptoms.map((s) => `Verify sign: ${s}`),
        `Monitoring method: ${pest.monitoringPractices}`,
      ],
      evidenceStatus: 'VERIFIED_SOURCE',
      sourceReferences: [AGRI_SOURCES.ICAR_IPM, AGRI_SOURCES.NHB_BGAP],
      limitations: [
        'Matching symptoms do not constitute confirmed lab diagnosis; secondary fungal or nutrient stresses can look similar.',
      ],
    });

    // 2. Cultural, Mechanical & Biological Controls from verified pest profile
    const culturalMechanicalActions = [...pest.preventionPractices];
    if (
      soilSignals.highNitrogenKgHa &&
      (pest.id === 'rice-brown-planthopper' || pest.id === 'cotton-aphids')
    ) {
      culturalMechanicalActions.unshift(
        'Soil test shows above-baseline Nitrogen (> 560 kg/ha): avoid extra Nitrogen fertilizer, as overly lush foliage favors rapid buildup of sap-sucking planthoppers and aphids.'
      );
    }

    pestManagement.push({
      id: `pest-ipm-actions-${pest.id}`,
      category: 'pest',
      title: `Cultural, Mechanical & Biological IPM Actions (${pest.name})`,
      description: pest.ipmAwareness,
      reason:
        'ICAR Integrated Pest Management prioritizes preventive cultural habits, physical traps/exclusion, and conservation of natural field enemies before chemical intervention.',
      actions: culturalMechanicalActions,
      evidenceStatus: 'VERIFIED_SOURCE',
      sourceReferences: [AGRI_SOURCES.ICAR_IPM, AGRI_SOURCES.NHB_BGAP],
      limitations: [
        'Field results depend on timely early-stage scouting and local weather; coordinate timing with your KVK if infestation spreads rapidly.',
      ],
    });
  } else {
    // Unknown or custom pest -> request expert verification rather than inventing identification
    pestManagement.push({
      id: 'pest-expert-verification-needed',
      category: 'pest',
      title: pestNameInput
        ? `Local Verification Recommended for "${pestNameInput}"`
        : 'Unidentified Pest — Expert Field Verification Required',
      description: `${consistency.explanation} ${symptomCheck.note}`,
      reason: `${GROWTH_STAGE_GUIDANCE[growthStage]} ${severityNote(severity)}`,
      actions: [
        'Collect a clear close-up photograph or fresh plant specimen and consult your nearest Krishi Vigyan Kendra (KVK) or State Agriculture Extension Officer.',
        'Walk the field in a W-pattern across 10–20 plants to check leaf undersides, inner shoots/whorls, stems, and roots for living insects or fungal spores.',
        'Until the pest is identified, avoid broad-spectrum chemical sprays and remove any severely damaged or rotting plant parts manually.',
      ],
      evidenceStatus: 'NEEDS_LOCAL_VERIFICATION',
      sourceReferences: [AGRI_SOURCES.ICAR_IPM, AGRI_SOURCES.NHB_BGAP],
      limitations: [
        'AgriShield does not guess pest species or prescribe chemical treatments from unconfirmed symptom descriptions.',
      ],
    });
  }

  // 3. Preventive Measures for Growth Stage & Post-Harvest Hygiene
  pestManagement.push({
    id: 'pest-preventive-hygiene',
    category: 'pest',
    title: `Preventive Scouting & Field Hygiene (${GROWTH_STAGE_LABELS[growthStage]})`,
    description:
      'Consistent field sanitation, balanced nutrition, and early-morning scouting protect crop vigor and prevent pest carryover across seasons.',
    reason: GROWTH_STAGE_GUIDANCE[growthStage],
    actions: [
      'Keep field bunds clear of alternate host weeds while preserving non-crop flowering habitat strips where advised for beneficial insects.',
      'Inspect irrigation drainage and avoid prolonged waterlogging or drought stress that weakens crop resistance.',
      'Document observed pest counts weekly so an agricultural officer can evaluate trends over time.',
    ],
    evidenceStatus: 'GENERAL_GUIDANCE',
    sourceReferences: [AGRI_SOURCES.ICAR_IPM, AGRI_SOURCES.NHB_BGAP],
    limitations: [
      'Preventive measures lower buildup risk; severe outbreaks still require rapid KVK field assessment.',
    ],
  });

  return {
    assessment,
    pestManagement,
  };
};
