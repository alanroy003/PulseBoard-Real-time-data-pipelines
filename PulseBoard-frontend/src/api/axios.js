// src/api/axios.js
import axios from 'axios';
import { useAuthStore } from '../store/authStore';

const api = axios.create({
  baseURL: 'http://localhost:8000/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// ── Request Interceptor: Attach Token ──
api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().accessToken;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// ── Response Interceptor: Handle Expired Tokens ──
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // If the error is 401 (Unauthorized) and we haven't tried refreshing yet
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      
      try {
        const refresh = useAuthStore.getState().refreshToken;
        
        // Call the SimpleJWT refresh endpoint
        const { data } = await axios.post('http://localhost:8000/api/token/refresh/', { 
          refresh 
        });

        // Update the store and storage with the new access token
        useAuthStore.getState().setTokens(data.access, data.refresh);

        // Retry the original request with the new token
        originalRequest.headers.Authorization = `Bearer ${data.access}`;
        return api(originalRequest);
        
      } catch (refreshError) {
        // If refresh fails (e.g., refresh token expired), force logout
        useAuthStore.getState().logout();
        return Promise.reject(refreshError);
      }
    }
    return Promise.reject(error);
  }
);

export default api;