import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from './AuthContext';

export function RequireAuth() {
    const { isAuthenticated, loading } = useAuth();
    const location = useLocation();

    if (loading) {
        return (
            <div className="flex min-h-screen items-center justify-center text-sm text-slate-500">
                Memuat sesi admin...
            </div>
        );
    }

    if (!isAuthenticated) {
        return (
            <Navigate to="/admin/login" state={{ from: location }} replace />
        );
    }

    return <Outlet />;
}

export function GuestOnly() {
    const { isAuthenticated, loading } = useAuth();

    if (loading) {
        return null;
    }

    if (isAuthenticated) {
        return <Navigate to="/admin" replace />;
    }

    return <Outlet />;
}

export function RequirePermission({ permission }) {
    const { canAccess, loading } = useAuth();

    if (loading) {
        return null;
    }

    if (!canAccess(permission)) {
        return <Navigate to="/admin" replace />;
    }

    return <Outlet />;
}