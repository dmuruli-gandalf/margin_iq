import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { authApi } from '../api/client'
import { CONFIG, API_ENDPOINTS } from '../config'

describe('authApi client', () => {
  let fetchMock: ReturnType<typeof vi.fn>

  beforeEach(() => {
    fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)
    localStorage.clear()
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('login sends POST with email and password', async () => {
    fetchMock.mockResolvedValueOnce({
      ok: true,
      headers: new Map([['content-type', 'application/json']]),
      json: async () => ({ token: 't1', user: { id: 'u1' } }),
    })

    const result = await authApi.login('a@b.com', 'secret') as { token: string }
    expect(result.token).toBe('t1')
    expect(fetchMock).toHaveBeenCalledWith(
      CONFIG.API_BASE_URL + API_ENDPOINTS.LOGIN,
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({ email: 'a@b.com', password: 'secret' }),
        headers: expect.objectContaining({ 'Content-Type': 'application/json' }),
      })
    )
  })

  it('login throws on HTTP error with message', async () => {
    fetchMock.mockResolvedValueOnce({
      ok: false,
      status: 401,
      headers: new Map([['content-type', 'application/json']]),
      json: async () => ({ message: 'Invalid credentials' }),
    })

    await expect(authApi.login('a@b.com', 'wrong')).rejects.toThrow('Invalid credentials')
  })

  it('logout sends POST without body', async () => {
    fetchMock.mockResolvedValueOnce({
      ok: true,
      headers: new Map(),
      text: async () => '',
    })

    await authApi.logout()
    expect(fetchMock).toHaveBeenCalledWith(
      CONFIG.API_BASE_URL + API_ENDPOINTS.LOGOUT,
      expect.objectContaining({ method: 'POST' })
    )
  })

  it('me sends GET with Authorization header when token exists', async () => {
    localStorage.setItem(CONFIG.TOKEN_KEY, 'my-token')
    fetchMock.mockResolvedValueOnce({
      ok: true,
      headers: new Map([['content-type', 'application/json']]),
      json: async () => ({ id: 'u1', email: 'a@b.com' }),
    })

    const result = await authApi.me() as { id: string }
    expect(result.id).toBe('u1')
    expect(fetchMock).toHaveBeenCalledWith(
      CONFIG.API_BASE_URL + API_ENDPOINTS.ME,
      expect.objectContaining({
        headers: expect.objectContaining({ Authorization: 'Bearer my-token' }),
      })
    )
  })

  it('requestPasswordReset sends POST with email', async () => {
    fetchMock.mockResolvedValueOnce({
      ok: true,
      headers: new Map([['content-type', 'application/json']]),
      json: async () => ({ success: true }),
    })

    await authApi.requestPasswordReset('a@b.com')
    expect(fetchMock).toHaveBeenCalledWith(
      CONFIG.API_BASE_URL + API_ENDPOINTS.PASSWORD_RESET_REQUEST,
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({ email: 'a@b.com' }),
      })
    )
  })

  it('confirmPasswordReset sends POST with token and newPassword', async () => {
    fetchMock.mockResolvedValueOnce({
      ok: true,
      headers: new Map([['content-type', 'application/json']]),
      json: async () => ({ success: true }),
    })

    await authApi.confirmPasswordReset('tok123', 'newpass')
    expect(fetchMock).toHaveBeenCalledWith(
      CONFIG.API_BASE_URL + API_ENDPOINTS.PASSWORD_RESET_CONFIRM,
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({ token: 'tok123', newPassword: 'newpass' }),
      })
    )
  })

  it('refresh sends POST with refreshToken from localStorage', async () => {
    localStorage.setItem(CONFIG.REFRESH_TOKEN_KEY, 'rtok')
    fetchMock.mockResolvedValueOnce({
      ok: true,
      headers: new Map([['content-type', 'application/json']]),
      json: async () => ({ token: 't2', expiresIn: 3600 }),
    })

    const result = await authApi.refresh() as { token: string }
    expect(result.token).toBe('t2')
    expect(fetchMock).toHaveBeenCalledWith(
      CONFIG.API_BASE_URL + API_ENDPOINTS.REFRESH,
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({ refreshToken: 'rtok' }),
      })
    )
  })
})
