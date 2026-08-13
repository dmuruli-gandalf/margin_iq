import type { User } from './User';

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  loginAttempts: number;
  isLocked: boolean;
}

export function createInitialAuthState(): AuthState {
  return {
    user: null,
    isAuthenticated: false,
    isLoading: false,
    error: null,
    loginAttempts: 0,
    isLocked: false,
  };
}

export function createAuthenticatedState(user: User): AuthState {
  return {
    user,
    isAuthenticated: true,
    isLoading: false,
    error: null,
    loginAttempts: 0,
    isLocked: false,
  };
}

export function createErrorState(error: string, previousState: AuthState = createInitialAuthState()): AuthState {
  return {
    ...previousState,
    isLoading: false,
    error,
    isAuthenticated: false,
    user: null,
  };
}

export function createLoadingState(previousState: AuthState = createInitialAuthState()): AuthState {
  return {
    ...previousState,
    isLoading: true,
    error: null,
  };
}
