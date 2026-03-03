import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { HelmetProvider } from 'react-helmet-async';
import { AuthProvider, useAuth } from './context/AuthContext';
import './index.css';

// Layout
import Layout from './components/layout/Layout';

// Auth Pages
import Login from './pages/Login';
import Signup from './pages/Signup';
import OAuth2RedirectHandler from './pages/OAuth2RedirectHandler';
import OAuth2RoleSelection from './pages/OAuth2RoleSelection';

// Main Pages
import Home from './pages/Home';
import Dashboard from './pages/Dashboard';
import Pets from './pages/Pets';
import Flyers from './pages/Flyers';
import FlyerDetail from './pages/FlyerDetail';
import Clinics from './pages/Clinics';
import ClinicDetail from './pages/ClinicDetail';
import RegisterClinic from './pages/RegisterClinic';
import EditClinic from './pages/EditClinic';
import ClinicStatistics from './pages/ClinicStatistics';
import Adoptions from './pages/Adoptions';
import Donations from './pages/Donations';
import DonationSuccess from './pages/DonationSuccess';
import DonationFailure from './pages/DonationFailure';
import DonationPending from './pages/DonationPending';
import Profile from './pages/Profile';
import Notifications from './pages/Notifications';
import ComponentShowcase from './pages/ComponentShowcase';

// Protected Route Component
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  
  if (loading) {
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>;
  }
  
  return isAuthenticated ? children : <Navigate to="/login" />;
};

function AppRoutes() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/oauth2/redirect" element={<OAuth2RedirectHandler />} />
      <Route path="/oauth2/role-selection" element={<OAuth2RoleSelection />} />
      <Route path="/showcase" element={<ComponentShowcase />} />
      <Route path="/donations/success" element={<DonationSuccess />} />
      <Route path="/donations/failure" element={<DonationFailure />} />
      <Route path="/donations/pending" element={<DonationPending />} />
      <Route path="/" element={<Home />} />

      {/* Protected Routes */}
      <Route element={<Layout />}>
        <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
        <Route path="/pets" element={<ProtectedRoute><Pets /></ProtectedRoute>} />
        <Route path="/flyers" element={<ProtectedRoute><Flyers /></ProtectedRoute>} />
        <Route path="/flyers/:id" element={<ProtectedRoute><FlyerDetail /></ProtectedRoute>} />
        <Route path="/clinics" element={<ProtectedRoute><Clinics /></ProtectedRoute>} />
        <Route path="/clinics/register" element={<ProtectedRoute><RegisterClinic /></ProtectedRoute>} />
        <Route path="/clinics/:id" element={<ProtectedRoute><ClinicDetail /></ProtectedRoute>} />
        <Route path="/clinics/:id/edit" element={<ProtectedRoute><EditClinic /></ProtectedRoute>} />
        <Route path="/clinics/:id/statistics" element={<ProtectedRoute><ClinicStatistics /></ProtectedRoute>} />
        <Route path="/adoptions" element={<ProtectedRoute><Adoptions /></ProtectedRoute>} />
        <Route path="/donations" element={<ProtectedRoute><Donations /></ProtectedRoute>} />
        <Route path="/notifications" element={<ProtectedRoute><Notifications /></ProtectedRoute>} />
        <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
      </Route>
    </Routes>
  );
}

function App() {
  return (
    <HelmetProvider>
      <AuthProvider>
        <Router>
          <AppRoutes />
          <Toaster 
            position="top-right"
            toastOptions={{
              duration: 4000,
              style: {
                background: '#363636',
                color: '#fff',
              },
              success: {
                duration: 3000,
                iconTheme: {
                  primary: '#10b981',
                  secondary: '#fff',
                },
              },
              error: {
                duration: 4000,
                iconTheme: {
                  primary: '#ef4444',
                  secondary: '#fff',
                },
              },
            }}
          />
        </Router>
      </AuthProvider>
    </HelmetProvider>
  );
}

export default App;
