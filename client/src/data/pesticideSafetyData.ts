export type PesticideModuleSlug =
  | 'before-using-pesticides'
  | 'personal-protective-equipment'
  | 'safe-application-practices'
  | 'after-application'
  | 'safe-storage-and-disposal'
  | 'environmental-protection';

export interface SafetyItem {
  id: string;
  title: string;
  subtitle?: string;
  description: string;
}

export interface PesticideModule {
  slug: PesticideModuleSlug;
  number: string;
  title: string;
  shortDescription: string;
  introduction: string;
  items: SafetyItem[];
  precautions: string[];
}

/**
 * Six Pesticide Usage Advisory modules in fixed display order:
 * 1. Before Using Pesticides
 * 2. Personal Protective Equipment (PPE)
 * 3. Safe Application Practices
 * 4. After Application
 * 5. Safe Storage and Disposal
 * 6. Environmental Protection
 */
export const PESTICIDE_MODULES: PesticideModule[] = [
  {
    slug: 'before-using-pesticides',
    number: '01',
    title: 'Before Using Pesticides',
    shortDescription:
      'Read the product label, confirm pest identification, verify approved usage, and check weather before mixing.',
    introduction:
      'Responsible pesticide safety begins well before any container is opened. Taking a few minutes to inspect the field, verify local recommendations, and read the entire container label helps prevent crop damage and avoidable health risks.',
    items: [
      {
        id: 'read-label',
        title: 'Read the Product Label Completely',
        description:
          'Always read the manufacturer label from start to finish before opening, mixing, or applying any product. Follow the exact legal instructions printed on the container.',
      },
      {
        id: 'identify-pest',
        title: 'Identify the Pest Accurately First',
        description:
          'Confirm whether the crop damage is caused by an insect, fungus, nutrient issue, or weather stress. Never spray based on guesswork—check preventive or organic options first.',
      },
      {
        id: 'approved-usage',
        title: 'Verify Approved Usage & Local Guidance',
        description:
          'Ensure the product is officially approved for your specific crop and pest. Consult your local Krishi Vigyan Kendra (KVK) or agricultural extension officer for region-specific advice.',
      },
      {
        id: 'check-weather',
        title: 'Check Weather Conditions Before Mixing',
        description:
          'Avoid spraying when strong winds can carry droplets off-target, when rain is expected soon (which causes runoff), or during intense midday heat.',
      },
    ],
    precautions: [
      'Never rely on verbal guesswork for mixing ratios or crop compatibility—always verify the official product label.',
      'Do not apply chemical sprays if preventive Integrated Pest Management (IPM) or non-chemical steps can manage the issue safely.',
      'Confirm that the container seal is intact and the label is legible before purchasing or opening.',
    ],
  },
  {
    slug: 'personal-protective-equipment',
    number: '02',
    title: 'Personal Protective Equipment (PPE)',
    shortDescription:
      'Protect hands, skin, eyes, lungs, and feet using the proper gloves, clothing, mask or respirator, goggles, and boots.',
    introduction:
      'Agricultural chemicals can enter the body through bare skin, breathing spray mist, or accidental splashes into the eyes. Always wear the full protective gear specified on the product label before opening, measuring, mixing, or spraying.',
    items: [
      {
        id: 'gloves',
        title: 'Chemical-Resistant Gloves',
        subtitle: 'Protects hands and wrists, which receive the highest exposure during mixing.',
        description:
          'Wear unlined waterproof nitrile or neoprene gloves specified on the label. Inspect for pinholes or tears before every use and never wear absorbent cloth or leather gloves.',
      },
      {
        id: 'clothing',
        title: 'Protective Clothing',
        subtitle: 'Covers arms, torso, and legs from accidental splashes or spray mist.',
        description:
          'Wear a clean long-sleeved shirt, full-length trousers, and a chemical-resistant apron when pouring or mixing concentrated liquids.',
      },
      {
        id: 'respirator',
        title: 'Mask or Respirator',
        subtitle: 'Prevents inhaling fine spray mist, fumes, or dry dust particles.',
        description:
          'Use the exact mask or cartridge respirator type specified on the product label, ensuring a snug seal over the nose and mouth.',
      },
      {
        id: 'goggles',
        title: 'Safety Goggles or Face Shield',
        subtitle: 'Shields eyes from accidental concentrate splashes and airborne drift.',
        description:
          'Wear snug, splash-proof safety goggles or a full face shield—especially when opening containers, measuring, and pouring into spray tanks.',
      },
      {
        id: 'boots',
        title: 'Waterproof Boots',
        subtitle: 'Prevents chemical liquids from soaking into shoes and contacting feet.',
        description:
          'Wear unlined rubber or waterproof boots. Keep trouser cuffs worn outside the boot tops so splashes run off rather than pooling inside the boots.',
      },
    ],
    precautions: [
      'Always check the product label for the exact level of respiratory and hand protection required.',
      'Replace torn gloves, cracked goggles, or saturated filters immediately—damaged PPE does not protect you.',
      'Never wipe your face, rub your eyes, eat, or drink while wearing contaminated gloves.',
    ],
  },
  {
    slug: 'safe-application-practices',
    number: '03',
    title: 'Safe Application Practices',
    shortDescription:
      'Follow label mixing and spraying instructions, prevent spray drift, protect people and animals, and inspect sprayers.',
    introduction:
      'Careful handling during mixing and field application keeps sprays focused on the intended crop while protecting the applicator, nearby households, livestock, and neighboring fields.',
    items: [
      {
        id: 'follow-directions',
        title: 'Follow Label Directions Strictly',
        description:
          'Use only the exact mixing methods, equipment settings, and precautions stated on the official product label and local agricultural recommendations. Never exceed label guidance.',
      },
      {
        id: 'prevent-drift',
        title: 'Prevent Spray Drift',
        description:
          'Spray during calm morning or late-afternoon hours. Keep the nozzle at the recommended distance above the crop canopy and adjust pressure to avoid ultra-fine mist drifting away.',
      },
      {
        id: 'protect-bystanders',
        title: 'Protect People & Animals Nearby',
        description:
          'Keep children, family members, bystanders, pets, and grazing livestock completely away from mixing sites and treated fields until safe re-entry conditions are met.',
      },
      {
        id: 'inspect-equipment',
        title: 'Inspect Equipment with Clean Water First',
        description:
          'Test sprayers, hoses, seals, and nozzles with clean water before adding any product. Fix leaks immediately and never clear a clogged nozzle by blowing into it with your mouth.',
      },
    ],
    precautions: [
      'Never mix different chemical products together unless explicitly permitted by the product labels and official agricultural guidance.',
      'Do not walk directly through freshly sprayed foliage; walk backward or upwind when treating rows.',
      'Never leave open chemical containers or filled spray tanks unattended in the field.',
    ],
  },
  {
    slug: 'after-application',
    number: '04',
    title: 'After Application',
    shortDescription:
      'Clean equipment safely, practice personal hygiene, wash work clothes separately, and follow label waiting intervals.',
    introduction:
      'Safety does not end when the spray tank is empty. Proper post-application cleanup protects family members from take-home residues, keeps water bodies clean, and ensures crops are safe before harvest.',
    items: [
      {
        id: 'clean-equipment',
        title: 'Safe Equipment Cleaning & Handling',
        description:
          'Rinse spray tanks and nozzles according to label instructions right after finishing. Never wash sprayers or dump leftover rinsate in ponds, streams, canals, or near drinking wells.',
      },
      {
        id: 'personal-hygiene',
        title: 'Personal Hygiene & Laundry Care',
        description:
          'Wash gloved hands before removing PPE, then bathe thoroughly with soap and clean water. Wash work clothes separately from everyday family laundry using detergent.',
      },
      {
        id: 'waiting-intervals',
        title: 'Observe Label Re-Entry & Harvest Intervals',
        description:
          'Strictly follow the Restricted-Entry Interval (REI) and Pre-Harvest Interval (PHI) printed on the specific product label and official agricultural guidance before re-entering fields or harvesting.',
      },
    ],
    precautions: [
      'Never guess waiting periods—always check the specific Restricted-Entry Interval (REI) and Pre-Harvest Interval (PHI) on the container label.',
      'Do not wash spray clothes alongside children’s clothes or household bedding.',
      'Wash hands thoroughly with soap before eating, drinking, or touching family members.',
    ],
  },
  {
    slug: 'safe-storage-and-disposal',
    number: '05',
    title: 'Safe Storage and Disposal',
    shortDescription:
      'Keep products locked in original labelled containers away from food and water, and dispose of containers responsibly.',
    introduction:
      'Improper storage and reused chemical containers cause many preventable farm accidents. Safe containment keeps chemicals completely separated from households, children, livestock, and food supplies.',
    items: [
      {
        id: 'locked-storage',
        title: 'Locked, Separate Storage',
        description:
          'Store products in a cool, dry, well-ventilated, locked cabinet or shed completely out of reach of children and animals, and well away from food, seeds, and livestock feed.',
      },
      {
        id: 'original-containers',
        title: 'Keep Original Labelled Containers',
        description:
          'Never transfer agricultural chemicals into water bottles, soft-drink bottles, food jars, or unmarked containers. Keep the original intact label readable at all times.',
      },
      {
        id: 'responsible-disposal',
        title: 'Responsible Container Disposal',
        description:
          'Never reuse empty containers for water, food, or household storage. Follow official local disposal or triple-rinse recycling guidelines—never burn containers or discard them near water.',
      },
    ],
    precautions: [
      'Never store pesticides inside kitchens, bedrooms, grain rooms, or livestock shelters.',
      'If a container label becomes damaged, keep the container secure and consult your local agricultural supplier or extension officer for safe handling.',
      'Puncture emptied plastic containers only after proper rinsing if required by local disposal programs so they cannot be reused.',
    ],
  },
  {
    slug: 'environmental-protection',
    number: '06',
    title: 'Environmental Protection',
    shortDescription:
      'Safeguard wells, waterways, living soil microbes, earthworms, and insect pollinators across your farmland.',
    introduction:
      'Long-term agricultural productivity depends on clean groundwater, fertile living soil, and natural pollinators. Thoughtful field practices protect surrounding ecosystems alongside crop health.',
    items: [
      {
        id: 'water-sources',
        title: 'Protect Water Sources',
        description:
          'Maintain generous unsprayed buffer zones around wells, borewells, rivers, ponds, and irrigation channels to keep agricultural runoff and drift out of water supplies.',
      },
      {
        id: 'living-soil',
        title: 'Preserve Living Soil',
        description:
          'Avoid unnecessary or repeated applications that can harm beneficial soil microbes, fungi, and earthworms that keep farmland naturally fertile.',
      },
      {
        id: 'pollinators',
        title: 'Safeguard Pollinators & Beneficial Insects',
        description:
          'Avoid spraying blooming crops while honeybees and other pollinators are actively foraging, and follow Integrated Pest Management (IPM) to protect helpful predators like ladybird beetles.',
      },
    ],
    precautions: [
      'Never prepare or mix sprays right next to open wells, irrigation channels, or water tanks.',
      'Time any necessary approved interventions carefully around crop flowering periods when bees are active.',
      'Explore biological and cultural controls in Integrated Pest Management (IPM) to reduce chemical load on soil.',
    ],
  },
];
