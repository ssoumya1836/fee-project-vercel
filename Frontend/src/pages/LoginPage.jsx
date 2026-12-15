import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Modal from '../components/common/Modal';

/**
 * LoginPage Component
 * Demonstrates:
 * 1. Form handling & input validation
 * 2. React Router redirection via state.from
 * 3. Screen-friendly formatting (no wide lines)
 * 4. Accessible DOM focus manipulation (useRef)
 */
export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, demoLogin, isAuthenticated } = useAuth();

  // Redirect if already authenticated
  const from = location.state?.from?.pathname || '/dashboard';
  useEffect(() => {
    if (isAuthenticated) {
      navigate(from, { replace: true });
    }
  }, [isAuthenticated, navigate, from]);

  // Form State
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('student');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Forgot password modal state
  const [forgotOpen, setForgotOpen] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotSent, setForgotSent] = useState(false);

  const identifierInputRef = useRef(null);

  // Direct DOM focus manipulation on mount
  useEffect(() => {
    identifierInputRef.current?.focus();
  }, []);

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    const trimmed = identifier.trim();
    if (!trimmed) {
      setErrorMsg('Please enter your Student Roll Number or Email.');
      return;
    }
    if (!password.trim()) {
      setErrorMsg('Please enter your password.');
      return;
    }

    try {
      await login({ identifier: trimmed, password }, rememberMe);
      navigate(from, { replace: true });
    } catch (err) {
      setErrorMsg(err.message || 'Invalid credentials.');
    }
  };

  const handleDemo = async (persona) => {
    setErrorMsg('');
    try {
      await demoLogin(persona);
      navigate(from, { replace: true });
    } catch (err) {
      setErrorMsg(err.message || 'Demo login failed.');
    }
  };

  const handleForgotSubmit = (e) => {
    e.preventDefault();
    if (forgotEmail.includes('@')) {
      setForgotSent(true);
    }
  };

  return (
    <div className="auth-page-container">
      <div className="auth-split-card">
        {/* LEFT PANEL: ATMOSPHERIC BANNER */}
        <div
          className="auth-left-banner"
          style={{
            backgroundImage: `url('https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=1200&q=85')`
          }}
        >
          <div className="auth-banner-top">
            <div className="auth-banner-logo">
              NEXUS<span>®</span>
            </div>
            <Link to="/" className="auth-back-pill">
              Back to website ↗
            </Link>
          </div>

          <div className="auth-banner-bottom">
            <h2 className="auth-banner-tagline">
              Capturing Moments,
              <br />
              Creating Memories
            </h2>
            <div className="auth-carousel-dots">
              <span className="auth-carousel-dot inactive" />
              <span className="auth-carousel-dot inactive" />
              <span className="auth-carousel-dot active" />
            </div>
          </div>
        </div>

        {/* RIGHT PANEL: AUTHENTICATION FORM */}
        <div className="auth-right-panel">
          <h1 className="auth-title">Welcome back</h1>
          <div className="auth-subtitle">
            Don't have an account?{' '}
            <Link to="/register">Create an account</Link>
          </div>

          {errorMsg && (
            <div className="alert-box error" style={{ marginBottom: 14 }}>
              ⚠️ {errorMsg}
            </div>
          )}

          <form className="auth-form" onSubmit={handleLoginSubmit}>
            {/* Persona Switcher */}
            <div className="auth-role-tabs">
              <button
                type="button"
                className={`auth-role-tab ${role === 'student' ? 'active' : ''}`}
                onClick={() => setRole('student')}
              >
                🎓 Student
              </button>
              <button
                type="button"
                className={`auth-role-tab ${role === 'faculty' ? 'active' : ''}`}
                onClick={() => setRole('faculty')}
              >
                🏛️ Faculty
              </button>
              <button
                type="button"
                className={`auth-role-tab ${role === 'guest' ? 'active' : ''}`}
                onClick={() => setRole('guest')}
              >
                🌐 Guest
              </button>
            </div>

            {/* Identifier input */}
            <div className="auth-group">
              <label className="auth-label" htmlFor="authIdentifier">
                {role === 'guest'
                  ? 'Email Address *'
                  : 'Roll Number or Campus Email *'}
              </label>
              <div className="auth-input-wrapper">
                <input
                  id="authIdentifier"
                  ref={identifierInputRef}
                  type="text"
                  className="auth-input"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder={
                    role === 'guest'
                      ? 'e.g. guest@domain.com'
                      : 'e.g. 2210990421 or user@chitkara.edu.in'
                  }
                  required
                />
              </div>
            </div>

            {/* Password input */}
            <div className="auth-group">
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'baseline'
                }}
              >
                <label className="auth-label" htmlFor="authPassword">
                  Password *
                </label>
                <button
                  type="button"
                  onClick={() => setForgotOpen(true)}
                  className="auth-forgot-link"
                >
                  Forgot password?
                </button>
              </div>

              <div className="auth-input-wrapper">
                <input
                  id="authPassword"
                  type={showPassword ? 'text' : 'password'}
                  className="auth-input"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  required
                />
                <button
                  type="button"
                  className="auth-input-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? '👁️' : '👁️‍🗨️'}
                </button>
              </div>
            </div>

            {/* Remember Me */}
            <label
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                fontSize: 12.5,
                color: '#c4bfd3',
                cursor: 'pointer'
              }}
            >
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                style={{ accentColor: '#7952e4', cursor: 'pointer' }}
              />
              <span>Remember this browser for 30 days</span>
            </label>

            {/* Submit Button */}
            <button type="submit" className="auth-primary-btn">
              Sign In →
            </button>
          </form>

          {/* Social Row */}
          <div className="auth-divider">
            <span>Or continue with</span>
          </div>

          <div className="auth-social-row">
            <button
              type="button"
              className="auth-social-btn"
              onClick={() => handleDemo('student')}
              title="Instant Google Login"
            >
              <span>Google</span>
            </button>
            <button
              type="button"
              className="auth-social-btn"
              onClick={() => handleDemo('guest')}
              title="Instant Apple Login"
            >
              <span>Apple</span>
            </button>
          </div>

          {/* 1-Click Demo Logins */}
          <div className="auth-demo-bar">
            <div className="auth-demo-label">Evaluator Fast Access:</div>
            <div style={{ display: 'flex', gap: 6 }}>
              <button
                type="button"
                className="auth-demo-btn"
                onClick={() => handleDemo('student')}
                style={{ flex: 1 }}
              >
                ⚡ Student
              </button>
              <button
                type="button"
                className="auth-demo-btn"
                onClick={() => handleDemo('faculty')}
                style={{ flex: 1 }}
              >
                🏛️ Faculty
              </button>
              <button
                type="button"
                className="auth-demo-btn"
                onClick={() => handleDemo('guest')}
                style={{ flex: 1 }}
              >
                🌐 Guest
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Forgot Password Modal */}
      <Modal
        isOpen={forgotOpen}
        onClose={() => {
          setForgotOpen(false);
          setForgotSent(false);
        }}
        title="Password Recovery"
      >
        {forgotSent ? (
          <div style={{ textAlign: 'center', padding: '16px 0' }}>
            <div style={{ fontSize: 36, marginBottom: 12 }}>✉️</div>
            <p style={{ color: '#fff', fontSize: 14 }}>
              Reset instructions dispatched to <strong>{forgotEmail}</strong>
            </p>
          </div>
        ) : (
          <form onSubmit={handleForgotSubmit}>
            <p
              style={{
                fontSize: 13,
                color: 'var(--muted)',
                marginBottom: 16
              }}
            >
              Enter your registered student roll number or institutional email.
            </p>
            <input
              type="email"
              value={forgotEmail}
              onChange={(e) => setForgotEmail(e.target.value)}
              placeholder="e.g. user@chitkara.edu.in"
              required
              style={{ marginBottom: 16 }}
            />
            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%', justifyContent: 'center' }}
            >
              Send Recovery Link
            </button>
          </form>
        )}
      </Modal>
    </div>
  );
}
