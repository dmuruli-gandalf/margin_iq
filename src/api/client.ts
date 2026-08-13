import { CONFIG, API_ENDPOINTS } from '../config';

interface HttpOptions {
  method?: string;
  body?: string;
  headers?: Record<string, string>;
}

async function http(path: string, options: HttpOptions = {}) {
  const url = CONFIG.API_BASE_URL + path;
  const token = localStorage.getItem(CONFIG.TOKEN_KEY);

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const response = await fetch(url, {
    ...options,
    headers,
  });

  let data: unknown;
  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    data = await response.json();
  } else {
    data = await response.text();
  }

  if (!response.ok) {
    const message = typeof data === 'object' && data !== null
      ? (data as Record<string, string>).message || (data as Record<string, string>).error || `HTTP ${response.status}`
      : `HTTP ${response.status}`;
    const error = new Error(message);
    (error as Error & { status: number; data: unknown }).status = response.status;
    (error as Error & { status: number; data: unknown }).data = data;
    throw error;
  }

  return data;
}

export const authApi = {
  login: (email: string, password: string) =>
    http(API_ENDPOINTS.LOGIN, {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  logout: () =>
    http(API_ENDPOINTS.LOGOUT, {
      method: 'POST',
    }),

  refresh: () =>
    http(API_ENDPOINTS.REFRESH, {
      method: 'POST',
      body: JSON.stringify({
        refreshToken: localStorage.getItem(CONFIG.REFRESH_TOKEN_KEY),
      }),
    }),

  requestPasswordReset: (email: string) =>
    http(API_ENDPOINTS.PASSWORD_RESET_REQUEST, {
      method: 'POST',
      body: JSON.stringify({ email }),
    }),

  confirmPasswordReset: (token: string, newPassword: string) =>
    http(API_ENDPOINTS.PASSWORD_RESET_CONFIRM, {
      method: 'POST',
      body: JSON.stringify({ token, newPassword }),
    }),

  me: () =>
    http(API_ENDPOINTS.ME),
};
