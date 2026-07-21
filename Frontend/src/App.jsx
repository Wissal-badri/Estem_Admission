import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import ProtectedRoute from './components/shared/ProtectedRoute';
import ForcePasswordChangeModal from './components/shared/ForcePasswordChangeModal';

// Auth Pages
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage';

// Prospect Pages
import ProspectDashboardPage from './pages/prospect/DashboardPage';
import ApplicationPage from './pages/prospect/ApplicationPage';
import DocumentsPage from './pages/prospect/DocumentsPage';
import ProfilePage from './pages/prospect/ProfilePage';
import ChatPage from './pages/prospect/ChatPage';

// Admin Pages
import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import ProspectsPage from './pages/admin/ProspectsPage';
import ApplicationsPage from './pages/admin/ApplicationsPage';
import StatsPage from './pages/admin/StatsPage';
import AdminConversationsPage from './pages/admin/AdminConversationsPage';

// Other
import NotFoundPage from './pages/NotFoundPage';
import LandingPage from './pages/LandingPage';

function AppContent() {
  const { isAuthenticated, user } = useAuth();

  // Load theme on mount
  useEffect(() => {
    const savedTheme = localStorage.getItem('estem_theme') || 'light';
    if (savedTheme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, []);

  return (
    <>
      <Router>
        <Routes>
          {/* Public Routes */}
          <Route path="/login" element={<LoginPage isAdminPage={false} />} />
          <Route path="/admin/login" element={<LoginPage isAdminPage={true} />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />

          {/* Landing Page */}
          <Route path="/" element={<LandingPage />} />

          {/* ── Prospect Routes (protected) ── */}
          <Route element={<ProtectedRoute requiredRole="prospect" />}>
            <Route path="/dashboard" element={<ProspectDashboardPage />} />
            <Route path="/application" element={<ApplicationPage />} />
            <Route path="/documents" element={<DocumentsPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/chat" element={<ChatPage />} />
          </Route>

          {/* ── Admin & Commercial Routes (protected) ── */}
          <Route element={<ProtectedRoute allowedRoles={['admin', 'commercial']} />}>
            <Route path="/admin" element={<AdminDashboardPage />} />
            <Route path="/admin/prospects" element={<ProspectsPage />} />
            <Route path="/admin/applications" element={<ApplicationsPage />} />
            <Route path="/admin/stats" element={<StatsPage />} />
          </Route>

          {/* 404 */}
          <Route path="*" element={<NotFoundPage />} />
        </Routes>

        {/* Global toast notifications */}
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              borderRadius: '12px',
              background: '#1A1A2E',
              color: '#fff',
              fontSize: '13px',
              fontWeight: '500',
              boxShadow: '0 8px 24px rgba(0,0,0,0.2)',
            },
            success: {
              iconTheme: { primary: '#10B981', secondary: '#fff' },
            },
            error: {
              iconTheme: { primary: '#EF4444', secondary: '#fff' },
            },
          }}
        />
      </Router>

      {/* Force password change modal overlay for manually created accounts */}
      {isAuthenticated && user?.mustChangePassword && <ForcePasswordChangeModal />}
    </>
  );
}

/**
 * App.jsx — Root component with AuthProvider wrapper.
 */
function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
