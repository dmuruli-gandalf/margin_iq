import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { AuthProvider } from '../hooks/useAuth'
import PasswordResetPage from '../views/PasswordResetView'

function renderPasswordReset() {
  return render(
    <MemoryRouter>
      <AuthProvider>
        <PasswordResetPage />
      </AuthProvider>
    </MemoryRouter>
  )
}

describe('PasswordResetPage', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('renders reset request form initially', () => {
    renderPasswordReset()
    expect(screen.getByRole('heading', { name: /reset your password/i })).toBeInTheDocument()
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /send reset link/i })).toBeInTheDocument()
  })

  it('shows brand title', () => {
    renderPasswordReset()
    expect(screen.getByText('Margin IQ')).toBeInTheDocument()
  })

  it('allows typing email', async () => {
    renderPasswordReset()
    const emailInput = screen.getByLabelText(/email/i)
    await userEvent.type(emailInput, 'user@example.com')
    expect(emailInput).toHaveValue('user@example.com')
  })

  it('submits reset request and shows confirmation', async () => {
    renderPasswordReset()
    const emailInput = screen.getByLabelText(/email/i)
    const submitBtn = screen.getByRole('button', { name: /send reset link/i })

    await userEvent.type(emailInput, 'user@example.com')
    await userEvent.click(submitBtn)

    await waitFor(() => {
      expect(screen.getByText(/check your email/i)).toBeInTheDocument()
    })
  })

  it('shows back to sign in link', () => {
    renderPasswordReset()
    expect(screen.getByText(/back to sign in/i)).toBeInTheDocument()
  })

  it('allows entering reset token in mock mode', async () => {
    renderPasswordReset()
    // Submit to get to sent state
    const emailInput = screen.getByLabelText(/email/i)
    await userEvent.type(emailInput, 'user@example.com')
    await userEvent.click(screen.getByRole('button', { name: /send reset link/i }))

    await waitFor(() => {
      expect(screen.getByText(/check your email/i)).toBeInTheDocument()
    })

    // Token input should be visible
    expect(screen.getByPlaceholderText(/paste reset token/i)).toBeInTheDocument()
  })

  it('transitions to password reset form after entering token', async () => {
    renderPasswordReset()
    const emailInput = screen.getByLabelText(/email/i)
    await userEvent.type(emailInput, 'user@example.com')
    await userEvent.click(screen.getByRole('button', { name: /send reset link/i }))

    await waitFor(() => {
      expect(screen.getByText(/check your email/i)).toBeInTheDocument()
    })

    const tokenInput = screen.getByPlaceholderText(/paste reset token/i)
    await userEvent.type(tokenInput, 'my-token-123')
    const continueBtn = screen.getByRole('button', { name: /continue/i })
    await userEvent.click(continueBtn)

    await waitFor(() => {
      expect(screen.getByText(/create new password/i)).toBeInTheDocument()
    })
  })

  it('shows password mismatch error', async () => {
    renderPasswordReset()
    // Navigate to reset form directly by simulating state
    const emailInput = screen.getByLabelText(/email/i)
    await userEvent.type(emailInput, 'user@example.com')
    await userEvent.click(screen.getByRole('button', { name: /send reset link/i }))

    await waitFor(() => {
      expect(screen.getByText(/check your email/i)).toBeInTheDocument()
    })

    const tokenInput = screen.getByPlaceholderText(/paste reset token/i)
    await userEvent.type(tokenInput, 'tok1')
    await userEvent.click(screen.getByRole('button', { name: /continue/i }))

    await waitFor(() => {
      expect(screen.getByText(/create new password/i)).toBeInTheDocument()
    })

    const newPassInput = screen.getByLabelText(/new password/i)
    const confirmInput = screen.getByLabelText(/confirm password/i)

    await userEvent.type(newPassInput, 'password123')
    await userEvent.type(confirmInput, 'different456')
    await userEvent.click(screen.getByRole('button', { name: /reset password/i }))

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(/do not match/i)
    })
  })
})
