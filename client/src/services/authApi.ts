import {
  AuthSessionResponse,
  FarmerDashboardData,
  FarmerProfile,
  LoginFarmerPayload,
  RegisterFarmerPayload,
} from '../types/auth';
import { API_BASE_URL } from './apiConfig';
import { getAuthHeaders, getStoredAuthToken, notifyIfUnauthorized } from './authStorage';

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

export const registerFarmerApi = async (
  payload: RegisterFarmerPayload
): Promise<AuthSessionResponse> => {
  const response = await fetch(`${API_BASE_URL}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error(await parseJsonError(response));
  }

  const json = (await response.json()) as ApiResponse<AuthSessionResponse>;
  if (!json.data?.token || !json.data?.farmer) {
    throw new Error('Registration response did not include session details.');
  }

  return json.data;
};

export const loginFarmerApi = async (
  payload: LoginFarmerPayload
): Promise<AuthSessionResponse> => {
  const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error(await parseJsonError(response));
  }

  const json = (await response.json()) as ApiResponse<AuthSessionResponse>;
  if (!json.data?.token || !json.data?.farmer) {
    throw new Error('Login response did not include session details.');
  }

  return json.data;
};

export const fetchCurrentFarmerApi = async (): Promise<FarmerProfile> => {
  const hadToken = Boolean(getStoredAuthToken());
  const response = await fetch(`${API_BASE_URL}/api/auth/me`, {
    headers: {
      ...getAuthHeaders(),
    },
  });

  notifyIfUnauthorized(response.status, hadToken);

  if (!response.ok) {
    throw new Error(await parseJsonError(response));
  }

  const json = (await response.json()) as ApiResponse<{ farmer: FarmerProfile }>;
  if (!json.data?.farmer) {
    throw new Error('Farmer profile was missing from the server response.');
  }

  return json.data.farmer;
};

export const logoutFarmerApi = async (): Promise<void> => {
  try {
    await fetch(`${API_BASE_URL}/api/auth/logout`, {
      method: 'POST',
      headers: {
        ...getAuthHeaders(),
      },
    });
  } catch {
    // Stateless JWT logout clears local token even if server is unreachable
  }
};

export const fetchFarmerDashboardApi = async (): Promise<FarmerDashboardData> => {
  const hadToken = Boolean(getStoredAuthToken());
  const response = await fetch(`${API_BASE_URL}/api/dashboard`, {
    headers: {
      ...getAuthHeaders(),
    },
  });

  notifyIfUnauthorized(response.status, hadToken);

  if (!response.ok) {
    throw new Error(await parseJsonError(response));
  }

  const json = (await response.json()) as ApiResponse<FarmerDashboardData>;
  if (!json.data) {
    throw new Error('Dashboard data was missing from the server response.');
  }

  return json.data;
};
