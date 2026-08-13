# Margin IQ

A PWA React front-end application for real-time margin intelligence, built with the **MVVM (Model-View-ViewModel)** design pattern. Implements the login use case with support for mock mode (no backend required) and API mode (connects to a backend service). Includes real-time health checks and comprehensive test coverage.

---

## Architecture: MVVM

This project follows the **Model-View-ViewModel** pattern for clean separation of concerns:

```
┌─────────────────────────────────────────────────────────────┐
│                        VIEWS                                 │
│  LoginView.jsx    DashboardView.jsx    PasswordResetView.jsx │
│     │                   │                      │             │
│     └───────────────────┼──────────────────────┘             │
│                         ▼                                    │
│  ┌──────────────────────────────────────────────────────┐   │
│  │                    VIEWMODELS                         │   │
│  │  useAuthViewModel()        useHealthViewModel()       │   │
│  │     │                            │                   │   │
│  │     ▼                            ▼                   │   │
│  │  AuthState (model)         HealthStatus (model)      │   │
│  └──────────────────────────────────────────────────────┘   │
│                         │                                    │
│                         ▼                                    │
│  ┌──────────────────────────────────────────────────────┐   │
│  │                     SERVICES                          │   │
│  │  AuthService.js    HealthService.js   StorageService  │   │
│  │     │                   │                  │          │   │
│  │     └───────────────────┼──────────────────┘          │   │
│  │                         ▼                             │   │
│  │  ┌──────────────────────────────────────────────┐    │   │
│  │  │              API LAYER                        │    │   │
│  │  │  client.js (real fetch)    mock.js (mock)    │    │   │
│  │  └──────────────────────────────────────────────┘    │   │
│  └──────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
```

### Directory Structure

```
src/
├── models/                 # Data models and state factories
│   ├── User.js            # User entity
│   ├── AuthState.js       # Auth state machine
│   └── HealthStatus.js    # Health check result
│
├── services/              # Business logic / service layer
│   ├── AuthService.js     # Auth operations (login, logout, reset)
│   ├── HealthService.js   # Health check API
│   └── StorageService.js  # localStorage abstraction
│
├── viewmodels/            # State management + business logic
│   ├── AuthViewModel.js   # useAuthViewModel hook
│   └── HealthViewModel.js # useHealthViewModel hook
│
├── views/                 # Page-level UI components
│   ├── LoginView.jsx      # Login page
│   ├── DashboardView.jsx  # Dashboard page
│   └── PasswordResetView.jsx # Password reset flow
│
├── components/            # Reusable UI components
│   ├── HealthIndicator.jsx # Health status badge
│   └── LoadingScreen.jsx   # Loading spinner
│
├── hooks/                 # React context providers
│   └── useAuth.js         # AuthProvider + useAuth hook
│
├── api/                   # Low-level API clients
│   ├── client.js          # Real HTTP fetch client
│   └── mock.js            # Mock API for demo mode
│
├── styles/
│   └── index.css          # Material Design styles
│
├── App.jsx                # Router + route guards
├── main.jsx               # React entry point
└── config.js              # App configuration
```

### Layer Responsibilities

| Layer | Responsibility | Example |
|-------|---------------|---------|
| **Model** | Define data structures & state shapes | `User.js`, `AuthState.js` |
| **View** | Render UI, handle user input, display state | `LoginView.jsx` |
| **ViewModel** | Expose state + actions to Views | `useAuthViewModel()` |
| **Service** | Business logic, orchestrate API calls | `AuthService.login()` |
| **API** | Raw HTTP / mock data | `fetch()`, `mockAuthApi` |

---

## Features

- **Progressive Web App** — Installable, works offline, responsive design
- **Login Use Case** — Email/password auth with lockout protection (5 attempts → 15 min lock)
- **Password Reset** — Request and confirm password reset flows
- **Mock Mode** — Run without any backend using sample data
- **API Mode** — Connect to a real backend API
- **Health Checks** — Real-time connectivity monitoring with UI indicator
- **Material Design** — YellowGreen (#9ACD32) theme based on dashboard_basic2.html
- **90%+ Test Coverage** — Vitest + React Testing Library

---

## Quick Start

```bash
cd margin_iq
npm install
npm run dev
```

Open http://localhost:5173 and log in with:
- **Email:** `demo@marginiq.com`
- **Password:** `demo123`

---

## Testing

### Unit Tests (90%+ coverage)

```bash
# Run tests in watch mode
npm test

# Run tests once (CI)
npm run test:run

# Run with coverage report
npm run test:coverage
```

Coverage thresholds:
| Metric | Threshold |
|--------|-----------|
| Lines | 90% |
| Functions | 90% |
| Statements | 90% |
| Branches | 85% |

### Test Files

```
src/test/
├── setup.js              # Test environment setup
├── config.test.js        # Configuration tests
├── client.test.js        # Real API client tests
├── mock.test.js          # Mock API tests
├── useAuth.test.jsx      # Auth hook / ViewModel tests
├── LoginPage.test.jsx    # Login View tests
├── DashboardPage.test.jsx # Dashboard View tests
├── PasswordResetPage.test.jsx # Reset View tests
└── App.test.jsx          # Routing tests
```

---

## Configuration

All configuration is in `src/config.js`:

| Variable | Default | Description |
|----------|---------|-------------|
| `VITE_API_BASE_URL` | `''` | Backend API base URL |
| `VITE_MOCK_MODE` | `true` if no API URL | Enable mock data mode |
| `VITE_DEMO_EMAIL` | `demo@marginiq.com` | Demo login email |
| `VITE_DEMO_PASSWORD` | `demo123` | Demo login password |

### Run against a Backend API

```bash
VITE_API_BASE_URL=https://api.yourservice.com npm run dev
```

---

## Health Checks

The app includes a real-time health monitoring system:

- **HealthService** pings `/health` endpoint (or returns mock status)
- **HealthIndicator** component shows green/yellow/red status in the app bar
- **Auto-check** runs on app startup
- **Manual refresh** by clicking the indicator

### Expected Backend Health Endpoint

```http
GET /health

Response:
{
  "healthy": true,
  "status": "healthy",
  "message": "All systems operational",
  "version": "1.0.0"
}
```

---

## API Endpoints Expected (API Mode)

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/auth/login` | Authenticate user, return JWT |
| POST | `/auth/logout` | Invalidate session |
| POST | `/auth/refresh` | Refresh access token |
| POST | `/auth/password-reset/request` | Send reset email |
| POST | `/auth/password-reset/confirm` | Confirm reset with token |
| GET | `/auth/me` | Get current user |
| GET | `/health` | Health check status |

---

## Build for Production

```bash
npm run build
```

The `dist/` folder will contain the static files ready for deployment.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | React 18 + Vite |
| Routing | React Router DOM |
| State | MVVM (custom hooks) |
| Styling | Material Design 3 (custom CSS) |
| PWA | vite-plugin-pwa |
| Testing | Vitest + React Testing Library + jsdom |
| Coverage | @vitest/coverage-v8 |
