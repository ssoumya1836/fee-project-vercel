import React, { useState } from 'react';
import { NavLink, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

/**
 * Navbar Component
 * Demonstrates:
 * 1. Semantic HTML5 (<nav>, <header>)
 * 2. React Router NavLink for active route highlighting
 * 3. Responsive mobile drawer & hamburger menu state (useState)
 * 4. Global Auth state integration (AuthContext)
 * 5. Screen-friendly formatting (no wide lines)
 */
export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, isAuthenticated, isUniversityMember, logout } = useAuth();

  const toggleMobile = () => setMobileOpen((prev) => !prev);
  const closeMobile = () => setMobileOpen(false);

  return (
    <header>
      <nav className="navbar" aria-label="Main Navigation">
        {/* Brand Logo */}
        <Link
          to="/"
          className="logo"
          onClick={closeMobile}
          aria-label="NEXUS Home"
        >
          NEXUS<span>®</span>
        </Link>

        {/* Desktop Navigation Links */}
        <div className="nav-links">
          <NavLink
            to="/"
            className={({ isActive }) =>
              `nav-link ${isActive ? 'active' : ''}`
            }
            end
          >
            Home
          </NavLink>

          <NavLink
            to="/on-campus"
            className={({ isActive }) =>
              `nav-link ${isActive ? 'active' : ''}`
            }
          >
            On Campus{' '}
            {!isUniversityMember && (
              <span style={{ fontSize: 10, opacity: 0.7 }}>🔒</span>
            )}
          </NavLink>

          <NavLink
            to="/off-campus"
            className={({ isActive }) =>
              `nav-link ${isActive ? 'active' : ''}`
            }
          >
            Off Campus
          </NavLink>

          <NavLink
            to="/hotels"
            className={({ isActive }) =>
              `nav-link ${isActive ? 'active' : ''}`
            }
          >
            Hotels &amp; Stays
          </NavLink>

          <NavLink
            to="/dashboard"
            className={({ isActive }) =>
              `nav-link ${isActive ? 'active' : ''}`
            }
          >
            My Dashboard
          </NavLink>
        </div>

        {/* Right Actions: Auth & Mobile Menu Toggle */}
        <div className="nav-actions">
          {isAuthenticated ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <Link
                to="/dashboard"
                className="nav-auth-btn authenticated"
                title="Open Member Dashboard"
              >
                <span
                  style={{
                    width: 6,
                    height: 6,
                    borderRadius: '50%',
                    background: 'var(--green)'
                  }}
                />
                {user?.name ? user.name.split(' ')[0] : 'Profile'}
              </Link>
              <button
                className="btn btn-sm btn-outline"
                onClick={logout}
                title="Log Out"
                style={{ padding: '6px 12px', fontSize: 11 }}
              >
                Log Out
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Link
                to="/login"
                className="nav-auth-btn"
                title="Sign in to your account"
              >
                🔑 Sign In
              </Link>
              <Link
                to="/register"
                className="btn btn-sm btn-primary"
                title="Create a new student or guest account"
                style={{ padding: '7px 14px', fontSize: 12 }}
              >
                Create Account
              </Link>
            </div>
          )}

          <button
            className="mobile-menu-toggle"
            onClick={toggleMobile}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? '✕' : '☰'}
          </button>
        </div>
      </nav>

      {/* Mobile Drawer Navigation */}
      {mobileOpen && (
        <div className="mobile-drawer" role="menu">
          <NavLink to="/" className="nav-link" onClick={closeMobile} end>
            🏠 Home
          </NavLink>
          <NavLink to="/on-campus" className="nav-link" onClick={closeMobile}>
            🏛️ On Campus {!isUniversityMember && '(Login Gate)'}
          </NavLink>
          <NavLink to="/off-campus" className="nav-link" onClick={closeMobile}>
            🌆 Off Campus Events
          </NavLink>
          <NavLink to="/hotels" className="nav-link" onClick={closeMobile}>
            🏨 Hotels &amp; Stays
          </NavLink>
          <NavLink to="/dashboard" className="nav-link" onClick={closeMobile}>
            📊 My Dashboard
          </NavLink>

          {isAuthenticated ? (
            <button
              className="btn btn-outline"
              onClick={() => {
                logout();
                closeMobile();
              }}
              style={{ width: '100%', marginTop: 12, justifyContent: 'center' }}
            >
              Log Out
            </button>
          ) : (
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: 8,
                marginTop: 12
              }}
            >
              <Link
                to="/login"
                className="btn btn-outline"
                onClick={closeMobile}
                style={{ justifyContent: 'center' }}
              >
                🔑 Sign In
              </Link>
              <Link
                to="/register"
                className="btn btn-primary"
                onClick={closeMobile}
                style={{ justifyContent: 'center' }}
              >
                Create Account
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
