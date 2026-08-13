import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useAuthViewModel } from '../viewmodels/AuthViewModel'
import { CONFIG } from '../config'
import { mockAuthApi } from '../api/mock'

describe('useAuthViewModel', () => {
  beforeEach(() => {
    localStorage.clear()
    mockAuthApi.reset()
    vi.useFakeTimers({ shouldAdvanceTime: true })
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
  })

  it('initializes unauthenticated when no token exists', () => {
    const { result } = renderHook(() => useAuthViewModel())
    
    expect(result.current.isAuthenticated).toBe(false)
    expect(result.current.isLoading).toBe(false)
    expect(result.current.user).toBeNull()
    expect(result.current.error).toBeNull()
    expect(result.current.isLocked).toBe(false)
    expect(result.current.loginAttempts).toBe(0)
  })

  it('initializes loading when token exists (session restoration)', () => {
    localStorage.setItem(CONFIG.TOKEN_KEY, 'mock-jwt-token-123')
    
    const { result } = renderHook(() => useAuthViewModel())
    
    expect(result.current.isLoading).toBe(true)
    expect(result.current.isAuthenticated).toBe(false)
  })

  it('logs in with valid demo credentials', async () => {
    const { result } = renderHook(() => useAuthViewModel())
    
    await act(async () => {
      await result.current.login(CONFIG.DEMO_EMAIL, CONFIG.DEMO_PASSWORD)
    })
    
    expect(result.current.isAuthenticated).toBe(true)
    expect(result.current.user).not.toBeNull()
    expect(result.current.user!.email).toBe(CONFIG.DEMO_EMAIL)
    expect(result.current.error).toBeNull()
    expect(result.current.isLoading).toBe(false)
    
    // Token should be stored
    expect(localStorage.getItem(CONFIG.TOKEN_KEY)).toBeTruthy()
  })

  it('returns user data on successful login', async () => {
    const { result } = renderHook(() => useAuthViewModel())
    
    let loginResult: { success: boolean; user: unknown } | undefined
    await act(async () => {
      loginResult = await result.current.login(CONFIG.DEMO_EMAIL, CONFIG.DEMO_PASSWORD)
    })
    
    expect(loginResult!.success).toBe(true)
    expect(loginResult!.user).toBeDefined()
  })

  it('sets error on invalid credentials', async () => {
    const { result } = renderHook(() => useAuthViewModel())
    
    await act(async () => {
      try {
        await result.current.login('wrong@email.com', 'wrongpassword')
      } catch {
        // Expected to throw
      }
    })
    
    expect(result.current.isAuthenticated).toBe(false)
    expect(result.current.error).not.toBeNull()
    expect(result.current.error!.toLowerCase()).toContain('invalid')
    expect(result.current.isLoading).toBe(false)
  })

  it('increments loginAttempts on failed login', async () => {
    const { result } = renderHook(() => useAuthViewModel())
    
    await act(async () => {
      try {
        await result.current.login('bad', 'bad')
      } catch {}
    })
    
    expect(result.current.loginAttempts).toBe(1)
  })

  it('locks account after MAX_LOGIN_ATTEMPTS failures', async () => {
    const { result } = renderHook(() => useAuthViewModel())
    
    for (let i = 0; i < CONFIG.MAX_LOGIN_ATTEMPTS; i++) {
      await act(async () => {
        try {
          await result.current.login('attacker@evil.com', 'wrong')
        } catch {}
      })
    }
    
    expect(result.current.isLocked).toBe(true)
    expect(result.current.error).toContain('locked')
  })

  it('resets loginAttempts on successful login', async () => {
    const { result } = renderHook(() => useAuthViewModel())
    
    // One failure
    await act(async () => {
      try { await result.current.login('bad', 'bad') } catch {}
    })
    expect(result.current.loginAttempts).toBe(1)
    
    // Success resets counter
    await act(async () => {
      await result.current.login(CONFIG.DEMO_EMAIL, CONFIG.DEMO_PASSWORD)
    })
    
    expect(result.current.loginAttempts).toBe(0)
    expect(result.current.isLocked).toBe(false)
  })

  it('logs out and clears state', async () => {
    const { result } = renderHook(() => useAuthViewModel())
    
    // Login first
    await act(async () => {
      await result.current.login(CONFIG.DEMO_EMAIL, CONFIG.DEMO_PASSWORD)
    })
    expect(result.current.isAuthenticated).toBe(true)
    
    // Logout
    await act(async () => {
      await result.current.logout()
    })
    
    expect(result.current.isAuthenticated).toBe(false)
    expect(result.current.user).toBeNull()
    expect(localStorage.getItem(CONFIG.TOKEN_KEY)).toBeNull()
    expect(result.current.isLoading).toBe(false)
  })

  it('clears error when clearError is called', async () => {
    const { result } = renderHook(() => useAuthViewModel())
    
    // Trigger error
    await act(async () => {
      try { await result.current.login('bad', 'bad') } catch {}
    })
    expect(result.current.error).not.toBeNull()
    
    // Clear error
    act(() => {
      result.current.clearError()
    })
    
    expect(result.current.error).toBeNull()
  })

  it('requests password reset successfully', async () => {
    const { result } = renderHook(() => useAuthViewModel())
    
    let resetResult: unknown
    await act(async () => {
      resetResult = await result.current.requestPasswordReset('user@example.com')
    })
    
    expect((resetResult as { success: boolean }).success).toBe(true)
  })

  it('confirms password reset with valid token', async () => {
    const { result } = renderHook(() => useAuthViewModel())
    
    let confirmResult: unknown
    await act(async () => {
      confirmResult = await result.current.confirmPasswordReset('valid-token-123', 'newpassword123')
    })
    
    expect((confirmResult as { success: boolean }).success).toBe(true)
  })

  it('rejects password reset with used token', async () => {
    const { result } = renderHook(() => useAuthViewModel())
    
    // Use token once
    await act(async () => {
      await result.current.confirmPasswordReset('reused-token', 'password123')
    })
    
    // Try to reuse
    let error: Error | undefined
    await act(async () => {
      try {
        await result.current.confirmPasswordReset('reused-token', 'password123')
      } catch (err) {
        error = err as Error
      }
    })
    
    expect(error).toBeDefined()
    expect(error!.message).toContain('already been used')
  })

  it('restores session from localStorage on mount', async () => {
    localStorage.setItem(CONFIG.TOKEN_KEY, 'mock-jwt-token-restore-test')
    
    const { result } = renderHook(() => useAuthViewModel())
    
    // Should start loading
    expect(result.current.isLoading).toBe(true)
    
    // Wait for restoration to complete
    await act(async () => {
      await vi.advanceTimersByTimeAsync(500)
    })
    
    expect(result.current.isAuthenticated).toBe(true)
    expect(result.current.user).not.toBeNull()
    expect(result.current.isLoading).toBe(false)
  })

  it('handles session restoration failure gracefully', async () => {
    localStorage.setItem(CONFIG.TOKEN_KEY, 'invalid-token-format')
    
    const { result } = renderHook(() => useAuthViewModel())
    
    await act(async () => {
      await vi.advanceTimersByTimeAsync(500)
    })
    
    expect(result.current.isAuthenticated).toBe(false)
    expect(result.current.user).toBeNull()
    expect(result.current.isLoading).toBe(false)
  })
})
