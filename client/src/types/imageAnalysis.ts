import { SourceReference } from './advisory';

export type ImageCategory =
  | 'CROP_HEALTH'
  | 'PEST'
  | 'DISEASE'
  | 'NUTRIENT_DEFICIENCY'
  | 'CROP_STRESS'
  | 'PESTICIDE_PRODUCT'
  | 'OTHER'
  | 'UNKNOWN';

export type ConfidenceLevel =
  | 'HIGH'
  | 'MODERATE'
  | 'LOW'
  | 'UNABLE_TO_IDENTIFY';

export interface OrganicAlternativesSection {
  soilFertilitySupport: string[];
  nonChemicalPestControls: string[];
  distinctionNote: string;
}

export interface ImagePesticideGuidanceSection {
  verifiedLabelAvailable: boolean;
  mandatoryNotice: string;
  labelObservations: string[];
  ipmPriorityNote: string;
}

export interface ImageAnalysisResult {
  imageCategory: ImageCategory;
  identification: string;
  scientificName: string | null;
  cropName: string | null;
  possibleIssue: string;
  visibleSymptoms: string[];
  confidenceLevel: ConfidenceLevel;
  confidenceScore: number;
  explanation: string;
  recommendedActions: string[];
  organicAlternatives: OrganicAlternativesSection;
  pesticideGuidance: ImagePesticideGuidanceSection;
  safetyPrecautions: string[];
  additionalInformationNeeded: string[];
  expertConsultationRequired: boolean;
  limitations: string[];
  matchedCropId: string | null;
  matchedPestId: string | null;
  sources: SourceReference[];
}

export interface SavedImageAnalysisRecord {
  id: string;
  farmerId: string | null;
  imageCategory: ImageCategory;
  identification: string;
  confidenceLevel: ConfidenceLevel;
  analysisResult: ImageAnalysisResult;
  createdAt: string;
}
