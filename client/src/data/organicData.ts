export interface OrganicPractice {
  id: string;
  title: string;
  description: string;
  keyBenefit: string;
}

export interface OrganicBenefit {
  id: string;
  title: string;
  description: string;
}

export interface GettingStartedStep {
  step: string;
  title: string;
  description: string;
}

export const ORGANIC_HERO_IMAGE = '/images/crops/rice.webp';

export const ORGANIC_PRACTICES: OrganicPractice[] = [
  {
    id: 'composting',
    title: 'Composting',
    description:
      'Turning crop residues, dry leaves, kitchen waste, and farmyard manure into dark, crumbly humus through natural decomposition.',
    keyBenefit: 'Improves soil structure and returns recycled nutrients to the field.',
  },
  {
    id: 'vermicomposting',
    title: 'Vermicomposting',
    description:
      'Using composting earthworms in shaded pits or beds to break down organic farm waste into nutrient-rich worm castings.',
    keyBenefit: 'Produces fine, biologically active compost that supports healthy root growth.',
  },
  {
    id: 'green-manure',
    title: 'Green Manure',
    description:
      'Growing fast-developing cover crops such as sunn hemp, dhaincha, or cowpea and mixing them into moist soil before flowering.',
    keyBenefit: 'Adds fresh organic matter and helps fix natural nitrogen into the topsoil.',
  },
  {
    id: 'crop-rotation',
    title: 'Crop Rotation',
    description:
      'Alternating different crop families across seasons—such as following a cereal crop with a pulse or oilseed crop.',
    keyBenefit: 'Helps balance soil nutrients and interrupts pest and disease life cycles.',
  },
  {
    id: 'biofertilizers',
    title: 'Biofertilizers',
    description:
      'Applying beneficial living microorganisms (such as Rhizobium or Azotobacter) to seeds, roots, or soil.',
    keyBenefit: 'Helps crops access natural nitrogen and phosphorus already present in the environment.',
  },
  {
    id: 'natural-pest-management',
    title: 'Natural Pest Management',
    description:
      'Combining trap crops, sticky or pheromone traps, botanical extracts, and natural predators like ladybird beetles and birds.',
    keyBenefit: 'Helps manage pest pressure while protecting pollinators and helpful insects.',
  },
];

export const ORGANIC_BENEFITS: OrganicBenefit[] = [
  {
    id: 'soil-health',
    title: 'Soil Health',
    description:
      'Builds soil organic matter over time, improving aeration, root penetration, and water-holding capacity during dry periods.',
  },
  {
    id: 'biodiversity',
    title: 'Biodiversity',
    description:
      'Supports earthworms, beneficial soil microbes, pollinators like honeybees, and natural insect predators around crops.',
  },
  {
    id: 'sustainable-farming',
    title: 'Sustainable Farming',
    description:
      'Helps keep farmland productive for future generations while reducing nutrient leaching into local wells, streams, and ponds.',
  },
  {
    id: 'reduced-dependence',
    title: 'Reduced Dependence on Synthetic Inputs',
    description:
      'Encourages farmers to convert on-farm residues and manure into useful inputs, lowering reliance on purchased synthetic chemicals.',
  },
];

export const GETTING_STARTED_STEPS: GettingStartedStep[] = [
  {
    step: '01',
    title: 'Start Small on a Test Plot',
    description:
      'Begin with a manageable portion of your field for one season so you can observe soil and crop response without risking your entire harvest.',
  },
  {
    step: '02',
    title: 'Prepare Compost from Farm Waste',
    description:
      'Gather dry stalks, leaves, and livestock manure in a shaded pit or vermicompost bed to build a steady supply of homemade organic matter.',
  },
  {
    step: '03',
    title: 'Practice Crop Rotation & Cover Crops',
    description:
      'Include legumes or green manure crops between main cereal or vegetable harvests to naturally replenish nitrogen and protect bare soil.',
  },
  {
    step: '04',
    title: 'Scout Regularly & Consult Local Experts',
    description:
      'Inspect crops weekly for early pest signs, and seek guidance from your local Krishi Vigyan Kendra (KVK) or experienced organic growers.',
  },
];
