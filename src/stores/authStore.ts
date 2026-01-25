import { create } from 'zustand';
import api from '@/lib/api';

interface User {
  id: string;
  name: string;
  username: string;
  email: string;
  avatar: string;
  level: number;
  xp: number;
}

interface AuthState {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  error: string | null;
  login: (credentials: any) => Promise<void>;
  googleLogin: (token: string) => Promise<void>;
  register: (data: any) => Promise<void>;
  logout: () => void;
  checkAuth: () => Promise<void>;
  forgotPassword: (email: string) => Promise<void>;
  resetPassword: (token: string, password: string) => Promise<void>;
  setAuth: (user: User, token: string) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: localStorage.getItem('token'),
  isLoading: false,
  error: null,

  login: async (credentials) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.post('/auth/login', credentials);
      const { user, accessToken } = response.data;
      localStorage.setItem('token', accessToken);
      localStorage.setItem('loginTimestamp', Date.now().toString());
      set({ user, token: accessToken, isLoading: false });
    } catch (error: any) {
      set({ 
        isLoading: false, 
        error: error.response?.data?.message || 'Login failed' 
      });
      throw error;
    }
  },

  googleLogin: async (tokenStr) => {
      set({ isLoading: true, error: null });
      try {
        const response = await api.post('/auth/google', { token: tokenStr });
        const { user, accessToken } = response.data;
        localStorage.setItem('token', accessToken);
        localStorage.setItem('loginTimestamp', Date.now().toString());
        set({ user, token: accessToken, isLoading: false });
      } catch (error: any) {
        set({ 
            isLoading: false, 
            error: error.response?.data?.message || 'Google Login failed' 
        });
        throw error;
      }
  },

  register: async (credentials) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.post('/auth/register', credentials);
      const { user, accessToken } = response.data;
      localStorage.setItem('token', accessToken);
      localStorage.setItem('loginTimestamp', Date.now().toString());
      set({ user, token: accessToken, isLoading: false });
    } catch (error: any) {
      set({ 
        isLoading: false, 
        error: error.response?.data?.message || 'Registration failed' 
      });
      throw error;
    }
  },

  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('loginTimestamp');
    set({ user: null, token: null });
  },

  checkAuth: async () => {
    const token = localStorage.getItem('token');
    const loginTimestamp = localStorage.getItem('loginTimestamp');
    
    if (!token) return;
    
    // Check if token is older than 24 hours
    if (loginTimestamp) {
      const hoursSinceLogin = (Date.now() - parseInt(loginTimestamp)) / (1000 * 60 * 60);
      if (hoursSinceLogin >= 24) {
        localStorage.removeItem('token');
        localStorage.removeItem('loginTimestamp');
        set({ user: null, token: null, isLoading: false });
        return;
      }
    }
    
    set({ isLoading: true });
    try {
        const response = await api.get('/auth/me');
        // response.data.user because my backend returns { success: true, user: ... }
        set({ user: response.data.user, token, isLoading: false });
    } catch (error) {
        localStorage.removeItem('token');
        localStorage.removeItem('loginTimestamp');
        set({ user: null, token: null, isLoading: false });
    }
  },

  forgotPassword: async (email) => {
      set({ isLoading: true, error: null });
      try {
          await api.post('/auth/forgot-password', { email });
          set({ isLoading: false });
      } catch (error: any) {
          set({ 
              isLoading: false, 
              error: error.response?.data?.message || 'Failed to send reset email' 
          });
          throw error;
      }
  },

  resetPassword: async (token, password) => {
      set({ isLoading: true, error: null });
      try {
          const response = await api.post(`/auth/reset-password/${token}`, { password });
          const { user, accessToken } = response.data;
          localStorage.setItem('token', accessToken);
          localStorage.setItem('loginTimestamp', Date.now().toString());
          set({ user, token: accessToken, isLoading: false });
      } catch (error: any) {
          set({ 
              isLoading: false, 
              error: error.response?.data?.message || 'Failed to reset password' 
          });
          throw error;
      }
  },

  setAuth: (user, token) => {
    localStorage.setItem('token', token);
    localStorage.setItem('loginTimestamp', Date.now().toString());
    set({ user, token });
  }
}));
