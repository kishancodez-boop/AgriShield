export type AffectedCrop = 'All' | 'Rice' | 'Tomato' | 'Cotton' | 'Maize' | 'Groundnut';

export interface Pest {
  id: string;
  name: string;
  scientificName: string;
  affectedCrop: 'Rice' | 'Tomato' | 'Cotton' | 'Maize' | 'Groundnut';
  shortDescription: string;
  image: string;
  imageAlt: string;
  imageCaption: string;
  symptoms: string[];
  monitoringPractices: string;
  preventionPractices: string[];
  ipmAwareness: string;
  overview: string;
}

export const AFFECTED_CROPS: AffectedCrop[] = [
  'All',
  'Rice',
  'Tomato',
  'Cotton',
  'Maize',
  'Groundnut',
];

/**
 * Pests ordered in fixed sequence:
 * 1. Rice – Yellow Stem Borer
 * 2. Rice – Brown Planthopper
 * 3. Tomato – Fruit Borer
 * 4. Tomato – Whitefly
 * 5. Cotton – Pink Bollworm
 * 6. Cotton – Aphids
 * 7. Maize – Fall Armyworm
 * 8. Groundnut – Leaf Miner
 */
export const PESTS_DATA: Pest[] = [
  {
    id: 'rice-yellow-stem-borer',
    name: 'Yellow Stem Borer',
    scientificName: 'Scirpophaga incertulas',
    affectedCrop: 'Rice',
    shortDescription:
      'Caterpillar that bores into central rice shoots, interrupting nutrient flow and causing dried tillers or empty panicles.',
    image: '/images/pests/yellow_stem_borer.jpg',
    imageAlt: 'Adult Yellow Stem Borer moth (Scirpophaga incertulas) resting on a green rice leaf',
    imageCaption: 'Adult Yellow Stem Borer moth on rice foliage',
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
    overview:
      'The Yellow Stem Borer is a common pest of lowland and irrigated paddy. Because larvae quickly tunnel inside the hollow rice stem after hatching, early monitoring and preventive field practices are far more effective than late interventions.',
  },
  {
    id: 'rice-brown-planthopper',
    name: 'Brown Planthopper (BPH)',
    scientificName: 'Nilaparvata lugens',
    affectedCrop: 'Rice',
    shortDescription:
      'Small sap-sucking insect that gathers near the base of rice stems, weakening plants and causing patches of dried crop.',
    image: '/images/pests/brown_planthopper.jpg',
    imageAlt: 'Close-up of an adult Brown Planthopper (Nilaparvata lugens) on a green leaf',
    imageCaption: 'Adult Brown Planthopper on green foliage',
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
    overview:
      'Brown Planthopper populations can build up rapidly in densely planted, heavily fertilized, and continuously flooded rice fields. Regular inspection at the base of tillers helps detect colonies before hopper burn spreads.',
  },
  {
    id: 'tomato-fruit-borer',
    name: 'Tomato Fruit Borer',
    scientificName: 'Helicoverpa armigera',
    affectedCrop: 'Tomato',
    shortDescription:
      'Caterpillar that feeds on tomato flower buds and bores circular cavities into developing green and ripening fruits.',
    image: '/images/pests/tomato_fruit_borer.jpg',
    imageAlt: 'Green Tomato Fruit Borer caterpillar feeding inside a bored red tomato fruit',
    imageCaption: 'Tomato Fruit Borer larva boring into tomato fruit',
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
    overview:
      'The tomato fruit borer is a widespread caterpillar capable of feeding on flowers, leaves, and fruits. Once a larva enters a fruit, it is shielded inside, making early flower-stage scouting and trap cropping essential.',
  },
  {
    id: 'tomato-whitefly',
    name: 'Whitefly',
    scientificName: 'Bemisia tabaci',
    affectedCrop: 'Tomato',
    shortDescription:
      'Tiny white-winged sap feeder found on leaf undersides that can spread viral leaf curl diseases between tomato plants.',
    image: '/images/pests/whitefly.jpg',
    imageAlt: 'Adult whitefly (Bemisia tabaci) resting on a green leaf surface',
    imageCaption: 'Adult whitefly on green plant leaf',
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
    overview:
      'While whiteflies weaken plants by sucking sap, their greater risk in tomato cultivation is spreading viral diseases. Protecting seedlings in the nursery stage is one of the strongest preventive steps.',
  },
  {
    id: 'cotton-pink-bollworm',
    name: 'Pink Bollworm',
    scientificName: 'Pectinophora gossypiella',
    affectedCrop: 'Cotton',
    shortDescription:
      'Specialized caterpillar that burrows into cotton flower buds and developing bolls, damaging seeds and lint.',
    image: '/images/pests/PinkBollworm.jpg',
    imageAlt: 'Two pink bollworm larvae (Pectinophora gossypiella) inside an opened cotton boll',
    imageCaption: 'Pink Bollworm larvae inside an opened cotton boll',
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
    overview:
      'Pink bollworm larvae enter young cotton bolls and seal the tiny entry hole behind them, making them invisible from outside. Community-wide post-harvest sanitation and timely sowing are vital preventive measures.',
  },
  {
    id: 'cotton-aphids',
    name: 'Cotton Aphids',
    scientificName: 'Aphis gossypii',
    affectedCrop: 'Cotton',
    shortDescription:
      'Soft-bodied sap-sucking insects that cluster on tender shoots and leaf undersides, curling foliage and leaving sticky residue.',
    image: '/images/pests/Cotton%20Aphids.jpg',
    imageAlt: 'Greenish-yellow cotton aphids (Aphis gossypii) clustered on a green leaf',
    imageCaption: 'Cotton aphid colony on green leaf surface',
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
    overview:
      'Cotton aphids reproduce rapidly during mild, dry spells on succulent young shoots. Protecting natural predators in the field is one of the best ways to prevent minor colonies from becoming severe outbreaks.',
  },
  {
    id: 'maize-fall-armyworm',
    name: 'Fall Armyworm (FAW)',
    scientificName: 'Spodoptera frugiperda',
    affectedCrop: 'Maize',
    shortDescription:
      'Fast-feeding caterpillar that hides deep inside the central maize leaf whorl, chewing ragged holes and leaving sawdust-like waste.',
    image: '/images/pests/FallArmyworm(FAW).jpg',
    imageAlt: 'Fall Armyworm larva (Spodoptera frugiperda) on a green maize leaf showing characteristic spots',
    imageCaption: 'Fall Armyworm caterpillar on maize foliage',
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
    overview:
      'Fall Armyworm can defoliate young maize rapidly if missed during the first two weeks of growth. Early whorl inspection allows farmers to spot feeding before caterpillars grow large and damage developing cobs.',
  },
  {
    id: 'groundnut-leaf-miner',
    name: 'Groundnut Leaf Miner',
    scientificName: 'Aproaerema modicella',
    affectedCrop: 'Groundnut',
    shortDescription:
      'Small larva that tunnels between upper and lower leaf surfaces, forming pale blister mines and webbing leaflets together.',
    image: '/images/pests/GroundnutLeafMiner.jpg',
    imageAlt: 'Groundnut leaflets showing pale blister-like mines caused by Groundnut Leaf Miner',
    imageCaption: 'Groundnut Leaf Miner blister damage on groundnut foliage',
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
    overview:
      'The Groundnut Leaf Miner often intensifies during dry spells in rainfed crops. Young larvae mine inside leaf tissue while older larvae web leaflets together, making early scouting and intercropping vital defenses.',
  },
];
