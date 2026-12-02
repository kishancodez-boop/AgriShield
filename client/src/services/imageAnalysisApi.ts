import { SavedImageAnalysisRecord } from '../types/imageAnalysis';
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

export const analyzeAgriculturalImage = async (
  file: File
): Promise<SavedImageAnalysisRecord> => {
  const hadToken = Boolean(getStoredAuthToken());
  const formData = new FormData();
  formData.append('image', file);

  const response = await fetch(`${API_BASE_URL}/api/image-analysis/analyze`, {
    method: 'POST',
    headers: {
      ...getAuthHeaders(),
    },
    body: formData,
  });

  notifyIfUnauthorized(response.status, hadToken);

  if (!response.ok) {
    throw new Error(await parseJsonError(response));
  }

  const json = (await response.json()) as ApiResponse<SavedImageAnalysisRecord>;
  if (!json.data) {
    throw new Error('Server returned an unexpected response without analysis data.');
  }

  return json.data;
};

export const fetchRecentImageAnalyses = async (): Promise<
  SavedImageAnalysisRecord[]
> => {
  const hadToken = Boolean(getStoredAuthToken());
  const response = await fetch(`${API_BASE_URL}/api/image-analysis`, {
    headers: {
      ...getAuthHeaders(),
    },
  });

  notifyIfUnauthorized(response.status, hadToken);

  if (!response.ok) {
    throw new Error(await parseJsonError(response));
  }

  const json = (await response.json()) as ApiResponse<SavedImageAnalysisRecord[]>;
  return json.data ?? [];
};

export const fetchImageAnalysisById = async (
  id: string
): Promise<SavedImageAnalysisRecord> => {
  const hadToken = Boolean(getStoredAuthToken());
  const response = await fetch(
    `${API_BASE_URL}/api/image-analysis/${encodeURIComponent(id.trim())}`,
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

  const json = (await response.json()) as ApiResponse<SavedImageAnalysisRecord>;
  if (!json.data) {
    throw new Error('Image analysis record was missing from the server response.');
  }

  return json.data;
};
