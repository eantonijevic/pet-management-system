import api from './api';

export const clinicService = {
  getAllClinics: async (params = {}) => {
    const queryParams = new URLSearchParams();
    
    if (params.page !== undefined) queryParams.append('page', params.page);
    if (params.size !== undefined) queryParams.append('size', params.size);
    if (params.name) queryParams.append('name', params.name);
    if (params.radius) queryParams.append('radiusKm', params.radius);
    if (params.availability) queryParams.append('availability', params.availability);
    
    const response = await api.get(`/api/clinics?${queryParams.toString()}`);
    return response.data;
  },

  getClinicById: async (id) => {
    const response = await api.get(`/api/clinics/${id}`);
    return response.data;
  },

  getNearby: async (latitude, longitude, radiusKm) => {
    const response = await api.get(
      `/api/clinics/nearby?latitude=${latitude}&longitude=${longitude}&radiusKm=${radiusKm}`
    );
    return response.data;
  },

  getMyClinics: async () => {
    const response = await api.get('/api/clinics/my-clinics');
    return response.data;
  },

  createClinic: async (clinicData) => {
    const response = await api.post('/api/clinics', clinicData);
    return response.data;
  },

  updateClinic: async (id, clinicData) => {
    const response = await api.put(`/api/clinics/${id}`, clinicData);
    return response.data;
  },

  deleteClinic: async (id) => {
    await api.delete(`/api/clinics/${id}`);
  },

  updateAvailability: async (id, change) => {
    const response = await api.patch(`/api/clinics/${id}/availability?change=${change}`);
    return response.data;
  },

  getAdoptionStatistics: async (id) => {
    const response = await api.get(`/api/clinics/${id}/adoption-statistics`);
    return response.data;
  },
};
