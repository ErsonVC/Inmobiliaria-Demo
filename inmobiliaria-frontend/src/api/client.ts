import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api/v1';

const apiClient = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
});

// Interceptor to add the token to all requests
apiClient.interceptors.request.use((config) => {
  // Skip adding token for login and other public endpoints if they don't need it
  // But generally, sending a null/old token is what we want to avoid
  const token = localStorage.getItem('auth_token');
  
  if (token && !config.url?.includes('/auth/login')) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  
  return config;
}, (error) => {
  return Promise.reject(error);
});

// Interceptor to handle common errors (like 401 Unauthorized)
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && !error.config.url.includes('/auth/login')) {
      // Clear storage and redirect to login if unauthorized (and not trying to login)
      localStorage.removeItem('auth_token');
      localStorage.removeItem('auth_user');
      window.location.href = '/admin'; // This will trigger the Login view in App.tsx
    }
    return Promise.reject(error);
  }
);

export default apiClient;
