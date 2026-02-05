import axios from 'axios';

const API_URL = 'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_URL,
});

// Add token to requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('access_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Refresh token on 401
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      try {
        const refreshToken = localStorage.getItem('refresh_token');
        const response = await axios.post(`${API_URL}/auth/refresh/`, {
          refresh: refreshToken,
        });
        localStorage.setItem('access_token', response.data.access);
        originalRequest.headers.Authorization = `Bearer ${response.data.access}`;
        return api(originalRequest);
      } catch (err) {
        localStorage.clear();
        window.location.href = '/login';
        return Promise.reject(err);
      }
    }
    return Promise.reject(error);
  }
);

// Auth APIs
export const authAPI = {
  login: (credentials) => api.post('/auth/login/', credentials),
  register: (userData) => api.post('/auth/register/', userData),
  getProfile: () => api.get('/auth/profile/'),
  updateProfile: (userData) => api.put('/auth/profile/', userData),
};

// Report APIs
export const reportsAPI = {
  getAll: () => api.get('/reports/'),
  getById: (id) => api.get(`/reports/${id}/`),
  create: (reportData) => api.post('/reports/', reportData),
  update: (id, reportData) => api.put(`/reports/${id}/`, reportData),
  delete: (id) => api.delete(`/reports/${id}/`),
  updateStatus: (id, statusData) => api.post(`/reports/${id}/update_status/`, statusData),
  getHeatmapData: () => api.get('/reports/heatmap_data/'),
  getDashboardStats: () => api.get('/reports/dashboard_stats/'),
  getMergedReports: (id) => api.get(`/reports/${id}/merged_reports/`),
};

// Category APIs
export const categoriesAPI = {
  getAll: () => api.get('/categories/'),
  getById: (id) => api.get(`/categories/${id}/`),
};

// Department APIs
export const departmentsAPI = {
  getAll: () => api.get('/departments/'),
  getById: (id) => api.get(`/departments/${id}/`),
};

// Geocoding APIs
export const geocodingAPI = {
  reverseGeocode: (lat, lng) => api.post('/geocode/reverse/', { latitude: lat, longitude: lng }),
};

// ✅ NEW: Admin APIs
export const adminAPI = {
  // User Management
  getAllUsers: (params) => api.get('/admin/users/', { params }),
  getUserById: (id) => api.get(`/admin/users/${id}/`),
  createGovernmentUser: (userData) => api.post('/admin/users/create_government_user/', userData),
  toggleUserActive: (id) => api.post(`/admin/users/${id}/toggle_active/`),
  resetPassword: (id, newPassword) => api.post(`/admin/users/${id}/reset_password/`, { new_password: newPassword }),
  getUserStatistics: () => api.get('/admin/users/statistics/'),
  
  // Future admin endpoints
  updateUser: (id, userData) => api.patch(`/admin/users/${id}/`, userData),
  deleteUser: (id) => api.delete(`/admin/users/${id}/`),
};

export default api;
