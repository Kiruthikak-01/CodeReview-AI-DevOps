import axios from 'axios';

// Get base URL from environment or default to local FastAPI server
const envBaseUrl = typeof import.meta !== 'undefined' && import.meta.env ? import.meta.env.VITE_API_BASE_URL : undefined;
const API_BASE_URL = envBaseUrl || 'http://localhost:8000';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
});

// Attach Authorization bearer token to every request if available
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('codereview_token');
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor for handling common errors
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Clear local storage token on 401 Unauthorized
      localStorage.removeItem('codereview_token');
      localStorage.removeItem('codereview_user');
    }
    return Promise.reject(error);
  }
);

export default apiClient;
