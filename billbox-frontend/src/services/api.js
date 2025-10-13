import axios from 'axios';
import { auth } from '../firebaseConfig';

const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000, // 30 second timeout
});

// Request interceptor - uses Firebase JWT tokens
api.interceptors.request.use(
  async (config) => {
    try {
      // Get fresh Firebase ID token for authenticated requests
      if (auth.currentUser) {
        const token = await auth.currentUser.getIdToken();
        config.headers.Authorization = `Bearer ${token}`;
        // Store token for persistence
        localStorage.setItem('billbox_token', token);
      } else {
        // Try to get stored token as fallback
        const storedToken = localStorage.getItem('billbox_token');
        if (storedToken) {
          config.headers.Authorization = `Bearer ${storedToken}`;
        }
      }
    } catch (error) {
      console.error('Error getting Firebase token:', error);
      // Clear invalid token
      localStorage.removeItem('billbox_token');
    }

    // Don't set Content-Type for FormData (let browser set it with boundary)
    if (config.data instanceof FormData) {
      delete config.headers['Content-Type'];
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle auth errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API Error:', {
      url: error.config?.url,
      method: error.config?.method,
      status: error.response?.status,
      data: error.response?.data,
      message: error.message
    });

    if (error.response?.status === 401) {
      console.log('Firebase JWT token expired or invalid - redirecting to login');
      // Clear stored auth data
      localStorage.removeItem('billbox_token');
      localStorage.removeItem('billbox_user');
      // Only redirect if not already on login page
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;
