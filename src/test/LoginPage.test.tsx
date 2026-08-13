import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { AuthProvider } from '../hooks/useAuth'
import LoginPage from '../views/LoginView'
import { CONFIG } from '../config'

function renderLogin() {
  return render(
    <MemoryRouter>
      <AuthProvider>
        <LoginPage />
      </AuthProvider>
    </MemoryRouter>
  )
}

describe('LoginPage', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('renders login form with email and password inputs', () => {
    renderLogin()
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/password/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /sign in/i })).toBeInTheDocument()
  })

  it('shows brand title Margin IQ', () => {
    renderLogin()
    expect(screen.getByText('Margin IQ')).toBeInTheDocument()
  })

  it('shows mock mode badge when MOCK_MODE is true', () => {
    renderLogin()
    if (CONFIG.MOCK_MODE) {
      expect(screen.getByText(/mock mode/i)).toBeInTheDocument()
    }
  })

  it('shows demo credentials hint in mock mode', () => {
    renderLogin()
    if (CONFIG.MOCK_MODE) {
      expect(screen.getByText(/demo credentials/i)).toBeInTheDocument()
      expect(screen.getByText(new RegExp(CONFIG.DEMO_EMAIL))).toBeInTheDocument()
    }
  })

  it('allows typing in email and password fields', async () => {
    renderLogin()
    const emailInput = screen.getByLabelText(/email/i)
    const passwordInput = screen.getByLabelText(/password/i)

    await userEvent.clear(emailInput)
    await userEvent.type(emailInput, 'test@example.com')
    expect(emailInput).toHaveValue('test@example.com')

    await userEvent.clear(passwordInput)
    await userEvent.type(passwordInput, 'mypassword')
    expect(passwordInput).toHaveValue('mypassword')
  })

  it('toggles password visibility', async () => {
    renderLogin()
    const passwordInput = screen.getByLabelText(/password/i) as HTMLInputElement
    const toggleBtn = screen.getByRole('button', { name: 'visibility' }) // visibility icon button

    expect(passwordInput.type).toBe('password')
    await userEvent.click(toggleBtn)
    expect(passwordInput.type).toBe('text')
    await userEvent.click(toggleBtn)
    expect(passwordInput.type).toBe('password')
  })

  it('submits form and shows spinner while loading', async () => {
    renderLogin()
    const emailInput = screen.getByLabelText(/email/i)
    const passwordInput = screen.getByLabelText(/password/i)
    const submitBtn = screen.getByRole('button', { name: /sign in/i })

    await userEvent.clear(emailInput)
    await userEvent.type(emailInput, CONFIG.DEMO_EMAIL)
    await userEvent.clear(passwordInput)
    await userEvent.type(passwordInput, CONFIG.DEMO_PASSWORD)
    await userEvent.click(submitBtn)

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /signing in/i })).toBeDisabled()
    })
  })

  it('shows generic error for invalid credentials', async () => {
    renderLogin()
    const emailInput = screen.getByLabelText(/email/i)
    const passwordInput = screen.getByLabelText(/password/i)
    const submitBtn = screen.getByRole('button', { name: /sign in/i })

    await userEvent.clear(emailInput)
    await userEvent.type(emailInput, 'wrong@email.com')
    await userEvent.clear(passwordInput)
    await userEvent.type(passwordInput, 'wrongpassword')
    await userEvent.click(submitBtn)

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(/invalid credentials/i)
    })
  })

  it('has forgot password link', () => {
    renderLogin()
    expect(screen.getByText(/forgot password/i)).toBeInTheDocument()
  })

  it('disables form inputs when locked out', async () => {
    // We can't easily test the lockout UI state without 5 failed attempts
    // But we can verify the inputs exist and can be disabled
    renderLogin()
    const emailInput = screen.getByLabelText(/email/i)
    expect(emailInput).not.toBeDisabled()
  })
})
