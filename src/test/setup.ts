import { afterEach, vi, beforeAll } from 'vitest'
import { cleanup } from '@testing-library/react'
import '@testing-library/jest-dom'

// Ensure localStorage is properly mocked for jsdom
beforeAll(() => {
  let store: Record<string, string> = {}
  const localStorageMock = {
    getItem: vi.fn((key: string) => store[key] || null),
    setItem: vi.fn((key: string, value: string) => { store[key] = String(value) }),
    removeItem: vi.fn((key: string) => { delete store[key] }),
    clear: vi.fn(() => { store = {} }),
    key: vi.fn((index: number) => Object.keys(store)[index] || null),
    length: 0,
  }
  Object.defineProperty(localStorageMock, 'length', {
    get: () => Object.keys(store).length,
  })

  Object.defineProperty(window, 'localStorage', {
    value: localStorageMock,
    writable: true,
  })
})

// Cleanup after each test
afterEach(() => {
  cleanup()
  if (typeof localStorage?.clear === 'function') {
    localStorage.clear()
  }
  vi.restoreAllMocks()
})
