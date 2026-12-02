export type SoilFieldKey =
  | 'ph'
  | 'ec'
  | 'organicCarbon'
  | 'nitrogen'
  | 'phosphorus'
  | 'potassium'
  | 'zinc'
  | 'iron'
  | 'sulphur'
  | 'boron';

export type SoilTestFormValues = Record<SoilFieldKey, string>;
export type SoilTestUnitSelections = Record<SoilFieldKey, string>;

export type SoilTestValueErrors = Partial<Record<SoilFieldKey, string>>;
export type SoilTestUnitErrors = Partial<Record<SoilFieldKey, string>>;

export interface SoilFieldConfig {
  key: SoilFieldKey;
  label: string;
  unitOptions: readonly string[];
  fixedUnit?: string;
  placeholder: string;
  helperText: string;
  required: boolean;
  min?: number;
  max?: number;
}

export interface SelectedReportFile {
  name: string;
  size: number;
  type: string;
  extension: string;
  rawFile: File;
}

export interface SavedSoilTestRecord {
  id: string;
  farmerId: string | null;
  farmId: string | null;
  ph: number;
  electricalConductivity: number;
  organicCarbon: number;
  nitrogen: number;
  phosphorus: number;
  potassium: number;
  zinc: number | null;
  iron: number | null;
  sulphur: number | null;
  boron: number | null;
  nutrientUnits: {
    ph: string;
    electricalConductivity: string;
    organicCarbon: string;
    nitrogen: string;
    phosphorus: string;
    potassium: string;
    zinc?: string;
    iron?: string;
    sulphur?: string;
    boron?: string;
  };
  reportFilePath: string | null;
  reportFileName: string | null;
  reportMimeType: string | null;
  createdAt: string;
  updatedAt: string;
}
