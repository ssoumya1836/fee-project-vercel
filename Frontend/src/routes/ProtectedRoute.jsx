

import React from 'react';
import { useLocation, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children }) {
  const { isAuthenticated, demoLogin } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return (
      <div id="main-content" style={{ textAlign: 'center', padding: '100px 20px', minHeight: '75vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{
          maxWidth: 480,
          width: '100%',
          background: 'var(--card)',
          border: '1px solid var(--border-accent)',
          borderRadius: 16,
          padding: '40px 32px',
          boxShadow: '0 20px 50px rgba(0,0,0,0.6)'
        }}>
          <div style={{ fontSize: 52, marginBottom: 16 }}>🔒</div>
          <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 32, color: '#fff', marginBottom: 12 }}>
            Authentication Required
          </h2>
          <p style={{ color: 'var(--muted)', fontSize: 14, lineHeight: 1.6, marginBottom: 24 }}>
            This member page requires an authenticated account. Sign in to view your itinerary, booked tickets, stays, and personal notes.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <Link
              to="/login"
              state={{ from: location }}
              className="btn btn-primary"
              style={{ justifyContent: 'center', padding: '14px' }}
            >
              Sign In to Your Account →
            </Link>

            <button
              type="button"
              className="btn btn-outline"
              onClick={() => demoLogin('student')}
              style={{ justifyContent: 'center', borderColor: 'var(--accent)', color: 'var(--accent)' }}
            >
              🎓 Quick 1-Click Demo Login
            </button>
          </div>

          <div style={{ marginTop: 20, fontSize: 13, color: 'var(--muted)' }}>
            New to NEXUS? <Link to="/register" style={{ color: 'var(--accent)', textDecoration: 'underline' }}>Create Account</Link>
          </div>
        </div>
      </div>
    );
  }

  return children;
}
