import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

export default function PasswordResetView() {
  const [email, setEmail] = useState('');
  const [step, setStep] = useState<'request' | 'sent' | 'reset' | 'success'>('request');
  const [resetToken, setResetToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);

  const { requestPasswordReset, confirmPasswordReset } = useAuth();

  const handleRequest = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setIsSubmitting(true);
    try {
      await requestPasswordReset(email);
      setFormSuccess('If an account exists, a reset link has been sent.');
      setStep('sent');
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Request failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (newPassword !== confirmPassword) {
      setFormError('Passwords do not match.');
      return;
    }
    if (newPassword.length < 6) {
      setFormError('Password must be at least 6 characters.');
      return;
    }
    setIsSubmitting(true);
    try {
      await confirmPasswordReset(resetToken, newPassword);
      setFormSuccess('Password reset successful.');
      setStep('success');
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Reset failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-card" style={{ maxWidth: '420px' }}>
        <div className="login-brand">
          <div className="login-brand-icon">G</div>
          <h1 className="login-brand-title">Margin IQ</h1>
        </div>

        {step === 'request' && (
          <>
            <h2 className="login-subtitle" style={{ fontWeight: 600 }}>
              Reset your password
            </h2>
            <p className="form-help">
              Enter your email address and we'll send you a link to reset your password.
            </p>
            <form onSubmit={handleRequest} className="login-form" noValidate>
              <div className="form-group">
                <label htmlFor="reset-email" className="form-label">Email</label>
                <input
                  id="reset-email"
                  type="email"
                  className="form-input"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@company.com"
                  required
                />
              </div>
              {formError && (
                <div className="login-error" role="alert">
                  <span className="material-icons" style={{ fontSize: '18px' }}>error_outline</span>
                  {formError}
                </div>
              )}
              <button type="submit" className="login-submit-btn" disabled={isSubmitting}>
                {isSubmitting ? (
                  <><span className="spinner-sm" />Sending...</>
                ) : (
                  <><span className="material-icons" style={{ fontSize: '18px' }}>send</span>Send Reset Link</>
                )}
              </button>
            </form>
          </>
        )}

        {step === 'sent' && (
          <div className="reset-confirm">
            <span className="material-icons" style={{ fontSize: '48px', color: 'var(--md-success)' }}>mark_email_read</span>
            <h3 style={{ marginTop: '16px', fontWeight: 600 }}>Check your email</h3>
            <p style={{ color: 'var(--md-on-surface-variant)', marginTop: '8px' }}>
              {formSuccess}
            </p>
            <div style={{ marginTop: '24px', textAlign: 'left' }}>
              <label htmlFor="reset-token" className="form-label">Reset token (mock testing)</label>
              <input
                id="reset-token"
                type="text"
                className="form-input"
                value={resetToken}
                onChange={(e) => setResetToken(e.target.value)}
                placeholder="Paste reset token here"
              />
              <button
                className="login-submit-btn"
                style={{ marginTop: '12px' }}
                onClick={() => { if (resetToken) setStep('reset'); }}
                disabled={!resetToken}
              >
                Continue
              </button>
            </div>
            <Link to="/login" className="login-link" style={{ marginTop: '20px', display: 'inline-block' }}>
              Back to sign in
            </Link>
          </div>
        )}

        {step === 'reset' && (
          <>
            <h2 className="login-subtitle" style={{ fontWeight: 600 }}>
              Create new password
            </h2>
            <form onSubmit={handleReset} className="login-form" noValidate>
              <div className="form-group">
                <label htmlFor="new-password" className="form-label">New Password</label>
                <input
                  id="new-password"
                  type="password"
                  className="form-input"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Enter new password"
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="confirm-password" className="form-label">Confirm Password</label>
                <input
                  id="confirm-password"
                  type="password"
                  className="form-input"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm new password"
                  required
                />
              </div>
              {formError && (
                <div className="login-error" role="alert">
                  <span className="material-icons" style={{ fontSize: '18px' }}>error_outline</span>
                  {formError}
                </div>
              )}
              <button type="submit" className="login-submit-btn" disabled={isSubmitting}>
                {isSubmitting ? (
                  <><span className="spinner-sm" />Resetting...</>
                ) : (
                  <><span className="material-icons" style={{ fontSize: '18px' }}>lock_reset</span>Reset Password</>
                )}
              </button>
            </form>
          </>
        )}

        {step === 'success' && (
          <div className="reset-confirm">
            <span className="material-icons" style={{ fontSize: '48px', color: 'var(--md-success)' }}>check_circle</span>
            <h3 style={{ marginTop: '16px', fontWeight: 600 }}>Password updated</h3>
            <p style={{ color: 'var(--md-on-surface-variant)', marginTop: '8px' }}>
              Your password has been reset successfully.
            </p>
            <Link to="/login" className="login-submit-btn" style={{ marginTop: '24px', display: 'inline-flex' }}>
              <span className="material-icons" style={{ fontSize: '18px' }}>login</span>
              Sign In
            </Link>
          </div>
        )}

        {step !== 'success' && step !== 'sent' && (
          <div className="login-links">
            <Link to="/login" className="login-link">
              <span className="material-icons" style={{ fontSize: '16px' }}>arrow_back</span>
              Back to sign in
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
