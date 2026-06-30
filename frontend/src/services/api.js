// src/services/api.js
import axios from 'axios';

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api',
});

export const extractionApi = {
  // Mode 1: paste teks langsung
  createFromText(title, content) {
    return apiClient.post('/extractions', { title, content });
  },
  // Mode 2: upload file (.txt / .pdf)
  createFromFile(title, file) {
    const formData = new FormData();
    formData.append('title', title || '');
    formData.append('file', file);
    return apiClient.post('/extractions', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  getAll() {
    return apiClient.get('/extractions');
  },
  getById(id) {
    return apiClient.get(`/extractions/${id}`);
  },
  remove(id) {
    return apiClient.delete(`/extractions/${id}`);
  },
};

export default apiClient;
