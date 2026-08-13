import { useState, useEffect, type FormEvent } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { CONFIG } from '../config';

export default function LoginView() {
  const [email, setEmail] = useState(CONFIG.DEMO_EMAIL);
  const [password, setPassword] = useState(CONFIG.DEMO_PASSWORD);
  const [showPassword, setShowPassword] = useState(false);

  const { login, error, clearError, isLoading, isAuthenticated, isLocked } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (isAuthenticated) {
      const from = (location.state as { from?: { pathname: string } } | null)?.from?.pathname || '/dashboard';
      navigate(from, { replace: true });
    }
  }, [isAuthenticated, navigate, location]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (isLocked || isLoading) return;

    clearError();

    try {
      await login(email, password);
    } catch {
      // Error is already set in ViewModel; View just displays it
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-brand">
          <div className="login-brand-icon">G</div>
          <h1 className="login-brand-title">Margin IQ</h1>
        </div>

        <p className="login-subtitle">
          {CONFIG.MOCK_MODE ? 'Demo Mode — Real-time margin intelligence' : 'Sign in to your account'}
        </p>

        {CONFIG.MOCK_MODE && (
          <div className="mock-badge">
            <span className="material-icons" style={{ fontSize: '14px' }}>info</span>
            Mock mode — no backend required
          </div>
        )}

        <form onSubmit={handleSubmit} className="login-form" noValidate>
          <div className="form-group">
            <label htmlFor="email" className="form-label">Email</label>
            <input
              id="email"
              type="email"
              className="form-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@company.com"
              autoComplete="email"
              required
              disabled={isLocked}
            />
          </div>

          <div className="form-group">
            <label htmlFor="password" className="form-label">Password</label>
            <div className="password-wrapper">
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                className="form-input"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                autoComplete="current-password"
                required
                disabled={isLocked}
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword((s) => !s)}
                tabIndex={-1}
              >
                <span className="material-icons" style={{ fontSize: '20px' }}>
                  {showPassword ? 'visibility_off' : 'visibility'}
                </span>
              </button>
            </div>
          </div>

          {error && (
            <div className="login-error" role="alert">
              <span className="material-icons" style={{ fontSize: '18px' }}>error_outline</span>
              {error}
            </div>
          )}

          {isLocked && (
            <div className="login-error" role="alert">
              <span className="material-icons" style={{ fontSize: '18px' }}>lock</span>
              Account temporarily locked.
            </div>
          )}

          <button
            type="submit"
            className="login-submit-btn"
            disabled={isLoading || isLocked}
          >
            {isLoading ? (
              <>
                <span className="spinner-sm" />
                Signing in...
              </>
            ) : (
              <>
                <span className="material-icons" style={{ fontSize: '18px' }}>login</span>
                Sign In
              </>
            )}
          </button>
        </form>

        <div className="login-links">
          <a href="/password-reset" className="login-link">
            Forgot password?
          </a>
        </div>

        {CONFIG.MOCK_MODE && (
          <div className="demo-hint">
            <p><strong>Demo credentials:</strong></p>
            <p>Email: {CONFIG.DEMO_EMAIL}</p>
            <p>Password: {CONFIG.DEMO_PASSWORD}</p>
          </div>
        )}
      </div>
    </div>
  );
}
