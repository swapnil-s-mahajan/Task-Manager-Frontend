import axios from "axios"

// Get base URL from environment variables with fallback for development
const BASE_URL = import.meta.env.VITE_API_URL || 
  (import.meta.env.MODE === "development" ? "http://localhost:5001/api" : "/api");

// Get frontend URL from environment variables with fallback for development
const FRONTEND_URL = import.meta.env.VITE_FRONTEND_URL || 
  (import.meta.env.MODE === "development" ? "http://localhost:5173" : window.location.origin);

// Create axios instance with default config
const axiosInstance = axios.create({
  baseURL: BASE_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json'
  }
});

// Add request interceptor to include auth token if available
axiosInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Add response interceptor to handle errors globally
axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    // Handle session expiration or unauthorized access
    if (error.response && (error.response.status === 401 || error.response.status === 403)) {
      // Clear any existing tokens
      localStorage.removeItem('token');
      // Redirect to login page
      window.location.href = `${FRONTEND_URL}/login`;
    }
    return Promise.reject(error);
  }
);

// Add timeout to the axios instance
axiosInstance.defaults.timeout = 10000;

export { axiosInstance as default, BASE_URL, FRONTEND_URL };
