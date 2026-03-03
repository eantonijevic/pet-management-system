import api from './api';

export const adoptionService = {
  createRequest: async (requestData) => {
    const response = await api.post('/api/adoption-requests', requestData);
    return response.data;
  },

  getRequest: async (id) => {
    const response = await api.get(`/api/adoption-requests/${id}`);
    return response.data;
  },

  getMyRequests: async (page = 0, size = 10) => {
    const response = await api.get(`/api/adoption-requests/my-requests?page=${page}&size=${size}`);
    return response.data;
  },

  getReceivedRequests: async (page = 0, size = 10) => {
    const response = await api.get(`/api/adoption-requests/received?page=${page}&size=${size}`);
    return response.data;
  },

  getClinicRequests: async (clinicId, page = 0, size = 10) => {
    const response = await api.get(`/api/adoption-requests/clinic/${clinicId}?page=${page}&size=${size}`);
    return response.data;
  },

  getClinicPendingRequests: async (clinicId, page = 0, size = 10) => {
    const response = await api.get(`/api/adoption-requests/clinic/${clinicId}/pending?page=${page}&size=${size}`);
    return response.data;
  },

  acceptRequest: async (id) => {
    const response = await api.patch(`/api/adoption-requests/${id}/accept`);
    return response.data;
  },

  rejectRequest: async (id, reason) => {
    const response = await api.patch(`/api/adoption-requests/${id}/reject`, { reason });
    return response.data;
  },

  getMyAdoptions: async (page = 0, size = 10) => {
    const response = await api.get(`/api/adoption-history/my-adoptions?page=${page}&size=${size}`);
    return response.data;
  },

  getClinicAdoptions: async (clinicId, page = 0, size = 10) => {
    const response = await api.get(`/api/adoption-history/clinic/${clinicId}?page=${page}&size=${size}`);
    return response.data;
  },
};
