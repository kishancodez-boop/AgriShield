import {
  collectUniqueSources,
  findCropEntry,
  findPestEntry,
} from './recommendationRules';
import { SoilTestRecordLike } from '../../data/recommendationRules/soilRules';
import { analyzeSoilTest } from './soilAnalysis';
import { analyzePestAndCropContext } from './pestAnalysis';
import { generateOrganicRecommendations } from './organicRecommendations';
import { generatePesticideGuidance } from './pesticideGuidance';
import {
  GrowthStageValue,
  SeverityValue,
  StructuredAdvisoryPayload,
} from '../../types/recommendation';

export interface RecommendationEngineInput {
  cropId?: string;
  cropName?: string;
  growthStage: GrowthStageValue;
  pestId?: string;
  pestName?: string;
  symptoms: string;
  severity?: SeverityValue | null;
  soilTest: SoilTestRecordLike | null;
}

export const runRecommendationEngine = (
  input: RecommendationEngineInput
): StructuredAdvisoryPayload => {
  const cropEntry = findCropEntry(input.cropId, input.cropName);
  const resolvedCropName = cropEntry?.name ?? input.cropName ?? input.cropId ?? 'Unspecified Crop';

  const pestEntry = findPestEntry(input.pestId, input.pestName);

  // 1. Soil Analysis
  const soilSignals = analyzeSoilTest(input.soilTest, cropEntry);

  // 2. Pest & Crop Context Assessment
  const pestResult = analyzePestAndCropContext({
    crop: cropEntry,
    cropNameInput: resolvedCropName,
    growthStage: input.growthStage,
    pest: pestEntry,
    pestIdInput: input.pestId,
    pestNameInput: input.pestName,
    symptoms: input.symptoms,
    severity: input.severity ?? null,
    soilSignals,
  });

  // 3. Organic Farming Recommendations (Soil Fertility vs Non-Chemical Pest Control separated)
  const organicResult = generateOrganicRecommendations({
    crop: cropEntry,
    cropName: resolvedCropName,
    pest: pestEntry,
    severity: input.severity ?? null,
    soilSignals,
  });

  // 4. Pesticide Guidance (IPM-First + Mandatory CIB&RC Label Check)
  const pesticideResult = generatePesticideGuidance({
    cropId: cropEntry?.id ?? null,
    pestId: pestEntry?.id ?? null,
    hasConsistencyMismatch: !pestResult.assessment.consistency.isConsistent,
  });

  // Collect deduplicated credible agricultural sources cited across all cards
  const allItems = [
    ...soilSignals.section.recommendations,
    ...organicResult.soilFertilityPractices,
    ...organicResult.nonChemicalPestPractices,
    ...pestResult.pestManagement,
    ...pesticideResult.recommendations,
  ];
  const sources = collectUniqueSources(allItems);

  return {
    advisoryType: 'IPM_SOIL_CROP_ADVISORY',
    generatedAt: new Date().toISOString(),
    soilAnalysis: soilSignals.section,
    cropPestAssessment: pestResult.assessment,
    organicRecommendations: organicResult,
    pestManagement: pestResult.pestManagement,
    pesticideGuidance: pesticideResult,
    sources,
  };
};
