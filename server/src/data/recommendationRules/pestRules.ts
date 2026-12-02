import { GrowthStageValue, SeverityValue } from '../../types/recommendation';
import { PestCatalogEntry } from './cropsAndPestsCatalog';

export const GROWTH_STAGE_LABELS: Record<GrowthStageValue, string> = {
  seedling: 'Seedling / Nursery Stage',
  vegetative: 'Vegetative Growth Stage',
  flowering: 'Flowering / Reproductive Stage',
  fruiting: 'Fruiting / Grain Filling Stage',
  maturity: 'Maturity / Pre-Harvest Stage',
};

export const GROWTH_STAGE_GUIDANCE: Record<GrowthStageValue, string> = {
  seedling:
    'Young seedlings are vulnerable to sap feeders, virus vectors, and whorl/shoot borers. Nursery protection (e.g., netting) and early scouting are critical.',
  vegetative:
    'Active canopy growth benefits from checking leaf undersides and inner shoots weekly while protecting natural predators.',
  flowering:
    'Protecting pollinators (bees) during flowering is essential; prioritize scouting traps and selective non-chemical options.',
  fruiting:
    'Fruit and grain development requires strict adherence to non-chemical sanitation and statutory Pre-Harvest Intervals (PHI) if any crop protection product is ever considered.',
  maturity:
    'Focus on field sanitation, prompt harvest completion, and post-harvest residue destruction rather than late chemical sprays.',
};

export const assessSymptomSufficiency = (symptoms: string): {
  isDetailed: boolean;
  note: string;
} => {
  const cleaned = symptoms.trim();
  const wordCount = cleaned.split(/\s+/).filter(Boolean).length;
  if (cleaned.length < 20 || wordCount < 4) {
    return {
      isDetailed: false,
      note: 'Entered symptom description is brief. Inspect affected plant parts closely (leaf undersides, stems, buds, fruits, roots) and verify with a local KVK or plant clinic.',
    };
  }
  return {
    isDetailed: true,
    note: 'Symptom description recorded for field checklist comparison. Physical specimen or field verification is still required before confirming causal organism.',
  };
};

export const countMatchingSymptomKeywords = (
  symptomsText: string,
  pest: PestCatalogEntry
): number => {
  const lower = symptomsText.toLowerCase();
  let matches = 0;
  for (const line of pest.symptoms) {
    const tokens = line
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter((t) => t.length >= 4);
    if (tokens.some((token) => lower.includes(token))) {
      matches += 1;
    }
  }
  return matches;
};

export const severityNote = (severity: SeverityValue | null): string => {
  if (severity === 'severe') {
    return 'Severe infestation reported: inspect whether crop damage has crossed local Economic Threshold Levels (ETL) with a qualified agricultural officer or KVK immediately.';
  }
  if (severity === 'moderate') {
    return 'Moderate spread reported: intensify weekly field scouting in a W-pattern and apply cultural/mechanical sanitation measures promptly.';
  }
  if (severity === 'low') {
    return 'Early/low signs reported: prioritize preventive monitoring, habitat conservation, and non-chemical removal before populations expand.';
  }
  return 'Infestation severity was not specified; walk the plot in multiple spots to estimate affected plant percentage.';
};
