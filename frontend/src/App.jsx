import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import Dashboard from './components/Dashboard';
import ApplicationDetail from './components/ApplicationDetail';
import ApplicationForm from './components/ApplicationForm';
import ModelSpec from './components/ModelSpec';
import Login from './pages/Login';
import ApplicantPortal from './pages/ApplicantPortal';

function LoadingScreen() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-ledger-bg">
      <div className="w-5 h-5 border-2 border-ink-primary/20 border-t-accent rounded-full animate-spin" />
    </div>
  );
}

function ProtectedRoute({ children, allowedRoles }) {
  const { user, isAuthenticated, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <LoadingScreen />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user?.role)) {
    return <Navigate to={user?.role === 'loan_officer' ? '/dashboard' : '/portal'} replace />;
  }

  return children;
}

function RootRedirect() {
  const { user, isAuthenticated, loading } = useAuth();

  if (loading) {
    return <LoadingScreen />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <Navigate to={user?.role === 'loan_officer' ? '/dashboard' : '/portal'} replace />;
}

function AppLayout({ children }) {
  return (
    <div className="min-h-screen bg-ledger-bg text-ink-primary flex flex-col font-sans">
      <Navbar />
      <main className="flex-1 max-w-[1440px] w-full mx-auto px-6 lg:px-8 py-8">
        {children}
      </main>
      <footer className="border-t border-hairline bg-ledger-surface py-4 mt-auto">
        <div className="max-w-[1440px] mx-auto px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-ink-muted">
          <div className="flex items-center gap-2">
            <span className="font-medium text-ink-primary">CredAlt</span>
            <span>Alternative credit underwriting</span>
          </div>
          <div className="flex items-center gap-3 font-mono tabular">
            <span>XGBoost + SHAP</span>
            <span aria-hidden="true">/</span>
            <span>Gemini 2.5 Flash</span>
            <span aria-hidden="true">/</span>
            <span>MongoDB</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login initialMode="login" />} />
          <Route path="/register" element={<Login initialMode="register" />} />

          <Route path="/" element={<RootRedirect />} />

          <Route
            path="/dashboard"
            element={
              <ProtectedRoute allowedRoles={['loan_officer']}>
                <AppLayout>
                  <Dashboard />
                </AppLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/applications/:id"
            element={
              <ProtectedRoute allowedRoles={['loan_officer', 'applicant']}>
                <AppLayout>
                  <ApplicationDetail />
                </AppLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/portal"
            element={
              <ProtectedRoute allowedRoles={['applicant', 'loan_officer']}>
                <AppLayout>
                  <ApplicantPortal />
                </AppLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/apply"
            element={
              <ProtectedRoute allowedRoles={['applicant', 'loan_officer']}>
                <AppLayout>
                  <ApplicationForm />
                </AppLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/model"
            element={
              <AppLayout>
                <ModelSpec />
              </AppLayout>
            }
          />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
