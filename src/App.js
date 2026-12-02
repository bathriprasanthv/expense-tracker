import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext';
import AppLayout from './components/Layout/AppLayout';
import PublicLayout from './components/Layout/PublicLayout';
import LandingPage from './pages/Landing/LandingPage';
import Dashboard from './pages/Dashboard/Dashboard';
import AssetsPage from './pages/Assets/AssetsPage';
import IncomeExpensesPage from './pages/IncomeExpenses/IncomeExpensesPage';
import SavingsPage from './pages/Savings/SavingsPage';
import InsuranceLoansPage from './pages/InsuranceLoans/InsuranceLoansPage';
import AiInsightsPage from './pages/AiInsights/AiInsightsPage';
import InvestmentsPage from './pages/Investments/InvestmentsPage';
import InvestmentDetailsPage from './pages/InvestmentDetails/InvestmentDetailsPage';
import ReportsPage from './pages/Reports/ReportsPage';
import ProfilePage from './pages/Profile/ProfilePage';
import AboutPage from './pages/About/AboutPage';
import LoginPage from './pages/Login/LoginPage';
import './App.css';

function ProtectedRoute({ children }) {
  const { isAuthenticated } = useApp();
  const location = useLocation();
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }
  return <AppLayout>{children}</AppLayout>;
}

function HomeRoute() {
  const { isAuthenticated } = useApp();
  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }
  return (
    <PublicLayout>
      <LandingPage />
    </PublicLayout>
  );
}

function PublicOrAppAbout() {
  const { isAuthenticated } = useApp();
  if (isAuthenticated) {
    return (
      <AppLayout>
        <AboutPage />
      </AppLayout>
    );
  }
  return (
    <PublicLayout>
      <AboutPage />
    </PublicLayout>
  );
}

function LoginRoute() {
  const { isAuthenticated } = useApp();
  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }
  return (
    <PublicLayout>
      <LoginPage />
    </PublicLayout>
  );
}

const ROUTE_PAGE_TITLES = {
  '/': 'Digital Asset Tracker – Wealth & AI Platform',
  '/home': 'Home · Digital Asset Tracker',
  '/dashboard': 'Dashboard · Digital Asset Tracker',
  '/income-expenses': 'Income & Expenses · Digital Asset Tracker',
  '/savings': 'Savings & Emergency Fund · Digital Asset Tracker',
  '/assets': 'My Assets · Digital Asset Tracker',
  '/investments': 'Investment Recommendations · Digital Asset Tracker',
  '/insurance-loans': 'Insurance & Loans · Digital Asset Tracker',
  '/ai-insights': 'AI Advisor · Digital Asset Tracker',
  '/reports': 'Reports · Digital Asset Tracker',
  '/profile': 'Profile & Settings · Digital Asset Tracker',
  '/about': 'About · Digital Asset Tracker',
  '/login': 'Sign In · Digital Asset Tracker',
};

function PageTitleManager() {
  const location = useLocation();
  useEffect(() => {
    const title = ROUTE_PAGE_TITLES[location.pathname] || 'Digital Asset Tracker – Wealth & AI Platform';
    document.title = title;
  }, [location.pathname]);
  return null;
}

function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <PageTitleManager />
        <Routes>
          <Route path="/" element={<HomeRoute />} />
          <Route path="/login" element={<LoginRoute />} />
          <Route path="/about" element={<PublicOrAppAbout />} />

          <Route
            path="/home"
            element={
              <ProtectedRoute>
                <LandingPage isOverviewMode />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/assets"
            element={
              <ProtectedRoute>
                <AssetsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/income-expenses"
            element={
              <ProtectedRoute>
                <IncomeExpensesPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/savings"
            element={
              <ProtectedRoute>
                <SavingsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/insurance-loans"
            element={
              <ProtectedRoute>
                <InsuranceLoansPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/ai-insights"
            element={
              <ProtectedRoute>
                <AiInsightsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/investments"
            element={
              <ProtectedRoute>
                <InvestmentsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/investment/:type"
            element={
              <ProtectedRoute>
                <InvestmentDetailsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/reports"
            element={
              <ProtectedRoute>
                <ReportsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <ProfilePage />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AppProvider>
  );
}

export default App;
