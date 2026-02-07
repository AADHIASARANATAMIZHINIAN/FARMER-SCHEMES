/**
 * API Service
 * Centralized API communication service with error handling
 * 
 * @module services/apiService
 */

import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add request interceptor for auth token
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Add response interceptor for error handling
apiClient.interceptors.response.use(
  (response) => response.data,
  (error) => {
    console.error('[APIService] Error:', error.response?.data || error.message);
    throw error;
  }
);

export const APIService = {
  /**
   * GET request
   */
  get: (url, params = {}) => {
    return apiClient.get(url, { params });
  },

  /**
   * POST request
   */
  post: (url, data = {}) => {
    return apiClient.post(url, data);
  },

  /**
   * PUT request
   */
  put: (url, data = {}) => {
    return apiClient.put(url, data);
  },

  /**
   * DELETE request
   */
  delete: (url) => {
    return apiClient.delete(url);
  },

  /**
   * PATCH request
   */
  patch: (url, data = {}) => {
    return apiClient.patch(url, data);
  },

  /**
   * Upload file
   */
  uploadFile: (url, formData) => {
    return apiClient.post(url, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },

  /**
   * Get with custom headers
   */
  getWithHeaders: (url, headers = {}) => {
    return apiClient.get(url, {
      headers,
    });
  },
};

export default APIService;
