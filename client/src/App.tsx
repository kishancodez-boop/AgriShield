import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/auth/ProtectedRoute';
import MainLayout from './layouts/MainLayout';
import HomePage from './pages/HomePage';
import AdvisoryPage from './pages/AdvisoryPage';
import ImageAnalyzerPage from './pages/ImageAnalyzerPage';
import PesticideSafetyPage from './pages/PesticideSafetyPage';
import PesticideModulePage from './pages/PesticideModulePage';
import OrganicPage from './pages/OrganicPage';
import SoilTestPage from './pages/SoilTestPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';

const App: React.FC = () => {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<MainLayout />}>
            <Route index element={<HomePage />} />
            <Route path="advisory" element={<AdvisoryPage />} />
            <Route path="image-analyzer" element={<ImageAnalyzerPage />} />
            <Route path="pesticides" element={<PesticideSafetyPage />} />
            <Route path="pesticides/:moduleSlug" element={<PesticideModulePage />} />
            <Route path="organic" element={<OrganicPage />} />
            <Route path="soil-test" element={<SoilTestPage />} />
            <Route path="login" element={<LoginPage />} />
            <Route path="register" element={<RegisterPage />} />
            <Route
              path="dashboard"
              element={
                <ProtectedRoute>
                  <DashboardPage />
                </ProtectedRoute>
              }
            />
            <Route path="*" element={<HomePage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
};

export default App;
