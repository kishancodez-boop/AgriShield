export interface FarmerProfile {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  location: string | null;
  createdAt: string;
  updatedAt?: string;
}

export interface RegisterFarmerPayload {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
  phone?: string;
  location?: string;
}

export interface LoginFarmerPayload {
  email: string;
  password: string;
}

export interface AuthSessionResponse {
  token: string;
  farmer: FarmerProfile;
}

export interface DashboardSoilTestItem {
  id: string;
  ph: number;
  electricalConductivity: number;
  organicCarbon: number;
  nitrogen: number;
  phosphorus: number;
  potassium: number;
  nutrientUnits: {
    ph?: string;
    electricalConductivity?: string;
    organicCarbon?: string;
    nitrogen?: string;
    phosphorus?: string;
    potassium?: string;
    [key: string]: string | undefined;
  };
  reportFileName: string | null;
  cropName: string | null;
  createdAt: string;
}

export interface DashboardAdvisoryItem {
  id: string;
  soilTestId: string | null;
  recommendationType: string;
  createdAt: string;
  crop: {
    id: string;
    name: string;
    scientificName: string | null;
  } | null;
  pestObservation: {
    id: string;
    pestName: string;
    severity: string | null;
  } | null;
}

export interface DashboardImageAnalysisItem {
  id: string;
  imageCategory: string;
  identification: string;
  confidenceLevel: string;
  createdAt: string;
}

export interface FarmerDashboardData {
  farmer: FarmerProfile;
  stats: {
    totalSoilTests: number;
    totalAdvisories: number;
    totalImageAnalyses?: number;
    lastActivityAt: string | null;
  };
  recentSoilTests: DashboardSoilTestItem[];
  recentAdvisories: DashboardAdvisoryItem[];
  recentImageAnalyses?: DashboardImageAnalysisItem[];
}
