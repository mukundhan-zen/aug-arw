import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import CarrierListPage from './pages/CarrierListPage';
import CarrierProductsPage from './pages/CarrierProductsPage';
import MYGARatesPage from './pages/MYGARatesPage';
import AnnuitySearchPage from './pages/AnnuitySearchPage';
import AnnuityDetailsPage from './pages/AnnuityDetailsPage';
import AICopilotPage from './pages/AICopilotPage';
import './index.css';

const App: React.FC = () => {
  return (
    <AuthProvider>
      <Router>
        <div className="min-h-screen" style={{ backgroundColor: 'var(--bg-primary)' }}>
          <Routes>
            {/* Public routes */}
            <Route path="/login" element={<LoginPage />} />
            
            {/* Protected routes */}
            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <Layout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Navigate to="/dashboard" replace />} />
              <Route path="dashboard" element={<DashboardPage />} />
              <Route path="carriers" element={<CarrierListPage />} />
              <Route path="carrier-products/:carrierCode" element={<CarrierProductsPage />} />
              <Route path="myga-rates" element={<MYGARatesPage />} />
              <Route path="annuity-search" element={<AnnuitySearchPage />} />
              <Route path="annuity-details" element={<AnnuityDetailsPage />} />
              <Route path="annuity-details/:carrierCode" element={<AnnuityDetailsPage />} />
              <Route path="ai-copilot" element={<AICopilotPage />} />
            </Route>
            
            {/* Catch all route */}
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
};

export default App;
