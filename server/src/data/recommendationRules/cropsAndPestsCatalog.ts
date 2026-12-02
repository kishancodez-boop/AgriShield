export interface CropCatalogEntry {
  id: string;
  name: string;
  scientificName: string;
  category: 'Cereals' | 'Pulses' | 'Vegetables' | 'Commercial Crops';
  soilRequirements: string;
  documentedPhRange?: {
    min: number;
    max: number;
    note: string;
  };
  commonPests: string[];
  isLegume?: boolean;
}

export interface PestCatalogEntry {
  id: string;
  name: string;
  scientificName: string;
  affectedCropId: string;
  affectedCropName: string;
  symptoms: string[];
  monitoringPractices: string;
  preventionPractices: string[];
  ipmAwareness: string;
}

export const CROP_CATALOG: CropCatalogEntry[] = [
  {
    id: 'rice',
    name: 'Rice (Paddy)',
    scientificName: 'Oryza sativa',
    category: 'Cereals',
    soilRequirements:
      'Clayey or heavy loamy soils with high water retention capacity and a pH range of 5.5 to 7.0.',
    documentedPhRange: {
      min: 5.5,
      max: 7.0,
      note: 'Rice (Paddy) field data indicates a documented suitable soil pH range of 5.5 to 7.0.',
    },
    commonPests: ['Brown Planthopper', 'Stem Borer', 'Rice Leaf Folder', 'Gall Midge'],
  },
  {
    id: 'wheat',
    name: 'Wheat',
    scientificName: 'Triticum aestivum',
    category: 'Cereals',
    soilRequirements:
      'Well-drained fertile loamy to clay loam soils with moderate organic content and neutral pH (6.0 to 7.5).',
    documentedPhRange: {
      min: 6.0,
      max: 7.5,
      note: 'Wheat crop reference indicates a documented suitable soil pH range of 6.0 to 7.5.',
    },
    commonPests: ['Wheat Aphid', 'Armyworm', 'Termites', 'Brown Mite'],
  },
  {
    id: 'maize',
    name: 'Maize (Corn)',
    scientificName: 'Zea mays',
    category: 'Cereals',
    soilRequirements:
      'Deep, fertile, well-drained sandy loam to silt loam soils rich in organic matter with good water percolation.',
    commonPests: ['Fall Armyworm', 'Maize Stem Borer', 'Corn Earworm', 'Shoot Fly'],
  },
  {
    id: 'ragi',
    name: 'Ragi (Finger Millet)',
    scientificName: 'Eleusine coracana',
    category: 'Cereals',
    soilRequirements:
      'Porous, well-drained red laterite, sandy loam, or light black soils with reasonable fertility.',
    commonPests: ['Ragi Stem Borer', 'Aphids', 'Grasshoppers', 'Earhead Bug'],
  },
  {
    id: 'tomato',
    name: 'Tomato',
    scientificName: 'Solanum lycopersicum',
    category: 'Vegetables',
    soilRequirements:
      'Deep, friable, well-drained sandy loam or loam soils rich in decomposed compost with a pH of 6.0 to 7.0.',
    documentedPhRange: {
      min: 6.0,
      max: 7.0,
      note: 'Tomato crop reference indicates a documented suitable soil pH range of 6.0 to 7.0.',
    },
    commonPests: ['Tomato Fruit Borer', 'Whitefly', 'Leaf Miner', 'Thrips', 'Aphids'],
  },
  {
    id: 'potato',
    name: 'Potato',
    scientificName: 'Solanum tuberosum',
    category: 'Vegetables',
    soilRequirements:
      'Loose, well-aerated sandy loam or silt loam soils free from stones, with good drainage and slightly acidic pH (5.2 to 6.4).',
    documentedPhRange: {
      min: 5.2,
      max: 6.4,
      note: 'Potato crop reference indicates a documented slightly acidic pH range of 5.2 to 6.4.',
    },
    commonPests: ['Potato Tuber Moth', 'Aphids', 'Cutworms', 'Epilachna Beetle'],
  },
  {
    id: 'cotton',
    name: 'Cotton',
    scientificName: 'Gossypium hirsutum',
    category: 'Commercial Crops',
    soilRequirements:
      'Deep black cotton soils (vertisols) or well-drained alluvial loams with good moisture retention capacity.',
    commonPests: ['Bollworm Complex (Pink & American)', 'Whitefly', 'Jassids', 'Aphids', 'Thrips'],
  },
  {
    id: 'groundnut',
    name: 'Groundnut (Peanut)',
    scientificName: 'Arachis hypogaea',
    category: 'Pulses',
    soilRequirements:
      'Light-textured, loose, well-drained sandy loam or red sandy soils that enable easy peg entry and subterranean pod maturation.',
    commonPests: ['Groundnut Leaf Miner', 'Tobacco Caterpillar (Spodoptera)', 'White Grub', 'Aphids'],
    isLegume: true,
  },
];

export const PEST_CATALOG: PestCatalogEntry[] = [
  {
    id: 'rice-yellow-stem-borer',
    name: 'Yellow Stem Borer',
    scientificName: 'Scirpophaga incertulas',
    affectedCropId: 'rice',
    affectedCropName: 'Rice (Paddy)',
    symptoms: [
      'Dead hearts: Central shoots turn brown and dry up during the vegetative tillering stage',
      'White ears: Panicles remain erect, empty, and chaffy during flowering and grain filling',
      'Tiny entrance holes with fine sawdust-like frass visible near the lower stem',
    ],
    monitoringPractices:
      'Use light traps or pheromone traps to track adult moth activity at night. Inspect rice leaf tips weekly during early growth for buff-colored egg masses covered in fine hairs.',
    preventionPractices: [
      'Clip seedling leaf tips before transplanting to remove hidden egg masses',
      'Conserve natural field predators such as dragonflies, damselflies, and spiders',
      'Coordinate sowing times across neighboring fields to avoid staggered host availability',
      'Harvest close to the soil surface and plow crop stubble promptly after harvest',
    ],
    ipmAwareness:
      'Integrated Pest Management (IPM) combines simple cultural habits—like clipping seedling tips before transplanting and protecting natural spiders—to reduce early pest buildup without automatic chemical sprays.',
  },
  {
    id: 'rice-brown-planthopper',
    name: 'Brown Planthopper (BPH)',
    scientificName: 'Nilaparvata lugens',
    affectedCropId: 'rice',
    affectedCropName: 'Rice (Paddy)',
    symptoms: [
      'Hopper burn: Circular patches of yellowing and rapidly drying rice plants in the field',
      'Clusters of small brown insects and nymphs gathered near the stem base above water level',
      'Sticky honeydew on lower stems that can encourage dark sooty mold growth',
    ],
    monitoringPractices:
      'Gently part the rice canopy and inspect the base of stems near the water line once a week, especially after warm, humid weather or nitrogen top-dressing.',
    preventionPractices: [
      'Avoid excessive nitrogen fertilizer; apply balanced nutrients suited to soil condition',
      'Practice Alternate Wetting and Drying (AWD) irrigation instead of continuous deep flooding',
      'Leave narrow alleyways every few rows to improve sunlight penetration and airflow',
      'Select locally recommended tolerant paddy varieties where available',
    ],
    ipmAwareness:
      'In IPM, draining standing water briefly for 2 to 3 days lowers humidity at the stem base, disrupting planthopper reproduction while allowing beneficial mirid bugs and spiders to reach the insects.',
  },
  {
    id: 'tomato-fruit-borer',
    name: 'Tomato Fruit Borer',
    scientificName: 'Helicoverpa armigera',
    affectedCropId: 'tomato',
    affectedCropName: 'Tomato',
    symptoms: [
      'Neat, circular entry holes bored into green or ripening tomato fruits',
      'Frass (insect waste) visible around fruit entry holes and calyxes',
      'Flower bud drop and secondary rotting inside damaged tomatoes',
    ],
    monitoringPractices:
      'Inspect flower clusters and upper leaves twice a week for small, single yellowish-white eggs. Pheromone traps can also help track when adult moths are active in the area.',
    preventionPractices: [
      'Plant marigold as a border trap crop around tomato beds to attract egg-laying moths away from tomatoes',
      'Set up simple wooden perches in the field to encourage insect-eating birds',
      'Collect and dispose of visibly bored fruits early to stop larvae from moving to healthy fruits',
      'Deep plow soil during off-season preparation to expose resting pupae to sunlight and birds',
    ],
    ipmAwareness:
      'Trap cropping is a practical IPM strategy: moths naturally prefer laying eggs on flowering African marigold rows, helping divert pest pressure away from the main tomato harvest.',
  },
  {
    id: 'tomato-whitefly',
    name: 'Whitefly',
    scientificName: 'Bemisia tabaci',
    affectedCropId: 'tomato',
    affectedCropName: 'Tomato',
    symptoms: [
      'Upward curling, thickening, and crinkling of young tomato leaves',
      'Stunted plant growth with fewer blossoms and poor fruit development',
      'Tiny white insects fluttering upward when leaves are lightly shaken',
      'Sticky honeydew secretions on foliage leading to black sooty mold',
    ],
    monitoringPractices:
      'Check the undersides of young leaves early in the morning when whiteflies are less active. Yellow sticky cards placed just above plant height help monitor incoming populations.',
    preventionPractices: [
      'Protect young nursery seedlings using fine insect-proof netting before transplanting',
      'Use reflective mulch or tall barrier crops such as maize or sorghum along field borders',
      'Remove and safely destroy severely virus-curled plants early to protect healthy neighbors',
      'Keep field edges clear of host weeds that shelter whiteflies between seasons',
    ],
    ipmAwareness:
      'Because whiteflies transmit Tomato Leaf Curl Virus, IPM focuses on early exclusion—raising healthy seedlings under insect nets and using yellow sticky traps to intercept flying adults.',
  },
  {
    id: 'cotton-pink-bollworm',
    name: 'Pink Bollworm',
    scientificName: 'Pectinophora gossypiella',
    affectedCropId: 'cotton',
    affectedCropName: 'Cotton',
    symptoms: [
      'Rosette flowers: Petals twist inward and fail to open fully around developing buds',
      'Premature shedding of young squares and tender cotton bolls',
      'Stained, cut, or discolored cotton lint with hollowed seeds inside mature bolls',
    ],
    monitoringPractices:
      'Place pheromone traps near square formation to detect adult male moths. Periodically examine rosette flowers and sample green bolls to check for internal larval feeding.',
    preventionPractices: [
      'Complete cotton harvest on time and avoid extending the crop (no ratoon cotton)',
      'Clear and shred leftover cotton stalks promptly after final picking',
      'Deep plow fields after harvest to break the resting stage of surviving larvae',
      'Adopt uniform sowing windows within the local farming community',
    ],
    ipmAwareness:
      'Timely crop termination is the cornerstone of Pink Bollworm IPM. Ending the crop season on schedule deprives larvae of food and stops them from surviving into the next planting season.',
  },
  {
    id: 'cotton-aphids',
    name: 'Cotton Aphids',
    scientificName: 'Aphis gossypii',
    affectedCropId: 'cotton',
    affectedCropName: 'Cotton',
    symptoms: [
      'Downward cupping and crinkling of young, tender leaves at shoot tips',
      'Sticky honeydew deposits on leaves and open bolls that attract sooty mold',
      'Slowed seedling vigor during dry, warm spells',
    ],
    monitoringPractices:
      'Inspect tender growing shoots and leaf undersides across several spots in the field weekly, checking at the same time for beneficial ladybird beetles.',
    preventionPractices: [
      'Conserve natural predators such as ladybird beetles, hoverfly larvae, and lacewings',
      'Avoid unnecessary early-season broad sprays that wipe out helpful insects',
      'Use balanced fertilizer rates, as excess nitrogen produces soft shoots aphids prefer',
      'Keep field edges tidy and avoid prolonged moisture stress during dry weather',
    ],
    ipmAwareness:
      'In IPM, biological control plays a major role against aphids. Resident ladybird beetles and lacewings feed directly on aphid colonies and often keep low populations in check naturally.',
  },
  {
    id: 'maize-fall-armyworm',
    name: 'Fall Armyworm (FAW)',
    scientificName: 'Spodoptera frugiperda',
    affectedCropId: 'maize',
    affectedCropName: 'Maize (Corn)',
    symptoms: [
      'Window-pane scraping on young leaves followed by ragged, elongated shot-holes',
      'Moist, sawdust-like brownish frass packed inside the central leaf whorl',
      'Larvae often showing four dark dots in a square pattern near the tail end',
    ],
    monitoringPractices:
      'Walk the field in a W-pattern starting 7–10 days after emergence. Inspect the inner leaf whorls of 10–20 plants at multiple spots for fresh frass or tiny pinholes.',
    preventionPractices: [
      'Sow maize early and together with neighboring farms to avoid late-season pest buildup',
      'Intercrop maize with legumes like cowpea or beans to support natural pest predators',
      'Apply a pinch of clean dry soil, sand, or wood ash into young leaf whorls as a mechanical deterrent',
      'Encourage beneficial wasps, predatory ants, and birds in field borders',
    ],
    ipmAwareness:
      'Mechanical and cultural IPM techniques—such as intercropping with beans and placing fine dry soil or ash into young whorls—help deter early-stage larvae safely at minimal cost.',
  },
  {
    id: 'groundnut-leaf-miner',
    name: 'Groundnut Leaf Miner',
    scientificName: 'Aproaerema modicella',
    affectedCropId: 'groundnut',
    affectedCropName: 'Groundnut (Peanut)',
    symptoms: [
      'Pale, translucent blister-like mines or winding tracks inside green leaflets',
      'Adjacent leaflets folded or webbed together with small larvae sheltered inside',
      'Heavily damaged leaves turning dry and brownish, giving patches a scorched look',
    ],
    monitoringPractices:
      'Start scouting 3 to 4 weeks after sowing. Check folded leaflets gently for tiny greenish-brown caterpillars and observe evening moth activity near the field.',
    preventionPractices: [
      'Intercrop groundnut with taller crops like pearl millet or sorghum to disrupt moth flight',
      'Avoid drought stress during critical growth stages through timely supplemental irrigation',
      'Conserve naturally occurring parasitic wasps that attack leaf miner larvae',
      'Rotate groundnut with non-legume cereal crops in successive seasons',
    ],
    ipmAwareness:
      'Intercropping groundnut with pearl millet is a well-established IPM approach: tall millet rows physically disrupt moth movement and create shade conditions that support beneficial parasitic wasps.',
  },
];

export const findCropEntry = (cropId?: string, cropName?: string): CropCatalogEntry | null => {
  if (cropId) {
    const byId = CROP_CATALOG.find((c) => c.id.toLowerCase() === cropId.trim().toLowerCase());
    if (byId) return byId;
  }
  if (cropName) {
    const normalized = cropName.trim().toLowerCase();
    const byName = CROP_CATALOG.find(
      (c) =>
        c.name.toLowerCase() === normalized ||
        c.id.toLowerCase() === normalized
    );
    if (byName) return byName;
  }
  return null;
};

export const findPestEntry = (pestId?: string, pestName?: string): PestCatalogEntry | null => {
  if (pestId) {
    const byId = PEST_CATALOG.find((p) => p.id.toLowerCase() === pestId.trim().toLowerCase());
    if (byId) return byId;
  }
  if (pestName) {
    const normalized = pestName.trim().toLowerCase();
    const byName = PEST_CATALOG.find(
      (p) =>
        p.name.toLowerCase() === normalized ||
        p.id.toLowerCase() === normalized
    );
    if (byName) return byName;
  }
  return null;
};
