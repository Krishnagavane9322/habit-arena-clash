import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000',
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      try {
        // Decode JWT to check expiration (without verification)
        const payload = JSON.parse(atob(token.split('.')[1]));
        const isExpired = payload.exp * 1000 < Date.now();
        
        if (isExpired) {
          console.log('[API] Token expired, clearing from storage');
          localStorage.removeItem('token');
          localStorage.removeItem('loginTimestamp');
        } else {
          config.headers.Authorization = `Bearer ${token}`;
        }
      } catch (error) {
        // Invalid token format, remove it
        console.log('[API] Invalid token format, clearing from storage');
        localStorage.removeItem('token');
        localStorage.removeItem('loginTimestamp');
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('loginTimestamp');
      
      // List of public paths that shouldn't trigger an automatic redirect to login
      const publicPaths = ['/', '/login', '/register', '/forgot-password', '/about', '/privacy', '/terms', '/careers', '/how-it-works', '/features'];
      const isPublicPath = publicPaths.includes(window.location.pathname) || 
                           window.location.pathname.startsWith('/reset-password/');
                           
        console.log(`[API Interceptor] 401 detected on ${window.location.pathname}. isPublicPath: ${isPublicPath}`);
        if (!isPublicPath) {
          console.log('[API Interceptor] Redirecting to /login');
          window.location.href = '/login';
        }
      }
      return Promise.reject(error);
    }
);

export default api;
