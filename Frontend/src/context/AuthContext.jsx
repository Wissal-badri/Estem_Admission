import { createContext, useContext, useReducer, useEffect } from 'react';
import { authService } from '../services/authService';

// ─────────────────────────────────────────────
// Context Creation
// ─────────────────────────────────────────────
const AuthContext = createContext(null);

// ─────────────────────────────────────────────
// Initial State
// ─────────────────────────────────────────────
const initialState = {
  user: null,
  token: localStorage.getItem('estem_token') || null,
  isLoading: true,   // true while we verify the stored token on mount
  isAuthenticated: false,
};

// ─────────────────────────────────────────────
// Reducer
// ─────────────────────────────────────────────
const authReducer = (state, action) => {
  switch (action.type) {
    case 'AUTH_LOADING':
      return { ...state, isLoading: true };

    case 'LOGIN_SUCCESS':
      return {
        ...state,
        user: action.payload.user,
        token: action.payload.token,
        isAuthenticated: true,
        isLoading: false,
      };

    case 'LOGOUT':
      return {
        ...state,
        user: null,
        token: null,
        isAuthenticated: false,
        isLoading: false,
      };

    case 'SET_USER':
      return {
        ...state,
        user: action.payload,
        isAuthenticated: true,
        isLoading: false,
      };

    case 'STOP_LOADING':
      return { ...state, isLoading: false };

    default:
      return state;
  }
};

// ─────────────────────────────────────────────
// Provider Component
// ─────────────────────────────────────────────
export const AuthProvider = ({ children }) => {
  const [state, dispatch] = useReducer(authReducer, initialState);

  // On mount: verify the stored token and load the user
  useEffect(() => {
    const initAuth = async () => {
      const token = localStorage.getItem('estem_token');
      if (!token) {
        dispatch({ type: 'STOP_LOADING' });
        return;
      }

      try {
        const { user } = await authService.getMe();
        dispatch({ type: 'SET_USER', payload: user });
      } catch {
        // Token is invalid or expired — clear it
        localStorage.removeItem('estem_token');
        dispatch({ type: 'LOGOUT' });
      }
    };

    initAuth();
  }, []);

  // ── Auth Actions ─────────────────────────────
  const login = async (credentials) => {
    const data = await authService.login(credentials);
    localStorage.setItem('estem_token', data.token);
    dispatch({ type: 'LOGIN_SUCCESS', payload: data });
    return data;
  };

  const register = async (userData) => {
    const data = await authService.register(userData);
    // Do NOT auto-login: the user must log in manually after registration
    return data;
  };

  const logout = () => {
    localStorage.removeItem('estem_token');
    dispatch({ type: 'LOGOUT' });
  };

  const updateUser = (updatedUser) => {
    dispatch({ type: 'SET_USER', payload: updatedUser });
  };

  const value = {
    ...state,
    login,
    register,
    logout,
    updateUser,
    isAdmin: state.user?.role === 'admin',
    isProspect: state.user?.role === 'prospect',
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// ─────────────────────────────────────────────
// Custom Hook
// ─────────────────────────────────────────────
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
