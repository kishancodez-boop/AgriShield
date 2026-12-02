const AUTH_TOKEN_STORAGE_KEY = 'agrishield_auth_token';

export const AUTH_UNAUTHORIZED_EVENT = 'agrishield:auth-unauthorized';

export const getStoredAuthToken = (): string | null => {
  try {
    const token = window.localStorage.getItem(AUTH_TOKEN_STORAGE_KEY);
    return token && token.trim() !== '' ? token : null;
  } catch {
    return null;
  }
};

export const setStoredAuthToken = (token: string): void => {
  try {
    window.localStorage.setItem(AUTH_TOKEN_STORAGE_KEY, token);
  } catch {
    // Ignore storage quota or private mode issues
  }
};

export const clearStoredAuthToken = (): void => {
  try {
    window.localStorage.removeItem(AUTH_TOKEN_STORAGE_KEY);
  } catch {
    // Ignore storage removal errors
  }
};

export const getAuthHeaders = (): Record<string, string> => {
  const token = getStoredAuthToken();
  if (!token) return {};
  return {
    Authorization: `Bearer ${token}`,
  };
};

export const notifyIfUnauthorized = (
  status: number,
  hadAuthToken: boolean
): void => {
  if (status === 401 && hadAuthToken && typeof window !== 'undefined') {
    clearStoredAuthToken();
    window.dispatchEvent(new Event(AUTH_UNAUTHORIZED_EVENT));
  }
};
