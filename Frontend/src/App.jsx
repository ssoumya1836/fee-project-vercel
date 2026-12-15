// =========================================================
// APPLICATION ROOT: App
// Demonstrates:
// 1. Context Provider Composition (AuthProvider, SavedEventsProvider)
// 2. CSS Architecture & Stylesheets importing
// 3. React Router SPA Integration
// =========================================================

import React from 'react';
import AppRoutes from './routes/AppRoutes';
import { AuthProvider } from './context/AuthContext';
import { SavedEventsProvider } from './context/SavedEventsContext';

// Import Global & Component Styles
import './styles/main.css';
import './styles/components.css';

export default function App() {
  return (
    <AuthProvider>
      <SavedEventsProvider>
        <AppRoutes />
      </SavedEventsProvider>
    </AuthProvider>
  );
}
