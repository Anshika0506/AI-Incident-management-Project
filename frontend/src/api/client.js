import axios from 'axios';

const rawUrl = (import.meta.env.VITE_API_URL || '/api').trim().replace(/\/+$/, '');
export const API_BASE_URL =
  rawUrl.startsWith('http') && !rawUrl.endsWith('/api') ? `${rawUrl}/api` : rawUrl;

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 65000, // Allow Render free-tier cold start + Gemini LLM latency
});

apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('auth_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const message = error.response?.data?.message || error.response?.data || error.message;
    console.error('API Error:', message);
    return Promise.reject(error);
  }
);

export default apiClient;
