import api from './api';

const petService = {
  // Get all user's pets
  getMyPets: () => {
    return api.get('/api/pets/my-pets');
  },

  // Get single pet by ID
  getPet: (id) => {
    return api.get(`/api/pets/${id}`);
  },

  // Create new pet
  createPet: (petData) => {
    return api.post('/api/pets', petData);
  },

  // Update pet
  updatePet: (id, petData) => {
    return api.put(`/api/pets/${id}`, petData);
  },

  // Delete pet
  deletePet: (id) => {
    return api.delete(`/api/pets/${id}`);
  },

  // Mark pet as lost (auto-generates flyer)
  markAsLost: (id) => {
    return api.patch(`/api/pets/${id}/mark-lost`);
  },

  // Mark pet as found
  markAsFound: (id) => {
    return api.patch(`/api/pets/${id}/mark-found`);
  },
};

export default petService;
