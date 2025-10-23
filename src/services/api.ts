/**
 * Centralized API Service
 * All API calls should go through this service
 */
import axios, { AxiosInstance, AxiosError, AxiosResponse } from 'axios';

// API Base URL
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api/';

// Create axios instance
const api: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
  timeout: 30000, // 30 seconds
});

// Track API calls to detect duplicates
const apiCallTracker: Record<string, number> = {};

// Request interceptor - Add auth token to all requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    // Log API call for debugging
    const url = config.url || '';
    const method = config.method?.toUpperCase() || 'GET';
    const key = `${method} ${url}`;
    apiCallTracker[key] = (apiCallTracker[key] || 0) + 1;
    
    const isDuplicate = apiCallTracker[key] > 1;
    console.log(`${isDuplicate ? '⚠️ ' : '✅'} API Call #${apiCallTracker[key]}: ${method} ${url} ${isDuplicate ? '(DUPLICATE!)' : ''}`);
    
    // Reset counter after 3 seconds
    setTimeout(() => {
      if (apiCallTracker[key]) apiCallTracker[key] = 0;
    }, 3000);
    
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor - Handle errors globally
api.interceptors.response.use(
  (response: AxiosResponse) => {
    return response;
  },
  (error: AxiosError<any>) => {
    // Handle 401 Unauthorized - Token expired or invalid
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/auth/login';
    }

    // Handle 403 Forbidden - No permission
    if (error.response?.status === 403) {
      console.error('Access forbidden:', error.response.data);
    }

    // Handle 429 Too Many Requests
    if (error.response?.status === 429) {
      console.error('Rate limit exceeded:', error.response.data);
    }

    return Promise.reject(error);
  }
);

export default api;

/**
 * Helper function to handle API errors
 */
export const handleApiError = (error: any): string => {
  if (error.response) {
    // Server responded with error
    const errors = error.response.data?.errors;
    const message = error.response.data?.message;
    
    if (errors) {
      if (Array.isArray(errors)) {
        return errors.join(', ');
      } else if (typeof errors === 'object') {
        return Object.values(errors).flat().join(', ');
      } else if (typeof errors === 'string') {
        return errors;
      }
    }
    
    return message || 'An error occurred';
  } else if (error.request) {
    // Request made but no response
    return 'No response from server. Please check your connection.';
  } else {
    // Error in request setup
    return error.message || 'An unexpected error occurred';
  }
};

/**
 * Helper function to extract data from API response
 */
export const extractData = <T>(response: AxiosResponse): T => {
  return response.data?.data || response.data;
};

