export type CropCategory = 'All' | 'Cereals' | 'Pulses' | 'Vegetables' | 'Commercial Crops';

export interface Crop {
  id: string;
  name: string;
  scientificName: string;
  category: 'Cereals' | 'Pulses' | 'Vegetables' | 'Commercial Crops';
  shortDescription: string;
  image: string;
  imageAlt: string;
  overview: string;
  soilRequirements: string;
  growingConditions: string;
  commonPests: string[];
}

export const CROP_CATEGORIES: CropCategory[] = [
  'All',
  'Cereals',
  'Pulses',
  'Vegetables',
  'Commercial Crops',
];

/**
 * Crops ordered in fixed sequence:
 * 1. Rice
 * 2. Wheat
 * 3. Maize
 * 4. Ragi
 * 5. Tomato
 * 6. Potato
 * 7. Cotton
 * 8. Groundnut
 */
export const CROPS_DATA: Crop[] = [
  {
    id: 'rice',
    name: 'Rice (Paddy)',
    scientificName: 'Oryza sativa',
    category: 'Cereals',
    shortDescription:
      'Primary staple cereal cultivated in tropical and subtropical wetland and irrigated fields.',
    image: '/images/crops/rice.webp',
    imageAlt: 'Green paddy rice panicles growing in a sunlit field',
    overview:
      'Rice is one of the world’s most consumed staple grains, typically grown under flooded or well-irrigated conditions. It forms the nutritional backbone for millions of farming families.',
    soilRequirements:
      'Clayey or heavy loamy soils with high water retention capacity and a pH range of 5.5 to 7.0.',
    growingConditions:
      'Warm and humid climate with average temperatures between 20°C and 35°C and abundant water availability during early vegetative stages.',
    commonPests: [
      'Brown Planthopper',
      'Stem Borer',
      'Rice Leaf Folder',
      'Gall Midge',
    ],
  },
  {
    id: 'wheat',
    name: 'Wheat',
    scientificName: 'Triticum aestivum',
    category: 'Cereals',
    shortDescription:
      'Cool-season staple cereal widely grown for grain flour, bread, and dietary carbohydrates.',
    image: '/images/crops/wheat.jpg',
    imageAlt: 'Golden mature wheat spikes in an agricultural field',
    overview:
      'Wheat is a primary winter (rabi) crop grown across temperate and sub-tropical zones, valued for its gluten-rich grain and widespread dietary versatility.',
    soilRequirements:
      'Well-drained fertile loamy to clay loam soils with moderate organic content and neutral pH (6.0 to 7.5).',
    growingConditions:
      'Cool temperatures during early vegetative growth (12°C–18°C) followed by warm, bright sunny weather during grain ripening and harvesting.',
    commonPests: ['Wheat Aphid', 'Armyworm', 'Termites', 'Brown Mite'],
  },
  {
    id: 'maize',
    name: 'Maize (Corn)',
    scientificName: 'Zea mays',
    category: 'Cereals',
    shortDescription:
      'Versatile cereal crop used extensively for human food, animal feed, and industrial starch.',
    image: '/images/crops/corn.webp',
    imageAlt: 'Healthy yellow maize cobs growing on green corn stalks',
    overview:
      'Maize is recognized for high biological productivity and wide adaptability across varied agro-climatic zones, supporting both food security and rural livestock.',
    soilRequirements:
      'Deep, fertile, well-drained sandy loam to silt loam soils rich in organic matter with good water percolation.',
    growingConditions:
      'Warm, frost-free weather with optimal temperatures between 21°C and 27°C and well-distributed moisture during flowering and tassel formation.',
    commonPests: [
      'Fall Armyworm',
      'Maize Stem Borer',
      'Corn Earworm',
      'Shoot Fly',
    ],
  },
  {
    id: 'ragi',
    name: 'Ragi (Finger Millet)',
    scientificName: 'Eleusine coracana',
    category: 'Cereals',
    shortDescription:
      'Hardy, nutrient-dense dryland millet highly resilient to drought and dry field conditions.',
    image: '/images/crops/ragi.jpg',
    imageAlt: 'Finger millet (ragi) grain head standing in an open field',
    overview:
      'Finger millet is a traditional climate-resilient crop rich in calcium, dietary fiber, and iron. It can yield well in marginal soils where other cereals struggle.',
    soilRequirements:
      'Porous, well-drained red laterite, sandy loam, or light black soils with reasonable fertility.',
    growingConditions:
      'Thrives in semi-arid conditions with moderate rainfall (500–1000 mm) and day temperatures between 24°C and 32°C.',
    commonPests: ['Ragi Stem Borer', 'Aphids', 'Grasshoppers', 'Earhead Bug'],
  },
  {
    id: 'tomato',
    name: 'Tomato',
    scientificName: 'Solanum lycopersicum',
    category: 'Vegetables',
    shortDescription:
      'Popular warm-season horticultural vegetable rich in vitamin C, potassium, and lycopene.',
    image: '/images/crops/tomato.jpg',
    imageAlt: 'Ripe red tomatoes growing on a healthy green tomato vine',
    overview:
      'Tomato is an essential commercial vegetable crop cultivated both in open fields and protected polyhouses for fresh consumption and processing.',
    soilRequirements:
      'Deep, friable, well-drained sandy loam or loam soils rich in decomposed compost with a pH of 6.0 to 7.0.',
    growingConditions:
      'Warm weather with plenty of sunshine. Prefers daytime temperatures around 21°C–28°C and moderate humidity.',
    commonPests: [
      'Tomato Fruit Borer',
      'Whitefly',
      'Leaf Miner',
      'Thrips',
      'Aphids',
    ],
  },
  {
    id: 'potato',
    name: 'Potato',
    scientificName: 'Solanum tuberosum',
    category: 'Vegetables',
    shortDescription:
      'High-energy underground tuber vegetable cultivated as a staple cool-season crop.',
    image: '/images/crops/potato.jpg',
    imageAlt: 'Freshly harvested potato tubers resting on farm soil',
    overview:
      'Potato is one of the world’s most important carbohydrate food crops, producing substantial dietary energy per unit area in relatively short growing cycles.',
    soilRequirements:
      'Loose, well-aerated sandy loam or silt loam soils free from stones, with good drainage and slightly acidic pH (5.2 to 6.4).',
    growingConditions:
      'Cool climate crop. Optimal night temperatures for tuber formation range between 15°C and 20°C.',
    commonPests: [
      'Potato Tuber Moth',
      'Aphids',
      'Cutworms',
      'Epilachna Beetle',
    ],
  },
  {
    id: 'cotton',
    name: 'Cotton',
    scientificName: 'Gossypium hirsutum',
    category: 'Commercial Crops',
    shortDescription:
      'Premier natural fiber cash crop driving the agricultural economy and textile industry.',
    image: '/images/crops/cotton.jpg',
    imageAlt: 'Open white cotton bolls ready for harvest in a sunlit field',
    overview:
      'Cotton is a prominent commercial fiber and oilseed crop cultivated in tropical and subtropical belts, providing natural raw material for clothing and seed byproducts.',
    soilRequirements:
      'Deep black cotton soils (vertisols) or well-drained alluvial loams with good moisture retention capacity.',
    growingConditions:
      'Requires long frost-free periods (180–200 days), high sunshine hours, and uniform temperatures around 25°C to 35°C during boll development.',
    commonPests: [
      'Bollworm Complex (Pink & American)',
      'Whitefly',
      'Jassids',
      'Aphids',
      'Thrips',
    ],
  },
  {
    id: 'groundnut',
    name: 'Groundnut (Peanut)',
    scientificName: 'Arachis hypogaea',
    category: 'Pulses',
    shortDescription:
      'Valuable legume and edible oilseed crop that naturally enriches soil with nitrogen.',
    image: '/images/crops/groundnut.jpg',
    imageAlt: 'Freshly harvested groundnut pods attached to plant roots',
    overview:
      'Groundnut is an important food legume and oilseed grown across tropical regions. Its root nodules host symbiotic bacteria that naturally fix nitrogen to improve soil fertility.',
    soilRequirements:
      'Light-textured, loose, well-drained sandy loam or red sandy soils that enable easy peg entry and subterranean pod maturation.',
    growingConditions:
      'Warm climate with 24°C–30°C temperature, adequate soil aeration, and well-distributed seasonal rainfall (500–700 mm).',
    commonPests: [
      'Groundnut Leaf Miner',
      'Tobacco Caterpillar (Spodoptera)',
      'White Grub',
      'Aphids',
    ],
  },
];
