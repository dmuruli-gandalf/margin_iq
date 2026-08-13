export const CONFIG = {
  API_BASE_URL: import.meta.env.VITE_API_BASE_URL || '',
  MOCK_MODE: import.meta.env.VITE_MOCK_MODE === 'true' || !import.meta.env.VITE_API_BASE_URL,
  DEMO_EMAIL: import.meta.env.VITE_DEMO_EMAIL || 'demo@marginiq.com',
  DEMO_PASSWORD: import.meta.env.VITE_DEMO_PASSWORD || 'demo123',
  TOKEN_KEY: 'margin_iq_token',
  REFRESH_TOKEN_KEY: 'margin_iq_refresh',
  MAX_LOGIN_ATTEMPTS: 5,
  LOCKOUT_DURATION_MS: 15 * 60 * 1000,
} as const;

export const API_ENDPOINTS = {
  LOGIN: '/auth/login',
  LOGOUT: '/auth/logout',
  REFRESH: '/auth/refresh',
  PASSWORD_RESET_REQUEST: '/auth/password-reset/request',
  PASSWORD_RESET_CONFIRM: '/auth/password-reset/confirm',
  ME: '/auth/me',
} as const;
