import {
  GenerateAdvisoryRequest,
  SavedAdvisoryRecord,
} from '../types/advisory';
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

export const generateAdvisory = async (
  payload: GenerateAdvisoryRequest
): Promise<SavedAdvisoryRecord> => {
  const hadToken = Boolean(getStoredAuthToken());
  const response = await fetch(`${API_BASE_URL}/api/advisories/generate`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeaders(),
    },
    body: JSON.stringify(payload),
  });

  notifyIfUnauthorized(response.status, hadToken);

  if (!response.ok) {
    throw new Error(await parseJsonError(response));
  }

  const json = (await response.json()) as ApiResponse<SavedAdvisoryRecord>;
  if (!json.data) {
    throw new Error('Server returned an unexpected response without advisory data.');
  }

  return json.data;
};

export const fetchAdvisoryById = async (
  id: string
): Promise<SavedAdvisoryRecord> => {
  const hadToken = Boolean(getStoredAuthToken());
  const response = await fetch(
    `${API_BASE_URL}/api/advisories/${encodeURIComponent(id.trim())}`,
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

  const json = (await response.json()) as ApiResponse<SavedAdvisoryRecord>;
  if (!json.data) {
    throw new Error('Advisory record data was missing from the server response.');
  }

  return json.data;
};

export const fetchRecentAdvisories = async (): Promise<SavedAdvisoryRecord[]> => {
  const hadToken = Boolean(getStoredAuthToken());
  const response = await fetch(`${API_BASE_URL}/api/advisories`, {
    headers: {
      ...getAuthHeaders(),
    },
  });

  notifyIfUnauthorized(response.status, hadToken);

  if (!response.ok) {
    throw new Error(await parseJsonError(response));
  }

  const json = (await response.json()) as ApiResponse<SavedAdvisoryRecord[]>;
  return json.data ?? [];
};
