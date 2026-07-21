import axios from 'axios';

// ─────────────────────────────────────────────
// Axios Instance Configuration
// ─────────────────────────────────────────────
// All API requests should use this instance, never the raw axios import.
// This ensures:
//  1. Base URL is always applied (from environment variable)
//  2. JWT token is always attached (via request interceptor)
//  3. 401 errors auto-redirect to login (via response interceptor)

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000, // 15 second timeout
});

// ── Request Interceptor ─────────────────────────────────────────────
// Automatically attach the JWT token to every outgoing request
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('estem_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ── Response Interceptor ────────────────────────────────────────────
// Handle common HTTP errors globally
api.interceptors.response.use(
  // Success: pass the response through unchanged
  (response) => response,

  // Error: handle specific status codes
  (error) => {
    const status = error?.response?.status;
    const message = error?.response?.data?.message;

    // 401 Unauthorized: token expired or invalid — redirect to login
    if (status === 401) {
      localStorage.removeItem('estem_token');
      // Only redirect if we're not already on an auth page
      if (!window.location.pathname.startsWith('/login') && !window.location.pathname.startsWith('/register')) {
        window.location.href = '/login';
      }
    }

    // Re-throw with a cleaned-up error message for components to display
    const cleanError = new Error(message || 'An unexpected error occurred.');
    cleanError.status = status;
    cleanError.data = error?.response?.data;
    return Promise.reject(cleanError);
  }
);

export default api;
