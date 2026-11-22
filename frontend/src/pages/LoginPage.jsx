import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { getAuthPrompt } from '../utils/authPrompt';
import { firebaseAuthErrorMessage } from '../utils/firebaseAuthError';

export default function LoginPage() {
  const location = useLocation();
  const [email, setEmail] = useState(location.state?.email || '');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { login, resetPassword } = useAuth();
  const navigate = useNavigate();
  const accessPrompt = getAuthPrompt(location.state?.from);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login(email, password);
      toast.success('Signed in.');
      const from = location.state?.from;
      navigate(from ? `${from.pathname || '/'}${from.search || ''}${from.hash || ''}` : '/', { replace: true });
    } catch (err) {
      setError(firebaseAuthErrorMessage(err, 'Could not sign in.'));
    } finally {
      setSubmitting(false);
    }
  }

  async function handlePasswordReset() {
    setError('');
    if (!email.trim()) {
      setError('Enter your email address first.');
      return;
    }
    try {
      await resetPassword(email);
      toast.success('If an account exists for that email, a password reset link is on its way.');
    } catch (err) {
      setError(firebaseAuthErrorMessage(err, 'Could not send a password reset email.'));
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-card">
        <div className="eyebrow">account</div>
        <h1>Sign in</h1>
        {location.state?.emailVerification && (
          <p className="form-hint">Check your inbox and verify your email before signing in.</p>
        )}
        {accessPrompt && (
          <div className="auth-context">
            <div className="auth-context-eyebrow">{accessPrompt.eyebrow}</div>
            <p className="auth-context-title">{accessPrompt.title}</p>
            <p className="auth-context-description">{accessPrompt.description}</p>
          </div>
        )}
        <form className="form" onSubmit={handleSubmit}>
          {error && <p className="form-error">{error}</p>}
          <div className="field">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <button className="form-hint" type="button" onClick={handlePasswordReset}>
              Forgot password?
            </button>
          </div>
          <div className="field">
            <label htmlFor="password">Password</label>
            <div className="password-input-wrap">
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button
                className="password-toggle"
                type="button"
                aria-controls="password"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                aria-pressed={showPassword}
                onClick={() => setShowPassword((visible) => !visible)}
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
          </div>
          <button className="btn btn-primary" type="submit" disabled={submitting}>
            {submitting ? 'signing in…' : 'sign in'}
          </button>
          <p className="form-hint">
            No account yet? <Link to="/register" state={location.state}>Create one</Link>
          </p>
        </form>
      </section>
    </main>
  );
}
