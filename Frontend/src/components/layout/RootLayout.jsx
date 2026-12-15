import React from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from '../common/Navbar';
import Footer from '../common/Footer';
import DomInspectorBar from '../common/DomInspectorBar';

/**
 * RootLayout Component
 * Demonstrates:
 * 1. Persistent SPA shell (Navbar, Outlet, Footer)
 * 2. Keyboard accessibility skip link
 * 3. Global DOM inspector mount
 * 4. Screen-friendly formatting
 */
export default function RootLayout() {
  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column'
      }}
    >
      {/* Keyboard Accessibility Skip Link */}
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      {/* Top DOM Scroll Progress & Floating Inspector */}
      <DomInspectorBar />

      {/* Persistent Navigation */}
      <Navbar />

      {/* Main Content Render Target */}
      <main id="main-content" style={{ flex: 1 }}>
        <Outlet />
      </main>

      {/* Persistent Footer */}
      <Footer />
    </div>
  );
}
