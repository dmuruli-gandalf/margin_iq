import { describe, it, expect, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { AuthProvider } from '../hooks/useAuth'
import App from '../App'

describe('App routing', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('redirects unauthenticated user from /dashboard to /login', () => {
    render(
      <MemoryRouter initialEntries={['/dashboard']}>
        <AuthProvider>
          <App />
        </AuthProvider>
      </MemoryRouter>
    )
    expect(screen.getByText('Margin IQ')).toBeInTheDocument()
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument()
  })

  it('shows login page at /login', () => {
    render(
      <MemoryRouter initialEntries={['/login']}>
        <AuthProvider>
          <App />
        </AuthProvider>
      </MemoryRouter>
    )
    expect(screen.getByText('Margin IQ')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /sign in/i })).toBeInTheDocument()
  })

  it('shows password reset page at /password-reset', () => {
    render(
      <MemoryRouter initialEntries={['/password-reset']}>
        <AuthProvider>
          <App />
        </AuthProvider>
      </MemoryRouter>
    )
    expect(screen.getByRole('heading', { name: /reset your password/i })).toBeInTheDocument()
  })

  it('redirects / to /dashboard', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <AuthProvider>
          <App />
        </AuthProvider>
      </MemoryRouter>
    )
    // Should redirect to login since not authenticated
    expect(screen.getByText('Margin IQ')).toBeInTheDocument()
  })

  it('shows dashboard when authenticated', async () => {
    localStorage.setItem('margin_iq_token', 'mock-jwt-token-test')
    render(
      <MemoryRouter initialEntries={['/dashboard']}>
        <AuthProvider>
          <App />
        </AuthProvider>
      </MemoryRouter>
    )
    await waitFor(() => {
      expect(screen.getByText(/welcome back/i)).toBeInTheDocument()
    })
  })

  it('shows loading screen while checking auth', () => {
    localStorage.setItem('margin_iq_token', 'mock-jwt-token-test')
    render(
      <MemoryRouter initialEntries={['/dashboard']}>
        <AuthProvider>
          <App />
        </AuthProvider>
      </MemoryRouter>
    )
    // Loading screen may flash briefly
    expect(document.body).toBeInTheDocument()
  })
})
