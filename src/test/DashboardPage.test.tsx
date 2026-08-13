import { describe, it, expect, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { AuthProvider } from '../hooks/useAuth'
import DashboardPage from '../views/DashboardView'

function renderDashboard() {
  localStorage.setItem('margin_iq_token', 'mock-jwt-token-test')
  return render(
    <MemoryRouter>
      <AuthProvider>
        <DashboardPage />
      </AuthProvider>
    </MemoryRouter>
  )
}

describe('DashboardPage', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('renders welcome message with user name', async () => {
    renderDashboard()
    expect(await screen.findByText(/welcome back/i)).toBeInTheDocument()
  })

  it('shows KPI cards with values', async () => {
    renderDashboard()
    expect(await screen.findByText('$723.69')).toBeInTheDocument()
    expect(await screen.findByText('$94.23')).toBeInTheDocument()
    expect(await screen.findByText('2.4')).toBeInTheDocument()
    expect(await screen.findByText('3.2 yrs')).toBeInTheDocument()
  })

  it('shows KPI labels', async () => {
    renderDashboard()
    expect(await screen.findByText(/gross margin clv/i)).toBeInTheDocument()
    expect(await screen.findByText(/net profit.*order/i)).toBeInTheDocument()
    expect(await screen.findByText(/purchase frequency/i)).toBeInTheDocument()
    expect(await screen.findByText(/avg customer lifespan/i)).toBeInTheDocument()
  })

  it('shows RFM segments card', async () => {
    renderDashboard()
    expect(await screen.findByText(/rfm segments/i)).toBeInTheDocument()
  })

  it('shows segment names in list', async () => {
    renderDashboard()
    expect(await screen.findByText('Champions')).toBeInTheDocument()
    expect(await screen.findByText('Loyal Customers')).toBeInTheDocument()
    expect(await screen.findByText('At-Risk')).toBeInTheDocument()
  })

  it('shows quick actions card', async () => {
    renderDashboard()
    expect(await screen.findByText(/quick actions/i)).toBeInTheDocument()
  })

  it('has logout button in app bar', async () => {
    renderDashboard()
    expect(await screen.findByTitle(/account/i)).toBeInTheDocument()
  })

  it('shows app bar title', async () => {
    renderDashboard()
    expect(await screen.findByText(/margin iq dashboard/i)).toBeInTheDocument()
  })
})
