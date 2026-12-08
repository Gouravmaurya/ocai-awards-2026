import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const from = location.state?.from?.pathname
    ? `${location.state.from.pathname}${location.state.from.search || ''}`
    : null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !password) {
      setError('Please enter both your email address and password.');
      return;
    }

    setSubmitting(true);
    try {
      const loggedUser = await login(email.trim(), password);
      if (from) {
        navigate(from, { replace: true });
      } else if (loggedUser.role === 'admin') {
        navigate('/admin', { replace: true });
      } else {
        navigate('/my-nominations', { replace: true });
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Sign-in failed. Please check your credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = (demoEmail, demoPass) => {
    setEmail(demoEmail);
    setPassword(demoPass);
    setError('');
  };

  return (
    <div className="wrap section-pad">
      <div className="auth-split">
        <aside className="auth-aside">
          <h1 className="section-title" style={{ marginBottom: '0.85rem' }}>
            Sign in to OCAI Awards 2026
          </h1>
          <p style={{ margin: '0 0 2rem', color: 'var(--muted)', maxWidth: '44ch' }}>
            Submit nominations across up to two distinct award categories, track jury review status,
            or manage the 2026 cycle from the Admin Console.
          </p>

          <div className="form-panel" style={{ padding: '1.35rem' }}>
            <strong style={{ display: 'block', marginBottom: '0.35rem' }}>
              Sample Accounts (Fictional Data)
            </strong>
            <span style={{ color: 'var(--muted)', fontSize: '0.9rem' }}>
              Fill the login form with one click to explore either role:
            </span>
            <div className="demo-btn-row">
              <button
                type="button"
                className="btn btn-gold btn-sm"
                onClick={() => fillDemo('aarav.kulkarni@example.com', 'Password@123')}
              >
                Fill Customer Demo
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => fillDemo('admin@ocaiawards.com', 'Admin@2026')}
              >
                Fill Admin Demo
              </button>
            </div>
          </div>
        </aside>

        <div className="form-panel">
          <h2 style={{ margin: '0 0 0.35rem' }}>Account Sign In</h2>
          <p style={{ margin: '0 0 1.5rem', color: 'var(--muted)' }}>
            Enter your registered email and password below.
          </p>

          {error && <div className="alert-banner error">{error}</div>}

          <form onSubmit={handleSubmit} className="form-grid" noValidate>
            <div className="form-group full">
              <label htmlFor="login-email" className="form-label">
                Email address
              </label>
              <input
                id="login-email"
                type="email"
                className="input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
              />
            </div>

            <div className="form-group full">
              <label htmlFor="login-password" className="form-label">
                Password
              </label>
              <input
                id="login-password"
                type="password"
                className="input"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                required
              />
            </div>

            <div className="form-group full">
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                {submitting ? 'Signing in...' : 'Sign in'}
              </button>
            </div>
          </form>

          <p style={{ marginTop: '1.25rem', marginBottom: 0, color: 'var(--muted)', fontSize: '0.9375rem' }}>
            Need an account?{' '}
            <Link to="/register" style={{ color: 'var(--blue)', fontWeight: 600 }}>
              Register here
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
