import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

/**
 * ProtectedRoute — wraps routes that require authentication.
 * If the user is not logged in, redirects to /login.
 * If a requiredRole is specified, also checks the user's role.
 */
const ProtectedRoute = ({ requiredRole = null, allowedRoles = null }) => {
  const { isAuthenticated, isLoading, user } = useAuth();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-surface">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 rounded-full border-4 border-primary-100 border-t-primary-500 animate-spin" />
          <p className="text-charcoal-500 text-sm font-medium">Chargement...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  const roles = allowedRoles ? allowedRoles : (requiredRole ? [requiredRole] : null);

  if (roles && !roles.includes(user?.role)) {
    // Wrong role — redirect to appropriate dashboard
    return <Navigate to={(user?.role === 'admin' || user?.role === 'commercial') ? '/admin' : '/dashboard'} replace />;
  }

  return <Outlet />;
};

export default ProtectedRoute;
