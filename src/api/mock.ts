import { CONFIG } from '../config';
import type { User } from '../models/User';

const MOCK_USER: User = {
  id: 'usr-001',
  email: CONFIG.DEMO_EMAIL,
  name: 'Demo User',
  role: 'admin',
};

const MOCK_TOKEN = 'mock-jwt-token-' + Date.now();
const MOCK_REFRESH = 'mock-refresh-token-' + Date.now();

const delay = (ms = 300) => new Promise((resolve) => setTimeout(resolve, ms));

let loginAttempts = 0;
let lockoutUntil = 0;
let usedResetTokens = new Set<string>();

export const mockAuthApi = {
  reset() {
    loginAttempts = 0;
    lockoutUntil = 0;
    usedResetTokens = new Set();
  },

  async login(email: string, password: string) {
    await delay();

    if (Date.now() < lockoutUntil) {
      const mins = Math.ceil((lockoutUntil - Date.now()) / 60000);
      const err = new Error(`Account locked. Try again in ${mins} minute${mins > 1 ? 's' : ''}.`);
      (err as Error & { status: number }).status = 423;
      throw err;
    }

    const valid = email === CONFIG.DEMO_EMAIL && password === CONFIG.DEMO_PASSWORD;

    if (!valid) {
      loginAttempts++;
      if (loginAttempts >= CONFIG.MAX_LOGIN_ATTEMPTS) {
        lockoutUntil = Date.now() + CONFIG.LOCKOUT_DURATION_MS;
        loginAttempts = 0;
        const err = new Error('Too many failed attempts. Account locked for 15 minutes.');
        (err as Error & { status: number }).status = 423;
        throw err;
      }
      const err = new Error('Invalid credentials. Please try again.');
      (err as Error & { status: number }).status = 401;
      throw err;
    }

    loginAttempts = 0;
    return {
      token: MOCK_TOKEN,
      refreshToken: MOCK_REFRESH,
      user: MOCK_USER,
      expiresIn: 3600,
    };
  },

  async logout() {
    await delay(100);
    return { success: true };
  },

  async refresh() {
    await delay();
    return {
      token: 'mock-jwt-token-' + Date.now(),
      expiresIn: 3600,
    };
  },

  async requestPasswordReset(_email: string) {
    await delay();
    return { success: true, message: 'If an account exists, a reset link has been sent.' };
  },

  async confirmPasswordReset(token: string, newPassword: string) {
    await delay();
    if (usedResetTokens.has(token)) {
      const err = new Error('This reset link has already been used or has expired.');
      (err as Error & { status: number }).status = 400;
      throw err;
    }
    if (!newPassword || newPassword.length < 6) {
      const err = new Error('Password must be at least 6 characters.');
      (err as Error & { status: number }).status = 400;
      throw err;
    }
    usedResetTokens.add(token);
    return { success: true, message: 'Password reset successful.' };
  },

  async me() {
    await delay();
    const token = localStorage.getItem(CONFIG.TOKEN_KEY);
    if (!token || !token.startsWith('mock-jwt')) {
      const err = new Error('Unauthorized');
      (err as Error & { status: number }).status = 401;
      throw err;
    }
    return MOCK_USER;
  },
};
