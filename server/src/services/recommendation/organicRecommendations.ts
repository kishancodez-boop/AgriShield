import { CropCatalogEntry, PestCatalogEntry } from '../../data/recommendationRules/cropsAndPestsCatalog';
import {
  ORGANIC_RULE_TEMPLATES,
  OrganicRuleTemplate,
} from '../../data/recommendationRules/organicRules';
import { AGRI_SOURCES } from '../../data/recommendationRules/sources';
import { RecommendationItem, SeverityValue } from '../../types/recommendation';
import { AnalyzedSoilSignals } from './soilAnalysis';

const toRecommendationItem = (
  template: OrganicRuleTemplate,
  reason: string,
  cropRelevanceNote: string
): RecommendationItem => ({
  id: template.id,
  category: 'organic',
  title: template.title,
  description: `${template.description} Expected benefit: ${template.expectedBenefit}`,
  reason,
  actions: [...template.implementationSteps, cropRelevanceNote],
  evidenceStatus: template.evidenceStatus,
  sourceReferences: [...template.sources],
  limitations: [...template.limitations],
  metadata: {
    subgroup: template.subgroup,
  },
});

export const generateOrganicRecommendations = (params: {
  crop: CropCatalogEntry | null;
  cropName: string;
  pest: PestCatalogEntry | null;
  severity: SeverityValue | null;
  soilSignals: AnalyzedSoilSignals;
}): {
  soilFertilityPractices: RecommendationItem[];
  nonChemicalPestPractices: RecommendationItem[];
  distinctionNote: string;
} => {
  const { crop, cropName, pest, severity, soilSignals } = params;

  const soilFertilityPractices: RecommendationItem[] = [];
  const nonChemicalPestPractices: RecommendationItem[] = [];

  // 1. Composting / SOM — prioritized especially when OC is low or no soil test is present
  const compostingReason = soilSignals.lowOrganicCarbon
    ? 'Soil test shows Low Organic Carbon (< 0.50%); well-decomposed compost helps rebuild topsoil organic matter and microbial health.'
    : 'Routine addition of well-decomposed compost maintains soil organic matter and supports balanced crop vigor.';
  soilFertilityPractices.push(
    toRecommendationItem(
      ORGANIC_RULE_TEMPLATES.composting,
      compostingReason,
      `Crop relevance (${cropName}): Incorporate well-cured compost before planting or around root zones to support steady nutrient availability.`
    )
  );

  // 2. Vermicomposting — added when OC is low, soil salinity watch exists, or horticultural crop (Tomato/Potato)
  if (
    soilSignals.lowOrganicCarbon ||
    soilSignals.salinityWatch ||
    crop?.category === 'Vegetables'
  ) {
    const vermiReason = soilSignals.lowOrganicCarbon
      ? 'Selected to supplement low Organic Carbon with biologically active worm castings.'
      : `Selected for ${cropName} to support healthy root establishment and biological soil fertility.`;
    soilFertilityPractices.push(
      toRecommendationItem(
        ORGANIC_RULE_TEMPLATES.vermicomposting,
        vermiReason,
        `Crop relevance (${cropName}): Useful in nursery beds, vegetable ridges, or root-zone topdressing.`
      )
    );
  }

  // 3. Green Manure — prioritized when OC is low, nitrogen is low, or non-legume field crop
  if (
    soilSignals.lowOrganicCarbon ||
    soilSignals.lowNitrogenKgHa ||
    !crop?.isLegume
  ) {
    const gmReason = soilSignals.lowNitrogenKgHa
      ? 'Soil test Nitrogen is below the general 280 kg/ha Soil Health Card baseline; leguminous green manure adds biomass and biological nitrogen.'
      : soilSignals.lowOrganicCarbon
        ? 'Low Soil Organic Carbon detected; green manure cover crops add fresh decomposable biomass before main sowing.'
        : `Including a leguminous green manure cycle supports organic matter and nitrogen replenishment before ${cropName}.`;
    soilFertilityPractices.push(
      toRecommendationItem(
        ORGANIC_RULE_TEMPLATES.greenManure,
        gmReason,
        `Crop relevance (${cropName}): Schedule green manure incorporation ahead of sowing rather than during standing crop infestation.`
      )
    );
  }

  // 4. Biofertilizers — strictly as nutrient helper
  const bioReason = crop?.isLegume
    ? `${cropName} is a nitrogen-fixing legume where crop-specific Rhizobium seed inoculation helps root nodulation.`
    : soilSignals.lowNitrogenKgHa
      ? 'Low baseline soil Nitrogen detected; certified microbial biofertilizers can complement organic matter as nutrient support.'
      : `Microbial biofertilizers support root nutrient mobilization for ${cropName} alongside organic compost.`;
  soilFertilityPractices.push(
    toRecommendationItem(
      ORGANIC_RULE_TEMPLATES.biofertilizers,
      bioReason,
      `Crop relevance (${cropName}): Confirm the exact strain (e.g., Rhizobium for legumes, or Azotobacter/Azospirillum/PSB for cereals and vegetables) with your local KVK.`
    )
  );

  // 5. Crop Rotation — supports both long-term soil balance and breaking pest host cycles
  soilFertilityPractices.push(
    toRecommendationItem(
      ORGANIC_RULE_TEMPLATES.cropRotation,
      pest
        ? `Continuous cultivation of ${cropName} allows pests like ${pest.name} to persist across seasons; alternating plant families breaks host continuity.`
        : `Seasonal crop rotation helps balance nutrient removal and reduces carryover of crop-specific pests in ${cropName}.`,
      `Crop relevance (${cropName}): Follow cereals or vegetables with an unrelated legume or oilseed crop in the next planting season.`
    )
  );

  // --- NON-CHEMICAL PEST PRACTICES (strictly separated from compost/fertility inputs) ---

  // 6. Biological Pest Management (always part of IPM-first organic pest practices)
  const bioPestReason = pest
    ? `Natural predators and KVK-verified biological options help check ${pest.name} populations without eliminating helpful insects.`
    : 'Protecting beneficial insects (spiders, ladybird beetles, lacewings, parasitic wasps) prevents minor pests from flaring into outbreaks.';
  nonChemicalPestPractices.push({
    ...toRecommendationItem(
      ORGANIC_RULE_TEMPLATES.biologicalPestManagement,
      bioPestReason,
      `Crop relevance (${cropName}): ${pest ? pest.ipmAwareness : 'Preserve flowering field borders and avoid unnecessary broad sprays so predators remain active.'}`
    ),
    sourceReferences: [AGRI_SOURCES.ICAR_IPM, AGRI_SOURCES.NHB_BGAP],
  });

  // 7. Mechanical and Cultural Pest Management
  const mechReason =
    severity === 'severe'
      ? 'With severe field symptoms reported, immediate mechanical removal of infested parts and trap monitoring help limit further spread while awaiting KVK review.'
      : 'Cultural and mechanical actions intercept incoming moths/sap-feeders early and remove sheltered eggs or larvae safely.';
  nonChemicalPestPractices.push(
    toRecommendationItem(
      ORGANIC_RULE_TEMPLATES.mechanicalCulturalPest,
      mechReason,
      `Crop relevance (${cropName}): Pair weekly scouting traps with manual removal of affected shoots, fruits, or leaflets.`
    )
  );

  // 8. Intercropping / Trap Cropping where documented (Tomato Fruit Borer marigold, Maize FAW legumes, Groundnut Leaf Miner pearl millet/sorghum)
  if (
    crop?.id === 'tomato' ||
    crop?.id === 'maize' ||
    crop?.id === 'groundnut' ||
    pest?.id === 'tomato-fruit-borer' ||
    pest?.id === 'maize-fall-armyworm' ||
    pest?.id === 'groundnut-leaf-miner'
  ) {
    nonChemicalPestPractices.push(
      toRecommendationItem(
        ORGANIC_RULE_TEMPLATES.intercropping,
        `Documented AgriShield IPM practice for ${cropName} uses border or companion strips to divert egg-laying moths and harbor beneficial predators.`,
        `Crop relevance (${cropName}): ${pest ? pest.preventionPractices[0] : 'Ask your local KVK for suitable border or legume companion spacing in your district.'}`
      )
    );
  }

  return {
    soilFertilityPractices,
    nonChemicalPestPractices,
    distinctionNote:
      'Soil Fertility vs. Pest Management Notice: Compost, vermicompost, green manure, and biofertilizers strengthen soil organic matter and crop nutrition—they are NOT pesticides and do not cure an active pest infestation. Active pest pressure must be addressed through monitoring, cultural/mechanical, biological, and locally verified IPM steps.',
  };
};
