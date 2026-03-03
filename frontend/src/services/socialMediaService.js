import api from './api';

export const socialMediaService = {
  postToTwitter: async (flyerId) => {
    const response = await api.post(`/api/social-media/flyers/${flyerId}/post-twitter`);
    return response.data;
  },

  postToFacebook: async (flyerId) => {
    const response = await api.post(`/api/social-media/flyers/${flyerId}/post-facebook`);
    return response.data;
  },

  postToAll: async (flyerId) => {
    const response = await api.post(`/api/social-media/flyers/${flyerId}/post-all`);
    return response.data;
  },
};
