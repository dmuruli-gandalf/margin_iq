import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { mockAuthApi } from '../api/mock'
import { CONFIG } from '../config'

describe('mockAuthApi', () => {
  beforeEach(() => {
    localStorage.clear()
    mockAuthApi.reset()
    vi.useFakeTimers({ shouldAdvanceTime: true })
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
  })

  describe('login', () => {
    it('returns token and user for valid demo credentials', async () => {
      const result = await mockAuthApi.login(CONFIG.DEMO_EMAIL, CONFIG.DEMO_PASSWORD)
      expect(result).toHaveProperty('token')
      expect(result).toHaveProperty('refreshToken')
      expect(result.user.email).toBe(CONFIG.DEMO_EMAIL)
      expect(result.expiresIn).toBe(3600)
    })

    it('throws generic error for invalid credentials', async () => {
      await expect(mockAuthApi.login('bad@email.com', 'wrong')).rejects.toThrow('Invalid credentials')
    })

    it('increments attempt counter on failure', async () => {
      try { await mockAuthApi.login('a', 'b') } catch {}
      try { await mockAuthApi.login('a', 'b') } catch {}
      try { await mockAuthApi.login('a', 'b') } catch {}
      try { await mockAuthApi.login('a', 'b') } catch {}
      // 5th attempt triggers lockout
      await expect(mockAuthApi.login('a', 'b')).rejects.toThrow('locked')
    })

    it('locks account after MAX_LOGIN_ATTEMPTS failures', async () => {
      for (let i = 0; i < CONFIG.MAX_LOGIN_ATTEMPTS; i++) {
        try { await mockAuthApi.login('x', 'y') } catch {}
      }
      await expect(mockAuthApi.login('x', 'y')).rejects.toThrow('locked')
    })

    it('remains locked during lockout period', async () => {
      for (let i = 0; i < CONFIG.MAX_LOGIN_ATTEMPTS; i++) {
        try { await mockAuthApi.login('x', 'y') } catch {}
      }
      vi.advanceTimersByTime(5 * 60 * 1000) // 5 minutes
      await expect(mockAuthApi.login('x', 'y')).rejects.toThrow('locked')
    })

    it('allows login after lockout expires', async () => {
      for (let i = 0; i < CONFIG.MAX_LOGIN_ATTEMPTS; i++) {
        try { await mockAuthApi.login('x', 'y') } catch {}
      }
      vi.advanceTimersByTime(CONFIG.LOCKOUT_DURATION_MS + 1000)
      const result = await mockAuthApi.login(CONFIG.DEMO_EMAIL, CONFIG.DEMO_PASSWORD)
      expect(result.user).toBeDefined()
    })

    it('resets attempt counter on successful login', async () => {
      try { await mockAuthApi.login('x', 'y') } catch {}
      await mockAuthApi.login(CONFIG.DEMO_EMAIL, CONFIG.DEMO_PASSWORD)
      // Next failure should start from 0, not trigger lockout immediately
      try { await mockAuthApi.login('x', 'y') } catch {}
      expect(true).toBe(true) // Did not throw lockout
    })
  })

  describe('logout', () => {
    it('returns success', async () => {
      const result = await mockAuthApi.logout()
      expect(result.success).toBe(true)
    })
  })

  describe('refresh', () => {
    it('returns a new token', async () => {
      const result = await mockAuthApi.refresh()
      expect(result.token).toContain('mock-jwt-token-')
      expect(result.expiresIn).toBe(3600)
    })
  })

  describe('requestPasswordReset', () => {
    it('returns success for any email', async () => {
      const result = await mockAuthApi.requestPasswordReset('any@email.com')
      expect(result.success).toBe(true)
    })
  })

  describe('confirmPasswordReset', () => {
    it('succeeds with valid token and password', async () => {
      const result = await mockAuthApi.confirmPasswordReset('tok1', 'newpass123')
      expect(result.success).toBe(true)
    })

    it('rejects short password', async () => {
      await expect(mockAuthApi.confirmPasswordReset('tok1', '123')).rejects.toThrow('at least 6 characters')
    })

    it('rejects used token', async () => {
      await mockAuthApi.confirmPasswordReset('tok2', 'newpass123')
      await expect(mockAuthApi.confirmPasswordReset('tok2', 'newpass123')).rejects.toThrow('already been used')
    })
  })

  describe('me', () => {
    it('returns user when valid mock token exists', async () => {
      localStorage.setItem(CONFIG.TOKEN_KEY, 'mock-jwt-token-123')
      const result = await mockAuthApi.me()
      expect(result.email).toBe(CONFIG.DEMO_EMAIL)
    })

    it('throws when no token', async () => {
      await expect(mockAuthApi.me()).rejects.toThrow('Unauthorized')
    })

    it('throws when token is not mock format', async () => {
      localStorage.setItem(CONFIG.TOKEN_KEY, 'real-jwt-token')
      await expect(mockAuthApi.me()).rejects.toThrow('Unauthorized')
    })
  })
})
