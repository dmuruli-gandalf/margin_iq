import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'

// We need to test config with different env values.
// Since config uses import.meta.env at module load time, we test the exported shape.

describe('config', () => {
  beforeEach(() => {
    vi.resetModules()
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('exports API_ENDPOINTS with all required paths', async () => {
    const { API_ENDPOINTS } = await import('../config')
    expect(API_ENDPOINTS).toEqual({
      LOGIN: '/auth/login',
      LOGOUT: '/auth/logout',
      REFRESH: '/auth/refresh',
      PASSWORD_RESET_REQUEST: '/auth/password-reset/request',
      PASSWORD_RESET_CONFIRM: '/auth/password-reset/confirm',
      ME: '/auth/me',
    })
  })

  it('CONFIG has all required keys', async () => {
    const { CONFIG } = await import('../config')
    expect(CONFIG).toHaveProperty('API_BASE_URL')
    expect(CONFIG).toHaveProperty('MOCK_MODE')
    expect(CONFIG).toHaveProperty('DEMO_EMAIL')
    expect(CONFIG).toHaveProperty('DEMO_PASSWORD')
    expect(CONFIG).toHaveProperty('TOKEN_KEY')
    expect(CONFIG).toHaveProperty('REFRESH_TOKEN_KEY')
    expect(CONFIG).toHaveProperty('MAX_LOGIN_ATTEMPTS')
    expect(CONFIG).toHaveProperty('LOCKOUT_DURATION_MS')
  })

  it('MAX_LOGIN_ATTEMPTS is 5', async () => {
    const { CONFIG } = await import('../config')
    expect(CONFIG.MAX_LOGIN_ATTEMPTS).toBe(5)
  })

  it('LOCKOUT_DURATION_MS is 15 minutes', async () => {
    const { CONFIG } = await import('../config')
    expect(CONFIG.LOCKOUT_DURATION_MS).toBe(15 * 60 * 1000)
  })
})
