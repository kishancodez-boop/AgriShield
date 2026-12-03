const configuredUrl = import.meta.env.VITE_API_BASE_URL?.trim();

const normalizeBaseUrl = (url: string): string =>
  url
    .trim()
    .replace(/\/+$/, '')
    .replace(/\/api$/i, '');

const resolveApiConfiguration = (): {
  baseUrl: string;
  configError: string | null;
} => {
  const normalizedConfiguredUrl = configuredUrl
    ? normalizeBaseUrl(configuredUrl)
    : '';

  if (normalizedConfiguredUrl) {
    return {
      baseUrl: normalizedConfiguredUrl,
      configError: null,
    };
  }

  if (import.meta.env.PROD) {
    return {
      baseUrl: '',
      configError:
        'Configuration error: VITE_API_BASE_URL is not configured for production. Please configure VITE_API_BASE_URL and redeploy.',
    };
  }

  if (typeof window !== 'undefined' && window.location?.hostname) {
    const protocol =
      window.location.protocol === 'https:' ? 'https:' : 'http:';
    return {
      baseUrl: `${protocol}//${window.location.hostname}:5000`,
      configError: null,
    };
  }

  return {
    baseUrl: 'http://localhost:5000',
    configError: null,
  };
};

const { baseUrl, configError } = resolveApiConfiguration();

if (configError) {
  console.error(configError);
}

export const API_BASE_URL = baseUrl;
export const API_CONFIG_ERROR = configError;

export const getApiBaseUrl = (): string => {
  if (API_CONFIG_ERROR || !API_BASE_URL) {
    throw new Error(
      API_CONFIG_ERROR ||
        'Configuration error: Frontend API base URL is not configured.'
    );
  }
  return API_BASE_URL;
};
