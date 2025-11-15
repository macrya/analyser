import axios from 'axios';

// Configure base URL for the API
const API_BASE_URL = 'http://localhost:3000/api';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// API service methods
export const apiService = {
  // User endpoints
  registerUser: async (userData) => {
    const response = await api.post('/users/register', userData);
    return response.data;
  },

  // Location endpoints
  saveLocation: async (locationData) => {
    const response = await api.post('/locations', locationData);
    return response.data;
  },

  getLocations: async (userId) => {
    const response = await api.get(`/locations/${userId}`);
    return response.data;
  },

  // Sleep endpoints
  saveSleep: async (sleepData) => {
    const response = await api.post('/sleep', sleepData);
    return response.data;
  },

  getSleepData: async (userId) => {
    const response = await api.get(`/sleep/${userId}`);
    return response.data;
  },

  // Photo endpoints
  uploadPhoto: async (userId, photoFile) => {
    const formData = new FormData();
    formData.append('userId', userId);
    formData.append('photo', {
      uri: photoFile.uri,
      type: 'image/jpeg',
      name: photoFile.fileName || 'photo.jpg',
    });

    const response = await api.post('/photos', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  getPhotos: async (userId) => {
    const response = await api.get(`/photos/${userId}`);
    return response.data;
  },

  // Speech endpoints
  saveSpeech: async (speechData) => {
    const response = await api.post('/speech', speechData);
    return response.data;
  },

  getSpeechData: async (userId) => {
    const response = await api.get(`/speech/${userId}`);
    return response.data;
  },

  // Analytics endpoints
  getAnalytics: async (userId, startDate, endDate) => {
    const response = await api.get(`/analytics/${userId}`, {
      params: { startDate, endDate },
    });
    return response.data;
  },

  // Health check
  healthCheck: async () => {
    const response = await api.get('/health');
    return response.data;
  },
};

export default api;
