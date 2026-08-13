import { useState, useEffect, useCallback } from 'react';
import { authService } from '../services/AuthService';
import {
  createInitialAuthState,
  createAuthenticatedState,
  createErrorState,
  createLoadingState,
} from '../models/AuthState';
import type { AuthState } from '../models/AuthState';
import type { User } from '../models/User';

export interface AuthViewModel {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  loginAttempts: number;
  isLocked: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; user: User }>;
  logout: () => Promise<void>;
  requestPasswordReset: (email: string) => Promise<unknown>;
  confirmPasswordReset: (token: string, newPassword: string) => Promise<unknown>;
  clearError: () => void;
}

export function useAuthViewModel(): AuthViewModel {
  const [state, setState] = useState<AuthState>(() => {
    const hasToken = authService.hasToken();
    return hasToken
      ? { ...createInitialAuthState(), isLoading: true }
      : createInitialAuthState();
  });

  useEffect(() => {
    let cancelled = false;

    async function restoreSession() {
      if (!authService.hasToken()) {
        setState(createInitialAuthState());
        return;
      }

      const user = await authService.getCurrentUser();
      if (cancelled) return;

      if (user) {
        setState(createAuthenticatedState(user));
      } else {
        setState(createInitialAuthState());
      }
    }

    restoreSession();
    return () => { cancelled = true; };
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    setState((prev) => createLoadingState(prev));

    try {
      const { user } = await authService.login(email, password);
      setState(createAuthenticatedState(user));
      return { success: true, user };
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Login failed';
      const isLockout = (error as Error & { status?: number }).status === 423;
      setState((prev) => ({
        ...createErrorState(message, prev),
        isLocked: isLockout,
        loginAttempts: isLockout ? prev.loginAttempts : prev.loginAttempts + 1,
      }));
      throw error;
    }
  }, []);

  const logout = useCallback(async () => {
    setState((prev) => ({ ...prev, isLoading: true }));
    await authService.logout();
    setState(createInitialAuthState());
  }, []);

  const requestPasswordReset = useCallback(async (email: string) => {
    setState((prev) => ({ ...prev, error: null }));
    return authService.requestPasswordReset(email);
  }, []);

  const confirmPasswordReset = useCallback(async (token: string, newPassword: string) => {
    setState((prev) => ({ ...prev, error: null }));
    return authService.confirmPasswordReset(token, newPassword);
  }, []);

  const clearError = useCallback(() => {
    setState((prev) => ({ ...prev, error: null }));
  }, []);

  return {
    user: state.user,
    isAuthenticated: state.isAuthenticated,
    isLoading: state.isLoading,
    error: state.error,
    loginAttempts: state.loginAttempts,
    isLocked: state.isLocked,
    login,
    logout,
    requestPasswordReset,
    confirmPasswordReset,
    clearError,
  };
}
