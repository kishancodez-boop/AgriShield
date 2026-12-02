import {
  RecommendationItem,
  StructuredAdvisoryPayload,
} from '../../types/advisory';

export type ModuleStatusTone = 'green' | 'amber' | 'red';

export type AdvisoryModuleKey =
  | 'soil-health'
  | 'crop-pest-context'
  | 'organic-farming'
  | 'pest-management'
  | 'pesticide-guidance'
  | 'safety-environment';

export interface ModuleCollapsedSummary {
  id: AdvisoryModuleKey;
  number: string;
  title: string;
  statusLabel: string;
  statusTone: ModuleStatusTone;
  headlineFinding: string;
  shortExplanation: string;
  highlights: Array<{ label: string; value: string }>;
  warningText: string | null;
}

const orNotAvailable = (value: string | null | undefined): string => {
  if (!value || value.trim() === '') return 'Not available';
  return value.trim();
};

export const mapSoilHealthSummary = (
  data: StructuredAdvisoryPayload
): ModuleCollapsedSummary => {
  const { soilAnalysis } = data;

  if (!soilAnalysis.hasSoilTest) {
    return {
      id: 'soil-health',
      number: '01',
      title: 'Soil Health Assessment',
      statusLabel: 'Needs local verification',
      statusTone: 'amber',
      headlineFinding: 'No soil test attached — Soil status Not available',
      shortExplanation:
        soilAnalysis.recommendations[0]?.description ||
        soilAnalysis.overallNote ||
        'Submit or attach a soil test report on /soil-test to evaluate pH, salinity, organic carbon, and nutrients.',
      highlights: [
        { label: 'Soil Test Record', value: 'Not available' },
        {
          label: 'Next Step',
          value: 'Needs local verification via Soil Health Card lab',
        },
      ],
      warningText:
        soilAnalysis.recommendations[0]?.limitations[0] ||
        'Site-specific soil and nutrient guidance requires laboratory test values.',
    };
  }

  const summaryMap = new Map(
    soilAnalysis.measuredSummary.map((item) => [item.parameter, item])
  );

  const phItem = summaryMap.get('Soil pH');
  const ecItem = summaryMap.get('Electrical Conductivity (EC)');
  const ocItem = summaryMap.get('Organic Carbon (OC)');
  const nItem = summaryMap.get('Available Nitrogen (N)');

  const hasLocalVerify =
    soilAnalysis.measuredSummary.some(
      (item) => item.evidenceStatus === 'NEEDS_LOCAL_VERIFICATION'
    ) ||
    soilAnalysis.recommendations.some(
      (rec) => rec.evidenceStatus === 'NEEDS_LOCAL_VERIFICATION'
    );

  const hasSoilIssue = soilAnalysis.recommendations.some(
    (rec) =>
      rec.id.includes('salinity') ||
      rec.id.includes('oc-low') ||
      rec.id.includes('-low') ||
      rec.id.includes('-high')
  );

  let statusLabel = 'Verified Soil Readings';
  let statusTone: ModuleStatusTone = 'green';
  if (hasLocalVerify) {
    statusLabel = 'Needs local verification';
    statusTone = 'amber';
  } else if (hasSoilIssue) {
    statusLabel = 'Attention Needed';
    statusTone = 'amber';
  }

  const topRec = soilAnalysis.recommendations[0];
  const headlineFinding = topRec
    ? topRec.title
    : `${soilAnalysis.measuredSummary.length} measured soil parameters evaluated`;

  const highlights: Array<{ label: string; value: string }> = [
    {
      label: 'Soil pH',
      value: phItem
        ? `${phItem.value} (${phItem.interpretation})`
        : 'Not available',
    },
    {
      label: 'EC (Salinity)',
      value: ecItem
        ? `${ecItem.value} ${ecItem.unit} — ${ecItem.interpretation}`
        : 'Not available',
    },
    {
      label: 'Organic Carbon',
      value: ocItem
        ? `${ocItem.value} ${ocItem.unit} — ${ocItem.interpretation}`
        : 'Not available',
    },
    {
      label: 'Nitrogen (N)',
      value: nItem
        ? `${nItem.value} ${nItem.unit}`
        : 'Not available',
    },
  ];

  const firstWarning =
    soilAnalysis.recommendations.find(
      (r) => r.evidenceStatus === 'NEEDS_LOCAL_VERIFICATION'
    )?.limitations[0] ||
    topRec?.limitations[0] ||
    null;

  return {
    id: 'soil-health',
    number: '01',
    title: 'Soil Health Assessment',
    statusLabel,
    statusTone,
    headlineFinding,
    shortExplanation: orNotAvailable(soilAnalysis.overallNote),
    highlights,
    warningText: firstWarning,
  };
};

export const mapCropPestContextSummary = (
  data: StructuredAdvisoryPayload
): ModuleCollapsedSummary => {
  const { cropPestAssessment } = data;
  const { consistency } = cropPestAssessment;

  let statusLabel = consistency.status as string;
  let statusTone: ModuleStatusTone = 'amber';

  if (consistency.status === 'MATCHED') {
    statusLabel = 'MATCH';
    statusTone = 'green';
  } else if (consistency.status === 'CROP_PEST_MISMATCH') {
    statusLabel = 'MISMATCH';
    statusTone = 'red';
  } else if (consistency.status === 'UNKNOWN_PEST') {
    statusLabel = 'UNKNOWN_PEST — Needs local verification';
    statusTone = 'amber';
  } else if (consistency.status === 'CUSTOM_CROP_OR_PEST') {
    statusLabel = 'CUSTOM INPUT — Needs local verification';
    statusTone = 'amber';
  }

  const cropLabel = orNotAvailable(cropPestAssessment.cropName);
  const pestLabel = cropPestAssessment.pestName
    ? cropPestAssessment.pestName
    : 'Not identified / symptom-only';

  const headlineFinding =
    consistency.status === 'CROP_PEST_MISMATCH'
      ? `MISMATCH: ${pestLabel} is associated with ${consistency.expectedCropForPest || 'another crop'}, not ${cropLabel}`
      : consistency.status === 'MATCHED'
        ? `MATCH: ${cropLabel} + ${pestLabel}`
        : `${cropLabel} — ${pestLabel}`;

  return {
    id: 'crop-pest-context',
    number: '02',
    title: 'Crop & Pest Context Assessment',
    statusLabel,
    statusTone,
    headlineFinding,
    shortExplanation: orNotAvailable(consistency.explanation),
    highlights: [
      { label: 'Selected Crop', value: cropLabel },
      { label: 'Growth Stage', value: orNotAvailable(cropPestAssessment.growthStageLabel) },
      { label: 'Selected Pest', value: pestLabel },
      {
        label: 'Severity',
        value: cropPestAssessment.severity
          ? cropPestAssessment.severity.toUpperCase()
          : 'Not available',
      },
    ],
    warningText:
      consistency.status === 'CROP_PEST_MISMATCH'
        ? `Confirm host crop or pest identity with your local KVK before acting on "${pestLabel}".`
        : cropPestAssessment.diagnosisDisclaimer,
  };
};

export const mapOrganicRecommendationsSummary = (
  data: StructuredAdvisoryPayload
): ModuleCollapsedSummary => {
  const { organicRecommendations } = data;
  const { soilFertilityPractices, nonChemicalPestPractices, distinctionNote } =
    organicRecommendations;

  const totalCount =
    soilFertilityPractices.length + nonChemicalPestPractices.length;

  const hasVerified = [...soilFertilityPractices, ...nonChemicalPestPractices].some(
    (item) => item.evidenceStatus === 'VERIFIED_SOURCE'
  );

  const fertilityNames = soilFertilityPractices
    .slice(0, 3)
    .map((p) => p.title.replace(/\s*\(.*?\)\s*/g, ''))
    .join(', ');

  const pestNames = nonChemicalPestPractices
    .slice(0, 2)
    .map((p) => p.title.replace(/\s*\(.*?\)\s*/g, ''))
    .join(', ');

  return {
    id: 'organic-farming',
    number: '03',
    title: 'Organic Farming Recommendations',
    statusLabel: hasVerified
      ? `${totalCount} Practices Supported`
      : 'General Guidance',
    statusTone: 'green',
    headlineFinding: `${soilFertilityPractices.length} Soil Fertility Inputs + ${nonChemicalPestPractices.length} Non-Chemical Pest Practices`,
    shortExplanation:
      'Builds long-term topsoil organic matter with clean organic amendments while managing pests separately using biological, mechanical, and habitat IPM practices.',
    highlights: [
      {
        label: 'Soil Fertility Inputs',
        value: fertilityNames || 'Not available',
      },
      {
        label: 'Non-Chemical Pest Controls',
        value: pestNames || 'Not available',
      },
    ],
    warningText: orNotAvailable(distinctionNote),
  };
};

export const mapPestManagementSummary = (
  data: StructuredAdvisoryPayload
): ModuleCollapsedSummary => {
  const { pestManagement } = data;

  const needsVerification = pestManagement.some(
    (item) => item.evidenceStatus === 'NEEDS_LOCAL_VERIFICATION'
  );
  const primaryCard = pestManagement[0];
  const ipmActionsCard =
    pestManagement.find((item) => item.id.startsWith('pest-ipm-actions')) ||
    primaryCard;

  const previewActions =
    ipmActionsCard && ipmActionsCard.actions.length > 0
      ? ipmActionsCard.actions.slice(0, 2).join(' • ')
      : 'Not available';

  return {
    id: 'pest-management',
    number: '04',
    title: 'Pest Management Recommendations',
    statusLabel: needsVerification
      ? 'Needs local verification'
      : 'IPM-First Controls Ready',
    statusTone: needsVerification ? 'amber' : 'green',
    headlineFinding: primaryCard
      ? primaryCard.title
      : 'No pest management actions available',
    shortExplanation: primaryCard
      ? primaryCard.description
      : 'Not available',
    highlights: [
      {
        label: 'Key Controls & Monitoring',
        value: previewActions,
      },
      {
        label: 'Included Cards',
        value: `${pestManagement.length} structured IPM recommendation(s)`,
      },
    ],
    warningText:
      primaryCard?.limitations[0] ||
      'Follow weekly field scouting before selecting any intervention.',
  };
};

export const splitPesticideAndSafetyItems = (
  recommendations: RecommendationItem[]
): {
  guidanceItems: RecommendationItem[];
  safetyItems: RecommendationItem[];
} => {
  const safetyItems = recommendations.filter(
    (item) =>
      item.id === 'pesticide-safety-precautions' ||
      item.title.toLowerCase().includes('safety') ||
      item.title.toLowerCase().includes('environmental')
  );
  const safetyIds = new Set(safetyItems.map((item) => item.id));
  const guidanceItems = recommendations.filter((item) => !safetyIds.has(item.id));

  return { guidanceItems, safetyItems };
};

export const mapPesticideGuidanceSummary = (
  data: StructuredAdvisoryPayload
): ModuleCollapsedSummary => {
  const { pesticideGuidance } = data;
  const isVerified = pesticideGuidance.verifiedLabelAvailable;

  return {
    id: 'pesticide-guidance',
    number: '05',
    title: 'Pesticide Usage Guidance',
    statusLabel: isVerified
      ? 'Verified Label Available'
      : 'No Verified Label — Needs local verification',
    statusTone: isVerified ? 'green' : 'red',
    headlineFinding: isVerified
      ? 'Verified CIB&RC Crop–Pest Label Guidance Available'
      : orNotAvailable(pesticideGuidance.mandatoryFallbackMessage),
    shortExplanation: orNotAvailable(pesticideGuidance.ipmFirstStatement),
    highlights: [
      {
        label: 'Verified Label Status',
        value: isVerified ? 'Available' : 'Not available',
      },
      {
        label: 'Required Verification',
        value: 'Consult local KVK / Agriculture Dept before selecting a product',
      },
    ],
    warningText: !isVerified
      ? 'AgriShield does not invent chemical product names, dosages, dilution rates, PHI, or REI.'
      : null,
  };
};

export const mapSafetyPrecautionsSummary = (
  data: StructuredAdvisoryPayload
): ModuleCollapsedSummary => {
  const { safetyItems } = splitPesticideAndSafetyItems(
    data.pesticideGuidance.recommendations
  );
  const primarySafety = safetyItems[0];

  if (!primarySafety) {
    return {
      id: 'safety-environment',
      number: '06',
      title: 'Safety & Environmental Precautions',
      statusLabel: 'Needs local verification',
      statusTone: 'amber',
      headlineFinding: 'Detailed safety precautions Not available in advisory payload',
      shortExplanation:
        'Follow all six AgriShield Pesticide Safety modules and product label warnings before handling any plant protection input.',
      highlights: [
        { label: 'PPE & Handling', value: 'Not available' },
        { label: 'Environmental Protection', value: 'Not available' },
      ],
      warningText: 'Always read the official product leaflet before purchase or mixing.',
    };
  }

  return {
    id: 'safety-environment',
    number: '06',
    title: 'Safety & Environmental Precautions',
    statusLabel:
      primarySafety.evidenceStatus === 'VERIFIED_SOURCE'
        ? 'Verified Safety Standard'
        : 'Needs local verification',
    statusTone:
      primarySafety.evidenceStatus === 'VERIFIED_SOURCE' ? 'green' : 'amber',
    headlineFinding: primarySafety.title,
    shortExplanation: orNotAvailable(primarySafety.description),
    highlights: [
      {
        label: 'PPE Precaution',
        value: orNotAvailable(primarySafety.actions[0]),
      },
      {
        label: 'Weather, Bees & Environment',
        value: orNotAvailable(primarySafety.actions[1]),
      },
      {
        label: 'Storage & Disposal',
        value: orNotAvailable(primarySafety.actions[2]),
      },
    ],
    warningText: primarySafety.limitations[0] || null,
  };
};
