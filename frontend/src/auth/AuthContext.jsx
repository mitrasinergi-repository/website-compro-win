import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import apiClient, { getAuthToken, setAuthToken } from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [permissions, setPermissions] = useState([]);
    const [menus, setMenus] = useState([]);
    const [loading, setLoading] = useState(Boolean(getAuthToken()));

    const fetchMe = useCallback(async () => {
        const res = await apiClient.get('/admin/me');
        setUser(res?.user || null);
        setPermissions(Array.isArray(res?.permissions) ? res.permissions : []);
        setMenus(Array.isArray(res?.menus) ? res.menus : []);
        return res;
    }, []);

    useEffect(() => {
        const token = getAuthToken();
        if (!token) {
            setLoading(false);
            return;
        }

        fetchMe()
            .catch(() => {
                setAuthToken(null);
                setUser(null);
                setPermissions([]);
                setMenus([]);
            })
            .finally(() => setLoading(false));
    }, [fetchMe]);

    const login = async (credentials) => {
        const res = await apiClient.post('/admin/login', credentials);
        if (res?.token) {
            setAuthToken(res.token);
            await fetchMe();
        } else {
            setUser(res?.user || null);
        }
        return res;
    };

    const logout = async () => {
        try {
            await apiClient.post('/admin/logout');
        } finally {
            setAuthToken(null);
            setUser(null);
            setPermissions([]);
            setMenus([]);
        }
    };

    const canAccess = useCallback(
        (route) => {
            if (!user) return false;
            if (Number(user.group_id) === 1) return true;
            if (!route) return true;
            const cleanRoute = String(route).replace(/^\/+|\/+$/g, '');
            return permissions.includes(cleanRoute);
        },
        [user, permissions],
    );

    return (
        <AuthContext.Provider
            value={{
                user,
                permissions,
                menus,
                loading,
                isAuthenticated: Boolean(user),
                canAccess,
                refreshMe: fetchMe,
                login,
                logout,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth harus digunakan di dalam AuthProvider');
    }
    return context;
}