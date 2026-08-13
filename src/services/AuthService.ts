import { CONFIG } from '../config';
import { authApi } from '../api/client';
import { mockAuthApi } from '../api/mock';
import { storageService } from './StorageService';
import { createUser, type User } from '../models/User';

interface LoginResponse {
  token: string;
  refreshToken?: string;
  user: User;
  expiresIn: number;
}

class AuthService {
  private api = CONFIG.MOCK_MODE ? mockAuthApi : authApi;

  async login(email: string, password: string): Promise<{ user: User; token: string }> {
    const response = await this.api.login(email, password) as LoginResponse;

    storageService.setToken(response.token);
    if (response.refreshToken) {
      storageService.setRefreshToken(response.refreshToken);
    }

    const user = createUser(response.user);
    return { user, token: response.token };
  }

  async logout(): Promise<void> {
    try {
      await this.api.logout();
    } catch {
      // Ignore errors on logout
    }
    storageService.clearAuth();
  }

  async getCurrentUser(): Promise<User | null> {
    const token = storageService.getToken();
    if (!token) return null;

    try {
      const userData = await this.api.me() as Partial<User>;
      return createUser(userData);
    } catch {
      storageService.clearAuth();
      return null;
    }
  }

  async requestPasswordReset(email: string): Promise<unknown> {
    return this.api.requestPasswordReset(email);
  }

  async confirmPasswordReset(token: string, newPassword: string): Promise<unknown> {
    return this.api.confirmPasswordReset(token, newPassword);
  }

  hasToken(): boolean {
    return !!storageService.getToken();
  }
}

export const authService = new AuthService();
