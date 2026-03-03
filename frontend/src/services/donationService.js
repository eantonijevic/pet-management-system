import api from './api';

export const donationService = {
  // Create donation and get MercadoPago payment URL
  createDonation: async (donationData) => {
    const response = await api.post('/api/donations/create-preference', donationData);
    return response.data;
  },

  // Direct donation creation (without payment gateway)
  createDirectDonation: async (donationData) => {
    const response = await api.post('/api/donations', donationData);
    return response.data;
  },

  completeDonation: async (transactionId) => {
    const response = await api.post(`/api/donations/${transactionId}/complete`);
    return response.data;
  },

  failDonation: async (transactionId) => {
    const response = await api.post(`/api/donations/${transactionId}/fail`);
    return response.data;
  },

  getMyDonations: async (page = 0, size = 10) => {
    const response = await api.get(`/api/donations/my-donations?page=${page}&size=${size}`);
    return response.data;
  },

  getClinicDonations: async (clinicId, page = 0, size = 10) => {
    const response = await api.get(`/api/donations/clinic/${clinicId}?page=${page}&size=${size}`);
    return response.data;
  },

  // Returns { total: number }
  getTotalDonations: async (clinicId) => {
    const response = await api.get(`/api/donations/clinic/${clinicId}/total`);
    return response.data;
  },
};
