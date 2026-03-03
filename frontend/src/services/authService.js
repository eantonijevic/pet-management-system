import api from './api';

export const authService = {
  signup: async (userData) => {
    const response = await api.post('/api/auth/signup', userData);
    if (response.data.token) {
      localStorage.setItem('token', response.data.token);
      // Ensure ID is stored as a number
      const userToStore = { ...response.data, id: Number(response.data.id) };
      localStorage.setItem('user', JSON.stringify(userToStore));
    }
    return { ...response.data, id: Number(response.data.id) };
  },

  login: async (email, password) => {
    const response = await api.post('/api/auth/login', { email, password });
    if (response.data.token) {
      localStorage.setItem('token', response.data.token);
      // Ensure ID is stored as a number
      const userToStore = { ...response.data, id: Number(response.data.id) };
      localStorage.setItem('user', JSON.stringify(userToStore));
    }
    return { ...response.data, id: Number(response.data.id) };
  },

  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },

  getCurrentUser: () => {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  },

  isAuthenticated: () => {
    return !!localStorage.getItem('token');
  },

  getProfile: async () => {
    const response = await api.get('/api/auth/me');
    return response.data;
  },

  updateProfile: async (profileData) => {
    const response = await api.put('/api/auth/profile', profileData);
    // Update local storage with new user data
    const currentUser = JSON.parse(localStorage.getItem('user') || '{}');
    const updatedUser = {
      ...currentUser,
      firstName: response.data.firstName,
      lastName: response.data.lastName,
      email: response.data.email,
    };
    localStorage.setItem('user', JSON.stringify(updatedUser));
    return response.data;
  },

  changePassword: async (passwordData) => {
    const response = await api.post('/api/auth/change-password', passwordData);
    return response.data;
  },

  deleteAccount: async () => {
    const response = await api.delete('/api/auth/account');
    // Clear local storage after deletion
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    return response.data;
  },
};
