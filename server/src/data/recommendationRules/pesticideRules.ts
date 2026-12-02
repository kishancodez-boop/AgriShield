import { AGRI_SOURCES } from './sources';
import { RecommendationItem } from '../../types/recommendation';

export const MANDATORY_NO_VERIFIED_LABEL_MESSAGE =
  'No verified pesticide label recommendation is available in this advisory. Consult your local KVK or agricultural department before selecting a pesticide.';

/**
 * Checks whether a verified CIB&RC crop-pest-product label entry exists in AgriShield's curated store.
 * Returns null unless an exact, officially verified registered label entry is present.
 * Currently intentionally empty so no unverified product/dosage/PHI/REI is ever fabricated.
 */
export const lookupVerifiedCibrcProductLabel = (
  _cropId: string | null,
  _pestId: string | null
): null => {
  return null;
};

export const buildIpmFirstPesticideRules = (): RecommendationItem[] => {
  return [
    {
      id: 'pesticide-ipm-threshold-first',
      category: 'pesticide',
      title: 'Step 1 — IPM Monitoring & Economic Threshold Check Before Spraying',
      description:
        'Follow ICAR Integrated Pest Management (IPM) principles: verify pest identity, sample pest counts, and prioritize cultural, mechanical, and biological actions before considering any synthetic pesticide.',
      reason:
        'Routine or calendar spraying increases costs, kills natural pest predators (spiders, ladybird beetles, parasitic wasps), and accelerates pest resistance.',
      actions: [
        'Scout multiple spots in the field to verify whether pest numbers justify intervention rather than spraying based on minor isolated leaf damage.',
        'Apply non-chemical cultural, mechanical, and biological measures listed in the Pest Management and Organic sections first.',
        'Never select or spray a pesticide solely because a soil test showed low or high nutrient levels (soil nutrient values do not indicate pest thresholds).',
      ],
      evidenceStatus: 'VERIFIED_SOURCE',
      sourceReferences: [AGRI_SOURCES.ICAR_IPM, AGRI_SOURCES.NHB_BGAP],
      limitations: [
        'AgriShield does not set automated numeric Economic Threshold Levels (ETL) for your district; confirm local ETLs with your State Agricultural University (SAU) or KVK.',
      ],
    },
    {
      id: 'pesticide-label-verification-required',
      category: 'pesticide',
      title: 'Step 2 — CIB&RC Registration & Official Crop–Pest Label Status',
      description: MANDATORY_NO_VERIFIED_LABEL_MESSAGE,
      reason:
        'Under the Insecticides Act, 1968 and Bharat GAP standards, chemical Plant Protection Products may only be used when CIB&RC-registered for the exact crop and target pest with verified label dosage, waiting period (PHI), and safety instructions.',
      actions: [
        'Visit your nearest Krishi Vigyan Kendra (KVK), State Agriculture Department officer, or licensed dealer registered on IPMS for crop- and state-approved options.',
        'Read the entire container label and leaflet carefully to verify target crop, target pest, toxicity colour triangle, dosage, and Pre-Harvest Interval (PHI).',
        'Never use banned, expired, unlabeled, or unsealed chemical containers.',
      ],
      evidenceStatus: 'NEEDS_LOCAL_VERIFICATION',
      sourceReferences: [
        AGRI_SOURCES.PIB_PESTICIDE_LABEL,
        AGRI_SOURCES.IPMS_PORTAL,
        AGRI_SOURCES.NHB_BGAP,
      ],
      limitations: [
        'Chemical names, dilution rates, doses, application intervals, PHI, and REI are intentionally omitted because no live CIB&RC label record for this combination is verified in AgriShield.',
      ],
    },
    {
      id: 'pesticide-safety-precautions',
      category: 'pesticide',
      title: 'Step 3 — Mandatory Safety & Environmental Precautions (If Authorized Locally)',
      description:
        'If a KVK or agricultural officer authorizes a CIB&RC-registered product after inspecting your crop, follow all AgriShield Pesticide Safety modules before, during, and after application.',
      reason:
        'Correct PPE, calm weather conditions, pollinator protection, and safe storage prevent farmer poisoning, spray drift, and water contamination.',
      actions: [
        'Wear recommended PPE (gloves, protective clothing, mask/respirator, goggles, boots) as directed on the label.',
        'Avoid spraying during strong winds, before expected rain, or during peak bee foraging if the crop is flowering.',
        'Follow post-spray washing, locked dry storage away from food/children, and triple-rinsing/approved container disposal rules.',
      ],
      evidenceStatus: 'VERIFIED_SOURCE',
      sourceReferences: [AGRI_SOURCES.PIB_PESTICIDE_LABEL, AGRI_SOURCES.NHB_BGAP],
      limitations: [
        'These general handling precautions support—but never replace—the legal instructions printed on a registered pesticide leaflet.',
      ],
    },
  ];
};
