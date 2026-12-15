// =========================================================
// COMPONENT: Footer
// Demonstrates: Semantic HTML5 (<footer>), Reusable UI, Flexbox
// =========================================================

import React from 'react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="footer" role="contentinfo">
      <div>
        <span>© 2026 NEXUS · All rights reserved</span>
        <span style={{ margin: '0 8px', color: 'var(--border-2)' }}>|</span>
        <span>Built with React 19, Vite & React Router</span>
      </div>

      <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
        <Link to="/on-campus">On Campus</Link>
        <Link to="/off-campus">Off Campus</Link>
        <span>Made for the campus that never stops</span>
      </div>
    </footer>
  );
}
