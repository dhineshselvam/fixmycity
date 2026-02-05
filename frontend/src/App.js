// src/App.js
import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext'; // Import AuthProvider and useAuth

import Login from './components/auth/Login';
import Register from './components/auth/Register';
import CitizenDashboard from './components/citizen/CitizenDashboard';
import IssueTracker from './components/citizen/IssueTracker';
import InteractiveMap from './components/citizen/InteractiveMap';
import Dashboard from './components/government/Dashboard';
import AdminDashboard from './components/admin/AdminDashboard';
import UserManagement from './components/admin/UserManagement';
import CreateGovernmentUser from './components/admin/CreateGovernmentUser';

import './App.css';

// ✅ CORRECTED ProtectedRoute Component
const ProtectedRoute = ({ children, allowedTypes }) => {
  // Use the live state from AuthContext, not stale localStorage data.
  const { isAuthenticated, user } = useAuth();

  if (!isAuthenticated) {
    // Redirect to login if the user is not authenticated.
    return <Navigate to="/login" />;
  }

  if (allowedTypes && !allowedTypes.includes(user.user_type)) {
    // If authenticated but not the right role, redirect to a default page or show an error.
    // For simplicity, we redirect to login, but you could have a dedicated "unauthorized" page.
    return <Navigate to="/login" />;
  }

  // If authenticated and has the correct role, render the component.
  return children;
};

function App() {
  return (
    // ✅ WRAP everything in AuthProvider
    <AuthProvider>
      <Router>
        <Routes>
          {/* Public Routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Citizen Routes */}
          <Route
            path="/citizen"
            element={
              <ProtectedRoute allowedTypes={['citizen']}>
                <CitizenDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/citizen/track"
            element={
              <ProtectedRoute allowedTypes={['citizen']}>
                <IssueTracker />
              </ProtectedRoute>
            }
          />
          <Route
            path="/citizen/map"
            element={
              <ProtectedRoute allowedTypes={['citizen']}>
                <InteractiveMap />
              </ProtectedRoute>
            }
          />

          {/* Government Routes - Admin can also access */}
          <Route
            path="/government"
            element={
              <ProtectedRoute allowedTypes={['government', 'admin']}>
                <Dashboard />
              </ProtectedRoute>
            }
          />

          {/* Admin Routes */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedTypes={['admin']}>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/users"
            element={
              <ProtectedRoute allowedTypes={['admin']}>
                <UserManagement />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/users/create"
            element={
              <ProtectedRoute allowedTypes={['admin']}>
                <CreateGovernmentUser />
              </ProtectedRoute>
            }
          />

          {/* Default Route */}
          <Route path="/" element={<Navigate to="/login" />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
