import {
  buildIpmFirstPesticideRules,
  lookupVerifiedCibrcProductLabel,
  MANDATORY_NO_VERIFIED_LABEL_MESSAGE,
} from '../../data/recommendationRules/pesticideRules';
import { RecommendationItem } from '../../types/recommendation';

export const generatePesticideGuidance = (params: {
  cropId: string | null;
  pestId: string | null;
  hasConsistencyMismatch: boolean;
}): {
  ipmFirstStatement: string;
  verifiedLabelAvailable: boolean;
  mandatoryFallbackMessage: string;
  recommendations: RecommendationItem[];
} => {
  const { cropId, pestId, hasConsistencyMismatch } = params;

  // Check verified CIBRC crop-pest-product label store (returns null unless verified official label exists)
  const verifiedLabel = hasConsistencyMismatch
    ? null
    : lookupVerifiedCibrcProductLabel(cropId, pestId);

  const recommendations = buildIpmFirstPesticideRules();

  return {
    ipmFirstStatement:
      'IPM-First Policy: Preventive monitoring, cultural sanitation, mechanical traps, and biological controls are prioritized ahead of any chemical pesticide. Soil test nutrient values alone are never used to select or apply a pesticide.',
    verifiedLabelAvailable: Boolean(verifiedLabel),
    mandatoryFallbackMessage: MANDATORY_NO_VERIFIED_LABEL_MESSAGE,
    recommendations,
  };
};
