import React from 'react';
import { Link } from 'react-router-dom';

/**
 * NotFoundPage Component
 * Demonstrates:
 * 1. 404 Catch-All handling in React Router
 * 2. Screen-friendly formatting
 */
export default function NotFoundPage() {
  return (
    <div
      className="lab-container"
      style={{
        textAlign: 'center',
        padding: '120px 20px'
      }}
    >
      <div
        style={{
          fontFamily: 'var(--font-serif)',
          fontSize: 'clamp(80px, 14vw, 160px)',
          color: 'var(--accent)',
          lineHeight: 1,
          marginBottom: 16
        }}
      >
        404
      </div>

      <h1
        style={{
          fontFamily: 'var(--font-serif)',
          fontSize: 36,
          color: '#fff',
          marginBottom: 12
        }}
      >
        Out of Campus Bounds
      </h1>

      <p
        style={{
          color: 'var(--muted)',
          fontSize: 15,
          maxWidth: 500,
          margin: '0 auto 32px',
          lineHeight: 1.6
        }}
      >
        The page you are looking for does not exist on NEXUS or may have been relocated.
      </p>

      <div
        style={{
          display: 'flex',
          gap: 12,
          justifyContent: 'center',
          flexWrap: 'wrap'
        }}
      >
        <Link to="/" className="btn btn-primary">
          Return to Home
        </Link>
        <Link to="/on-campus" className="btn btn-outline">
          Explore On Campus
        </Link>
        <Link to="/off-campus" className="btn btn-outline">
          Explore Off Campus
        </Link>
        <Link to="/hotels" className="btn btn-outline">
          Partner Stays
        </Link>
      </div>
    </div>
  );
}
