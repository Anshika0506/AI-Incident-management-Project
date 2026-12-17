import apiClient from './client';

const saveSession = (data) => {
  if (data && data.token) {
    localStorage.setItem('auth_token', data.token);
    localStorage.setItem(
      'auth_user',
      JSON.stringify({
        username: data.username,
        email: data.email,
        role: data.role,
      })
    );
  }
};

export const authService = {
  login: async (credentials) => {
    const response = await apiClient.post('/auth/login', credentials);
    saveSession(response.data);
    return response.data;
  },

  register: async (userData) => {
    const response = await apiClient.post('/auth/register', userData);
    return response.data;
  },

  verifyEmail: async ({ email, code }) => {
    const response = await apiClient.post('/auth/verify-email', { email, code });
    saveSession(response.data);
    return response.data;
  },

  resendVerification: async ({ email }) => {
    const response = await apiClient.post('/auth/resend-verification', { email });
    return response.data;
  },

  logout: () => {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('auth_user');
  },

  getCurrentUser: () => {
    try {
      const userStr = localStorage.getItem('auth_user');
      return userStr ? JSON.parse(userStr) : null;
    } catch {
      return null;
    }
  },

  isAuthenticated: () => {
    return Boolean(localStorage.getItem('auth_token'));
  },
};
