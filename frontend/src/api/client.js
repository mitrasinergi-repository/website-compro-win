const API_BASE_URL = (
    import.meta.env.VITE_API_URL || 'http://localhost:8000/api'
).replace(/\/$/, '');

const TOKEN_STORAGE_KEY = 'wavetek_admin_token';

export function getAuthToken() {
    return localStorage.getItem(TOKEN_STORAGE_KEY);
}

export function setAuthToken(token) {
    if (token) {
        localStorage.setItem(TOKEN_STORAGE_KEY, token);
    } else {
        localStorage.removeItem(TOKEN_STORAGE_KEY);
    }
}

async function request(endpoint, options = {}) {
    const token = getAuthToken();
    const isFormData = options.body instanceof FormData;

    const headers = {
        Accept: 'application/json',
        ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...options.headers,
    };

    let response;
    try {
        response = await fetch(`${API_BASE_URL}${endpoint}`, {
            ...options,
            headers,
            body:
                options.body && !isFormData && typeof options.body !== 'string'
                    ? JSON.stringify(options.body)
                    : options.body,
        });
    } catch {
        throw new Error(
            `Tidak dapat terhubung ke server API (${API_BASE_URL}). Pastikan backend Laravel sedang berjalan.`,
        );
    }

    const data = await response.json().catch(() => null);

    if (!response.ok) {
        const error = new Error(
            data?.message || `Permintaan gagal (${response.status})`,
        );
        error.status = response.status;
        error.errors = data?.errors || null;
        throw error;
    }

    return data;
}

export const apiClient = {
    get: (endpoint, options) =>
        request(endpoint, { ...options, method: 'GET' }),
    post: (endpoint, body, options) =>
        request(endpoint, { ...options, method: 'POST', body }),
    put: (endpoint, body, options) =>
        request(endpoint, { ...options, method: 'PUT', body }),
    patch: (endpoint, body, options) =>
        request(endpoint, { ...options, method: 'PATCH', body }),
    delete: (endpoint, options) =>
        request(endpoint, { ...options, method: 'DELETE' }),
};

export default apiClient;