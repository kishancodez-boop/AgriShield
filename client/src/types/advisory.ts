export type EvidenceStatus =
  | 'VERIFIED_SOURCE'
  | 'GENERAL_GUIDANCE'
  | 'NEEDS_LOCAL_VERIFICATION';

export type RecommendationCategory = 'soil' | 'organic' | 'pest' | 'pesticide';

export type GrowthStageValue =
  | 'seedling'
  | 'vegetative'
  | 'flowering'
  | 'fruiting'
  | 'maturity';

export type SeverityValue = 'low' | 'moderate' | 'severe';

export interface SourceReference {
  id: string;
  title: string;
  organization: string;
  url: string;
  note: string;
}

export interface RecommendationItem {
  id: string;
  category: RecommendationCategory;
  title: string;
  description: string;
  reason: string;
  actions: string[];
  evidenceStatus: EvidenceStatus;
  sourceReferences: SourceReference[];
  limitations: string[];
  metadata?: Record<string, string | number | boolean | null>;
}

export interface CropPestConsistencyResult {
  isConsistent: boolean;
  status: 'MATCHED' | 'CUSTOM_CROP_OR_PEST' | 'UNKNOWN_PEST' | 'CROP_PEST_MISMATCH';
  explanation: string;
  selectedCropName: string;
  selectedPestName: string | null;
  expectedCropForPest: string | null;
}

export interface SoilAnalysisSection {
  hasSoilTest: boolean;
  soilTestId: string | null;
  measuredSummary: Array<{
    parameter: string;
    value: number;
    unit: string;
    interpretation: string;
    evidenceStatus: EvidenceStatus;
  }>;
  recommendations: RecommendationItem[];
  overallNote: string;
}

export interface CropPestAssessmentSection {
  cropName: string;
  cropScientificName: string | null;
  growthStage: GrowthStageValue;
  growthStageLabel: string;
  pestName: string | null;
  pestScientificName: string | null;
  severity: SeverityValue | null;
  symptomsProvided: string;
  consistency: CropPestConsistencyResult;
  diagnosisDisclaimer: string;
}

export interface StructuredAdvisoryPayload {
  advisoryType: 'IPM_SOIL_CROP_ADVISORY';
  generatedAt: string;
  soilAnalysis: SoilAnalysisSection;
  cropPestAssessment: CropPestAssessmentSection;
  organicRecommendations: {
    soilFertilityPractices: RecommendationItem[];
    nonChemicalPestPractices: RecommendationItem[];
    distinctionNote: string;
  };
  pestManagement: RecommendationItem[];
  pesticideGuidance: {
    ipmFirstStatement: string;
    verifiedLabelAvailable: boolean;
    mandatoryFallbackMessage: string;
    recommendations: RecommendationItem[];
  };
  sources: SourceReference[];
}

export interface SavedAdvisoryRecord {
  id: string;
  farmerId: string | null;
  soilTestId: string | null;
  cropId: string | null;
  pestObservationId: string | null;
  recommendationType: string;
  recommendationData: StructuredAdvisoryPayload;
  sourceReferences: string | null;
  createdAt: string;
  crop?: {
    id: string;
    name: string;
    scientificName: string | null;
  } | null;
  pestObservation?: {
    id: string;
    pestName: string;
    symptoms: string | null;
    severity: string | null;
  } | null;
}

export interface GenerateAdvisoryRequest {
  cropId?: string;
  cropName?: string;
  growthStage: Exclude<GrowthStageValue, ''>;
  pestId?: string;
  pestName?: string;
  symptoms: string;
  severity?: SeverityValue | null;
  soilTestId?: string | null;
}
