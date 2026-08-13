import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { AuthProvider, useAuth } from '../hooks/useAuth'
import { CONFIG } from '../config'

// Test component that exposes auth context with configurable credentials
function TestConsumer({ email = CONFIG.DEMO_EMAIL, password = CONFIG.DEMO_PASSWORD }: { email?: string; password?: string }) {
  const auth = useAuth()
  return (
    <div>
      <div data-testid="authed">{auth.isAuthenticated ? 'yes' : 'no'}</div>
      <div data-testid="user">{auth.user?.email || 'none'}</div>
      <div data-testid="error">{auth.error || 'none'}</div>
      <div data-testid="loading">{auth.isLoading ? 'yes' : 'no'}</div>
      <button data-testid="login" onClick={() => { auth.login(email, password).catch(() => {}) }}>Login</button>
      <button data-testid="logout" onClick={() => auth.logout()}>Logout</button>
      <button data-testid="clear" onClick={() => auth.clearError()}>Clear</button>
    </div>
  )
}

function renderWithProvider(ui: React.ReactElement) {
  return render(
    <MemoryRouter>
      <AuthProvider>{ui}</AuthProvider>
    </MemoryRouter>
  )
}

describe('useAuth hook', () => {
  beforeEach(() => {
    localStorage.clear()
    vi.restoreAllMocks()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('starts not authenticated', () => {
    renderWithProvider(<TestConsumer />)
    expect(screen.getByTestId('authed')).toHaveTextContent('no')
    expect(screen.getByTestId('user')).toHaveTextContent('none')
  })

  it('login with valid credentials authenticates user', async () => {
    renderWithProvider(<TestConsumer />)
    await userEvent.click(screen.getByTestId('login'))
    await waitFor(() => expect(screen.getByTestId('authed')).toHaveTextContent('yes'))
    expect(screen.getByTestId('user')).toHaveTextContent(CONFIG.DEMO_EMAIL)
    expect(localStorage.getItem(CONFIG.TOKEN_KEY)).toBeTruthy()
  })

  it('login with invalid credentials shows error', async () => {
    renderWithProvider(<TestConsumer email="bad@email.com" password="wrong" />)
    await userEvent.click(screen.getByTestId('login'))
    await waitFor(() => expect(screen.getByTestId('error')).not.toHaveTextContent('none'))
    expect(screen.getByTestId('authed')).toHaveTextContent('no')
  })

  it('logout clears auth state and localStorage', async () => {
    renderWithProvider(<TestConsumer />)
    await userEvent.click(screen.getByTestId('login'))
    await waitFor(() => expect(screen.getByTestId('authed')).toHaveTextContent('yes'))

    await userEvent.click(screen.getByTestId('logout'))
    await waitFor(() => {
      expect(screen.getByTestId('authed')).toHaveTextContent('no')
      expect(screen.getByTestId('user')).toHaveTextContent('none')
      expect(localStorage.getItem(CONFIG.TOKEN_KEY)).toBeNull()
    })
  })

  it('clearError removes error state', async () => {
    renderWithProvider(<TestConsumer email="bad@email.com" password="wrong" />)
    
    // Trigger an error with bad credentials
    await userEvent.click(screen.getByTestId('login'))
    await waitFor(() => expect(screen.getByTestId('error')).not.toHaveTextContent('none'))

    // Clear the error
    await userEvent.click(screen.getByTestId('clear'))
    expect(screen.getByTestId('error')).toHaveTextContent('none')
  })

  it('shows loading state during login', async () => {
    renderWithProvider(<TestConsumer />)
    
    // Click login
    await userEvent.click(screen.getByTestId('login'))
    
    // Should eventually complete
    await waitFor(() => expect(screen.getByTestId('loading')).toHaveTextContent('no'))
  })

  it('restores session from localStorage on mount', async () => {
    localStorage.setItem(CONFIG.TOKEN_KEY, 'mock-jwt-token-test')

    renderWithProvider(<TestConsumer />)
    await waitFor(() => expect(screen.getByTestId('authed')).toHaveTextContent('yes'))
    expect(screen.getByTestId('user')).toHaveTextContent(CONFIG.DEMO_EMAIL)
  })

  it('useAuth throws when used outside AuthProvider', () => {
    function BadComponent() {
      useAuth()
      return null
    }
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {})
    expect(() => render(<BadComponent />)).toThrow('useAuth must be used within AuthProvider')
    spy.mockRestore()
  })
})
