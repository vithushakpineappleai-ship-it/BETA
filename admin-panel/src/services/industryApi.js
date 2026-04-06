// src/services/industryApi.js
import api from '../api/axios';

export const getAllIndustries = async () => {
  try {
    const response = await api.get('/api/industries');
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

export const createIndustry = async (formData) => {
  try {
    const response = await api.post('/api/industries', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};