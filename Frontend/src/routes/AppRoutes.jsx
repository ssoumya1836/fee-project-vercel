import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

import RootLayout from '../components/layout/RootLayout';
import HomePage from '../pages/HomePage';
import OnCampusPage from '../pages/OnCampusPage';
import OffCampusPage from '../pages/OffCampusPage';
import EventDetailPage from '../pages/EventDetailPage';
import HotelsPage from '../pages/HotelsPage';
import HotelDetailPage from '../pages/HotelDetailPage';
import LoginPage from '../pages/LoginPage';
import RegisterPage from '../pages/RegisterPage';
import DashboardPage from '../pages/DashboardPage';
import MySchedulePage from '../pages/MySchedulePage';
import NotFoundPage from '../pages/NotFoundPage';
import ProtectedRoute from './ProtectedRoute';

/**
 * AppRoutes Component
 * Demonstrates:
 * 1. Multi-page SPA route configuration
 * 2. Protected routes with redirect guards
 * 3. Catch-all 404 routing
 */
export default function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Persistent Root Layout Wrapper */}
        <Route path="/" element={<RootLayout />}>
          {/* Index Route: Home */}
          <Route index element={<HomePage />} />

          {/* Event Pages */}
          <Route path="on-campus" element={<OnCampusPage />} />
          <Route path="off-campus" element={<OffCampusPage />} />
          <Route path="events/:id" element={<EventDetailPage />} />

          {/* Hotel Management Pages */}
          <Route path="hotels" element={<HotelsPage />} />
          <Route path="hotels/:id" element={<HotelDetailPage />} />

          {/* Campus Spaces (Redirected) */}
          <Route path="campus" element={<Navigate to="/" replace />} />

          {/* Authentication Pages */}
          <Route path="login" element={<LoginPage />} />
          <Route path="register" element={<RegisterPage />} />

          {/* Protected Member Routes */}
          <Route
            path="dashboard"
            element={
              <ProtectedRoute>
                <DashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="my-schedule"
            element={
              <ProtectedRoute>
                <MySchedulePage />
              </ProtectedRoute>
            }
          />

          {/* 404 Catch-All Route */}
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
