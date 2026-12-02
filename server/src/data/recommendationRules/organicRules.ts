import { AGRI_SOURCES } from './sources';
import { EvidenceStatus, SourceReference } from '../../types/recommendation';

export interface OrganicRuleTemplate {
  id: string;
  subgroup: 'soil_fertility' | 'non_chemical_pest';
  title: string;
  description: string;
  expectedBenefit: string;
  implementationSteps: string[];
  limitations: string[];
  evidenceStatus: EvidenceStatus;
  sources: SourceReference[];
}

export const ORGANIC_RULE_TEMPLATES: Record<string, OrganicRuleTemplate> = {
  composting: {
    id: 'organic-composting',
    subgroup: 'soil_fertility',
    title: 'On-Farm Composting (Soil Fertility Input)',
    description:
      'Aerobic decomposition of clean crop residues, dry leaves, and farmyard manure into stable humus applied before sowing or planting.',
    expectedBenefit:
      'Gradually improves soil structure, aeration, moisture retention, and slow-release organic nutrient cycling.',
    implementationSteps: [
      'Layer carbon-rich dry crop residues with nitrogen-rich green biomass and livestock manure in a shaded pit or heap.',
      'Maintain balanced moisture and turn periodically for aeration until dark, earthy, crumbly humus forms.',
      'Apply well-decomposed compost during field preparation rather than raw, unfermented waste.',
    ],
    limitations: [
      'Compost is a soil fertility amendment, NOT a pesticide; it does not treat active insect or fungal outbreaks.',
      'Following Bharat GAP hygiene guidelines, never use compost made from untreated sewage sludge or unsorted urban waste.',
    ],
    evidenceStatus: 'VERIFIED_SOURCE',
    sources: [AGRI_SOURCES.NHB_BGAP, AGRI_SOURCES.ICAR_SOIL],
  },
  vermicomposting: {
    id: 'organic-vermicomposting',
    subgroup: 'soil_fertility',
    title: 'Vermicomposting (Biologically Active Humus)',
    description:
      'Converting pre-decomposed organic farm residues and cattle dung into fine earthworm castings under shaded, moist beds.',
    expectedBenefit:
      'Supports root-zone microbial diversity, soil tilth, and steady organic matter replenishment.',
    implementationSteps: [
      'Prepare a shaded, well-drained vermicompost bed protected from direct sun, heavy rain, and ants.',
      'Feed partially decomposed organic waste and cow dung before introducing composting earthworms.',
      'Harvest screened castings when granular and apply around crop basins or soil ridges.',
    ],
    limitations: [
      'Vermicompost improves soil biology and nutrition, not direct pest knockdown.',
      'Excess heat or waterlogging inside the bed can harm composting earthworms.',
    ],
    evidenceStatus: 'GENERAL_GUIDANCE',
    sources: [AGRI_SOURCES.ICAR_SOIL, AGRI_SOURCES.NHB_BGAP],
  },
  greenManure: {
    id: 'organic-green-manure',
    subgroup: 'soil_fertility',
    title: 'Green Manuring with Leguminous Cover Crops',
    description:
      'Growing fast-developing cover crops (such as dhaincha, sunn hemp, or cowpea) and incorporating them into moist soil before flowering.',
    expectedBenefit:
      'Contributes fresh biomass organic carbon and biological nitrogen fixation to succeeding crops.',
    implementationSteps: [
      'Raise a short-duration legume green manure crop during fallow windows where moisture permits.',
      'Incorporate biomass into the topsoil at the pre-flowering stage so stems decompose cleanly before main crop sowing.',
      'Allow sufficient decomposition interval with soil moisture before transplanting seedlings.',
    ],
    limitations: [
      'Green manure supports soil fertility rather than direct pest control.',
      'Requires an off-season window and adequate soil moisture for decomposition.',
    ],
    evidenceStatus: 'GENERAL_GUIDANCE',
    sources: [AGRI_SOURCES.ICAR_SOIL, AGRI_SOURCES.PIB_SHC],
  },
  cropRotation: {
    id: 'organic-crop-rotation',
    subgroup: 'soil_fertility',
    title: 'Seasonal Crop Rotation Across Plant Families',
    description:
      'Alternating crops from different botanical families across successive seasons (such as cereals followed by pulses or oilseeds).',
    expectedBenefit:
      'Helps balance soil nutrient demand across rooting depths and interrupts host continuity for soil-borne and crop-specific pests.',
    implementationSteps: [
      'Avoid planting the same crop or closely related crops consecutively in the same field plot.',
      'Include a nitrogen-fixing legume crop (such as groundnut or pulses) in rotation after heavy nutrient-feeding cereals or vegetables.',
      'Maintain simple seasonal crop logs per plot for multi-season planning.',
    ],
    limitations: [
      'Crop rotation reduces multi-season carryover risk but does not stop airborne pests migrating from neighboring fields.',
    ],
    evidenceStatus: 'VERIFIED_SOURCE',
    sources: [AGRI_SOURCES.ICAR_IPM, AGRI_SOURCES.NHB_BGAP],
  },
  intercropping: {
    id: 'organic-intercropping',
    subgroup: 'non_chemical_pest',
    title: 'Intercropping & Trap / Border Cropping (IPM Habitat Design)',
    description:
      'Cultivating compatible companion or border crops alongside the main crop to physically disrupt pest movement and shelter beneficial insects.',
    expectedBenefit:
      'Supports natural predator biodiversity and diverts egg-laying moths away from the primary harvest.',
    implementationSteps: [
      'For crops like tomato, plant flowering border strips (such as marigold) to attract egg-laying fruit borers for targeted removal.',
      'For maize or groundnut, evaluate legume or tall-cereal border/intercrop rows recommended by your local KVK.',
      'Monitor both companion rows and main crop rows during weekly scouting.',
    ],
    limitations: [
      'Companion spacing and crop combinations vary by local climate and rainfall; confirm compatibility with your local KVK.',
    ],
    evidenceStatus: 'VERIFIED_SOURCE',
    sources: [AGRI_SOURCES.ICAR_IPM, AGRI_SOURCES.NHB_BGAP],
  },
  biofertilizers: {
    id: 'organic-biofertilizers',
    subgroup: 'soil_fertility',
    title: 'Targeted Biofertilizers (Microbial Nutrient Support)',
    description:
      'Using quality-assured living microbial inoculants (such as Rhizobium for legumes, or Azotobacter / Azospirillum / PSB where locally advised) for seed or soil treatment.',
    expectedBenefit:
      'Assists plant uptake of biological nitrogen or bound soil phosphorus alongside organic matter.',
    implementationSteps: [
      'Select crop-appropriate biofertilizer strains from a reliable agricultural institute or certified supplier within expiry date.',
      'Treat seeds in shade just prior to sowing or apply mixed with well-cured compost.',
      'Store packets away from heat and do not mix live microbial inoculants directly with chemical fungicides or bactericides.',
    ],
    limitations: [
      'Biofertilizers are living microbial nutrient helpers, NOT pest-control sprays.',
      'High temperatures, dry soil, or chemical seed dressings can reduce microbial viability.',
    ],
    evidenceStatus: 'GENERAL_GUIDANCE',
    sources: [AGRI_SOURCES.ICAR_SOIL, AGRI_SOURCES.NHB_BGAP],
  },
  biologicalPestManagement: {
    id: 'organic-biological-pest',
    subgroup: 'non_chemical_pest',
    title: 'Biological Pest Management & Beneficial Insect Conservation',
    description:
      'Conserving naturally occurring predators (spiders, ladybird beetles, lacewings, mirid bugs, insect-eating birds) and prioritizing registered biological controls before chemical intervention.',
    expectedBenefit:
      'Helps keep early pest colonies below damaging levels while preserving pollinators and reducing chemical dependency.',
    implementationSteps: [
      'Avoid prophylactic early-season broad-spectrum sprays that eliminate spiders, ladybirds, and parasitic wasps.',
      'Provide simple field bird perches where caterpillars are monitored.',
      'Consult your local KVK regarding quality-tested biological or botanical IPM preparations (such as microbial biopesticides or neem-based formulations) suited to your crop.',
    ],
    limitations: [
      'Biological and botanical controls act best at early pest stages and require field monitoring; they are not an instant cure for severe outbreaks.',
    ],
    evidenceStatus: 'VERIFIED_SOURCE',
    sources: [AGRI_SOURCES.ICAR_IPM, AGRI_SOURCES.NHB_BGAP],
  },
  mechanicalCulturalPest: {
    id: 'organic-mechanical-cultural-pest',
    subgroup: 'non_chemical_pest',
    title: 'Mechanical & Cultural Field Interventions',
    description:
      'Non-chemical field tactics including pheromone/sticky monitoring traps, hand-collection of egg masses or bored fruits, netting nurseries, water management, and off-season deep plowing.',
    expectedBenefit:
      'Lowers early pest reproduction and removes infested plant parts without leaving chemical residues.',
    implementationSteps: [
      'Set up crop-appropriate traps (yellow sticky cards for sap feeders or pheromone traps for adult moths) for regular tracking.',
      'Collect and safely destroy visibly bored fruits, severely virus-affected shoots, or visible egg masses.',
      'Clean harvest residues promptly and plow off-season stubble where recommended to break pupal survival.',
    ],
    limitations: [
      'Labor-intensive across large fields and must be paired with weekly scouting and neighbor coordination where mobile pests exist.',
    ],
    evidenceStatus: 'VERIFIED_SOURCE',
    sources: [AGRI_SOURCES.ICAR_IPM, AGRI_SOURCES.NHB_BGAP],
  },
};
