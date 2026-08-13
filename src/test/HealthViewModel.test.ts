import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { renderHook, act, waitFor } from '@testing-library/react'
import { useHealthViewModel } from '../viewmodels/HealthViewModel'

describe('useHealthViewModel', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('initializes with unknown health status', async () => {
    const { result } = renderHook(() => useHealthViewModel())
    
    // Wait for auto-check on mount to complete
    await waitFor(() => expect(result.current.isChecking).toBe(false))
    
    expect(result.current.health.status).toBe('healthy')
    expect(result.current.health.message).toContain('Mock mode')
    expect(result.current.lastChecked).not.toBeNull()
  })

  it('performs health check on mount in mock mode', async () => {
    const { result } = renderHook(() => useHealthViewModel())
    
    // Should auto-check on mount
    await waitFor(() => {
      expect(result.current.health.healthy).toBe(true)
    })
    
    expect(result.current.health.status).toBe('healthy')
    expect(result.current.health.message).toContain('Mock mode')
    expect(result.current.lastChecked).not.toBeNull()
    expect(result.current.isChecking).toBe(false)
  })

  it('manual checkHealth updates state', async () => {
    const { result } = renderHook(() => useHealthViewModel())
    
    // Wait for initial check
    await waitFor(() => expect(result.current.health.healthy).toBe(true))
    
    const previousTimestamp = result.current.health.timestamp
    
    // Trigger manual check
    await act(async () => {
      await result.current.checkHealth()
    })
    
    expect(result.current.health.healthy).toBe(true)
    expect(result.current.isChecking).toBe(false)
    // Should have a new timestamp
    expect(result.current.health.timestamp).toBeGreaterThanOrEqual(previousTimestamp)
  })

  it('sets isChecking true during health check', async () => {
    const { result } = renderHook(() => useHealthViewModel())
    
    // Wait for mount check to complete first
    await waitFor(() => expect(result.current.isChecking).toBe(false))
    
    // Start a new check
    act(() => {
      result.current.checkHealth()
    })
    
    // Should be checking immediately after
    expect(result.current.isChecking).toBe(true)
    
    // Wait for completion
    await waitFor(() => expect(result.current.isChecking).toBe(false))
  })

  it('returns health status from checkHealth', async () => {
    const { result } = renderHook(() => useHealthViewModel())
    
    await waitFor(() => expect(result.current.isChecking).toBe(false))
    
    let healthResult: Awaited<ReturnType<typeof result.current.checkHealth>> | undefined
    await act(async () => {
      healthResult = await result.current.checkHealth()
    })
    
    expect(healthResult).toBeDefined()
    expect(healthResult!.healthy).toBe(true)
  })

  it('health status contains responseTime', async () => {
    const { result } = renderHook(() => useHealthViewModel())
    
    await waitFor(() => expect(result.current.health.healthy).toBe(true))
    
    expect(result.current.health.responseTime).toBeGreaterThanOrEqual(0)
  })

  it('health status contains timestamp', async () => {
    const { result } = renderHook(() => useHealthViewModel())
    
    await waitFor(() => expect(result.current.health.healthy).toBe(true))
    
    expect(result.current.health.timestamp).toBeGreaterThan(0)
    expect(result.current.health.timestamp).toBeLessThanOrEqual(Date.now())
  })

  it('lastChecked is set after health check', async () => {
    const { result } = renderHook(() => useHealthViewModel())
    
    await waitFor(() => expect(result.current.lastChecked).not.toBeNull())
    
    expect(result.current.lastChecked instanceof Date).toBe(true)
  })
})
