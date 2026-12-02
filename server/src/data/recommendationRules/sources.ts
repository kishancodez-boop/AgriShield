import { SourceReference } from '../../types/recommendation';

export const AGRI_SOURCES = {
  ICAR_IPM: {
    id: 'icar-ipm',
    title: 'Integrated Pest Management: Sustainable Approach for Responsible Pest Management',
    organization: 'Indian Council of Agricultural Research (ICAR)',
    url: 'https://icar.gov.in/en/integrated-pest-management-sustainable-approach-responsible-pest-management',
    note: 'Supports cultural, biological, host-plant resistance, and need-based IPM frameworks.',
  },
  ICAR_SOIL: {
    id: 'icar-soil-intelligence',
    title: 'ICAR Soil Intelligence & Soil Test Crop Response (STCR)',
    organization: 'Indian Council of Agricultural Research (ICAR)',
    url: 'https://icar.gov.in/en/node/25725',
    note: 'Promotes location-specific soil testing, soil organic carbon conservation, and STCR-guided nutrient management.',
  },
  PIB_SHC: {
    id: 'goi-pib-shc',
    title: 'Government of India Soil Health Card (SHC) Parameters & Testing Information',
    organization: 'Press Information Bureau / Ministry of Agriculture & Farmers Welfare',
    url: 'https://www.pib.gov.in/PressNoteDetails.aspx?ModuleId=3&NoteId=157129&id=157129&lang=1&reg=1',
    note: 'Covers the 12 Soil Health Card analytical parameters (pH, EC, OC, N, P, K, S, Zn, Fe, Cu, Mn, B).',
  },
  PIB_PESTICIDE_LABEL: {
    id: 'goi-pib-pesticide-label',
    title: 'Pesticide Regulation, CIB&RC Registration, and Mandatory Label Instructions',
    organization: 'Press Information Bureau / CIB&RC (Insecticides Act, 1968)',
    url: 'https://www.pib.gov.in/PressReleasePage.aspx?PRID=2146917',
    note: 'Mandates CIB&RC registration, official approved crop-pest labels/leaflets, and toxicity warning triangles.',
  },
  NHB_BGAP: {
    id: 'nhb-bgap',
    title: 'National Horticulture Board — Bharat Good Agricultural Practices (Bharat GAP) Manual',
    organization: 'National Horticulture Board (NHB), Government of India',
    url: 'https://nhb.gov.in/pdf/BGAPManualEng.pdf',
    note: 'Prioritizes biological/botanical controls, compost quality safety (prohibiting untreated urban/sewage waste), and SAU/KVK/CIBRC alignment.',
  },
  IPMS_PORTAL: {
    id: 'goi-ipms',
    title: 'Integrated Pesticide Management System (IPMS)',
    organization: 'Directorate of Plant Protection, Quarantine & Storage (PPQ&S), Govt. of India',
    url: 'https://ipms.gov.in/',
    note: 'National portal tracking licensed pesticide dealers, quality control, and compliance under the Insecticides Act, 1968.',
  },
} as const satisfies Record<string, SourceReference>;

export const collectUniqueSources = (
  items: Array<{ sourceReferences: SourceReference[] }>,
  extraSources: SourceReference[] = []
): SourceReference[] => {
  const byId = new Map<string, SourceReference>();

  for (const source of extraSources) {
    byId.set(source.id, source);
  }

  for (const item of items) {
    for (const source of item.sourceReferences) {
      if (!byId.has(source.id)) {
        byId.set(source.id, source);
      }
    }
  }

  return Array.from(byId.values());
};
