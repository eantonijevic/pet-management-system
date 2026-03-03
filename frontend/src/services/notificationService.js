import api from './api';

export const notificationService = {
  getNotifications: async (page = 0, size = 20) => {
    const response = await api.get(`/api/notifications?page=${page}&size=${size}`);
    return response.data;
  },

  getUnreadCount: async () => {
    const response = await api.get('/api/notifications/unread-count');
    return response.data;
  },

  markAsRead: async (id) => {
    await api.patch(`/api/notifications/${id}/read`);
  },

  markAllAsRead: async () => {
    await api.patch('/api/notifications/mark-all-read');
  },

  deleteNotification: async (id) => {
    await api.delete(`/api/notifications/${id}`);
  },
};
