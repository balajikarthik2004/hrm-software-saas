import axios from 'axios';
import { API_BASE_URL } from '../utils/constants';

// Create axios instance with base configuration
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  // Increase timeout to handle slower endpoints (e.g., cold starts)
  timeout: 30000,
});

// Request interceptor to add auth token and tenant context
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    const tenantSubdomain = localStorage.getItem('tenantSubdomain');

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    // Always include tenant subdomain for tenant-specific requests
    if (tenantSubdomain) {
      config.headers['X-Tenant-Subdomain'] = tenantSubdomain;
    }

    console.log('API Request:', {
      url: config.url,
      method: config.method,
      tenant: tenantSubdomain || 'none'
    });

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => {
    console.log('API Response:', {
      url: response.config.url,
      status: response.status,
      tenant: response.config.headers['X-Tenant-Subdomain'] || 'none'
    });
    return response;
  },
  (error) => {
    console.error('API Error:', {
      url: error.config?.url,
      status: error.response?.status,
      message: error.response?.data?.message || error.message
    });

    if (error.response?.status === 401) {
      // Clear auth data and redirect to login
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      localStorage.removeItem('tenantSubdomain');
      
      // Redirect to login page
      window.location.href = '/login';
    } else if (error.response?.status === 404 && error.config?.url?.includes('/auth/login')) {
      // Tenant not found - redirect to company selection
      localStorage.removeItem('tenantSubdomain');
      window.location.href = '/select-company';
    }

    return Promise.reject(error);
  }
);

export default api;
// import axios from 'axios';
// import { API_BASE_URL } from '../utils/constants';

// const api = axios.create({
//   baseURL: API_BASE_URL,
//   headers: {
//     'Content-Type': 'application/json',
//   },
// });

// // Request interceptor to add auth token
// api.interceptors.request.use(
//   (config) => {
//     const token = localStorage.getItem('token');
//     if (token) {
//       config.headers.Authorization = `Bearer ${token}`;
//     }
//     return config;
//   },
//   (error) => {
//     return Promise.reject(error);
//   }
// );

// // Response interceptor to handle errors
// api.interceptors.response.use(
//   (response) => response,
//   (error) => {
//     if (error.response?.status === 401) {
//       localStorage.removeItem('token');
//       localStorage.removeItem('user');
//       window.location.href = '/login';
//     }
//     return Promise.reject(error);
//   }
// );

// export default api;