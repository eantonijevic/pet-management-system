import api from './api';

export const flyerService = {
  getAllFlyers: async (params = {}) => {
    const queryParams = new URLSearchParams(params).toString();
    const response = await api.get(`/api/flyers?${queryParams}`);
    return response.data;
  },

  getFlyerById: async (id) => {
    const response = await api.get(`/api/flyers/${id}`);
    return response.data;
  },

  searchFlyers: async (searchParams) => {
    const queryParams = new URLSearchParams();
    
    // Add pagination
    if (searchParams.page !== undefined) queryParams.append('page', searchParams.page);
    if (searchParams.size !== undefined) queryParams.append('size', searchParams.size);
    
    // Add filters
    if (searchParams.search) queryParams.append('search', searchParams.search);
    if (searchParams.type) queryParams.append('type', searchParams.type);
    if (searchParams.status) queryParams.append('status', searchParams.status);
    if (searchParams.petType) queryParams.append('petType', searchParams.petType);
    
    const response = await api.get(`/api/flyers/search?${queryParams.toString()}`);
    return response.data;
  },

  getMyFlyers: async (params = {}) => {
    const queryParams = new URLSearchParams();
    
    // Add pagination
    if (params.page !== undefined) queryParams.append('page', params.page);
    if (params.size !== undefined) queryParams.append('size', params.size);
    
    // Add status filter
    if (params.status) queryParams.append('status', params.status);
    
    const response = await api.get(`/api/flyers/my-flyers${queryParams.toString() ? '?' + queryParams.toString() : ''}`);
    return response.data;
  },

  getNearbyFlyers: async (latitude, longitude, radiusKm, type) => {
    const response = await api.get(
      `/api/flyers/nearby?latitude=${latitude}&longitude=${longitude}&radiusKm=${radiusKm}&type=${type || ''}`
    );
    return response.data;
  },

  createFlyer: async (flyerData) => {
    const response = await api.post('/api/flyers', flyerData);
    return response.data;
  },

  updateFlyer: async (id, flyerData) => {
    const response = await api.put(`/api/flyers/${id}`, flyerData);
    return response.data;
  },

  deleteFlyer: async (id) => {
    await api.delete(`/api/flyers/${id}`);
  },

  contactOwner: async (id, message) => {
    const response = await api.post(`/api/flyers/${id}/contact`, { message });
    return response.data;
  },

  // Social Media
  shareOnFacebook: async (id) => {
    const response = await api.post(`/api/social-media/flyers/${id}/post-facebook`);
    return response.data;
  },

  shareOnTwitter: async (id) => {
    const response = await api.post(`/api/social-media/flyers/${id}/post-twitter`);
    return response.data;
  },

  shareOnAll: async (id) => {
    const response = await api.post(`/api/social-media/flyers/${id}/post-all`);
    return response.data;
  },
};

// Comment functions
export const getComments = async (flyerId) => {
  const response = await api.get(`/api/comments/flyer/${flyerId}`);
  return response.data.content || response.data;
};

export const addComment = async (flyerId, commentData) => {
  const response = await api.post(`/api/comments`, {
    flyerId: flyerId.toString(),
    content: commentData.content
  });
  return response.data;
};

export const deleteComment = async (flyerId, commentId) => {
  await api.delete(`/api/comments/${commentId}`);
};

// Alias for compatibility
export const contactFlyerOwner = flyerService.contactOwner;

export default flyerService;
