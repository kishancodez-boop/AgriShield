import {
  SavedSoilTestRecord,
  SelectedReportFile,
  SoilTestFormValues,
  SoilTestUnitSelections,
} from '../types/soilTest';
import { API_BASE_URL } from './apiConfig';
import {
  getAuthHeaders,
  getStoredAuthToken,
  notifyIfUnauthorized,
} from './authStorage';

interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
  details?: Array<{ path: string; message: string }>;
}

const buildSoilTestPayload = (
  values: SoilTestFormValues,
  units: SoilTestUnitSelections
) => {
  const nutrientUnits: Record<string, string> = {
    ph: units.ph,
    electricalConductivity: units.ec,
    organicCarbon: units.organicCarbon,
    nitrogen: units.nitrogen,
    phosphorus: units.phosphorus,
    potassium: units.potassium,
  };

  const payload: Record<string, unknown> = {
    ph: Number(values.ph.trim()),
    electricalConductivity: Number(values.ec.trim()),
    organicCarbon: Number(values.organicCarbon.trim()),
    nitrogen: Number(values.nitrogen.trim()),
    phosphorus: Number(values.phosphorus.trim()),
    potassium: Number(values.potassium.trim()),
    nutrientUnits,
  };

  if (values.zinc.trim() !== '') {
    payload.zinc = Number(values.zinc.trim());
    nutrientUnits.zinc = units.zinc;
  }
  if (values.iron.trim() !== '') {
    payload.iron = Number(values.iron.trim());
    nutrientUnits.iron = units.iron;
  }
  if (values.sulphur.trim() !== '') {
    payload.sulphur = Number(values.sulphur.trim());
    nutrientUnits.sulphur = units.sulphur;
  }
  if (values.boron.trim() !== '') {
    payload.boron = Number(values.boron.trim());
    nutrientUnits.boron = units.boron;
  }

  return payload;
};

const parseJsonError = async (response: Response): Promise<string> => {
  try {
    const body = (await response.json()) as ApiResponse<unknown>;
    if (body.details && body.details.length > 0) {
      return `${body.message || 'Validation failed:'} ${body.details
        .map((d) => d.message)
        .join(' ')}`;
    }
    if (body.message) return body.message;
  } catch {
    // Ignore non-JSON error body
  }
  return `Request failed with status ${response.status}.`;
};

export const submitSoilTest = async (
  values: SoilTestFormValues,
  units: SoilTestUnitSelections,
  selectedFile: SelectedReportFile | null
): Promise<SavedSoilTestRecord> => {
  const payload = buildSoilTestPayload(values, units);
  const hadToken = Boolean(getStoredAuthToken());

  let response: Response;
  if (selectedFile?.rawFile) {
    const formData = new FormData();
    formData.append('payload', JSON.stringify(payload));
    formData.append('reportFile', selectedFile.rawFile);

    response = await fetch(`${API_BASE_URL}/api/soil-tests`, {
      method: 'POST',
      headers: {
        ...getAuthHeaders(),
      },
      body: formData,
    });
  } else {
    response = await fetch(`${API_BASE_URL}/api/soil-tests`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeaders(),
      },
      body: JSON.stringify(payload),
    });
  }

  notifyIfUnauthorized(response.status, hadToken);

  if (!response.ok) {
    throw new Error(await parseJsonError(response));
  }

  const json = (await response.json()) as ApiResponse<SavedSoilTestRecord>;
  if (!json.data) {
    throw new Error('Server returned an unexpected response without record data.');
  }

  return json.data;
};

export const fetchSoilTestById = async (
  id: string
): Promise<SavedSoilTestRecord> => {
  const hadToken = Boolean(getStoredAuthToken());
  const response = await fetch(
    `${API_BASE_URL}/api/soil-tests/${encodeURIComponent(id.trim())}`,
    {
      headers: {
        ...getAuthHeaders(),
      },
    }
  );

  notifyIfUnauthorized(response.status, hadToken);

  if (!response.ok) {
    throw new Error(await parseJsonError(response));
  }

  const json = (await response.json()) as ApiResponse<SavedSoilTestRecord>;
  if (!json.data) {
    throw new Error('Soil test record data was missing from the server response.');
  }

  return json.data;
};

export const fetchRecentSoilTests = async (): Promise<SavedSoilTestRecord[]> => {
  const hadToken = Boolean(getStoredAuthToken());
  const response = await fetch(`${API_BASE_URL}/api/soil-tests`, {
    headers: {
      ...getAuthHeaders(),
    },
  });

  notifyIfUnauthorized(response.status, hadToken);

  if (!response.ok) {
    throw new Error(await parseJsonError(response));
  }

  const json = (await response.json()) as ApiResponse<SavedSoilTestRecord[]>;
  return json.data ?? [];
};
