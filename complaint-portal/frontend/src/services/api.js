import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Add token to requests if it exists
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('adminToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Authentication APIs
export const authAPI = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (data) => api.post('/auth/register', data),
  getProfile: () => api.get('/auth/me')
};

// Complaint APIs
export const complaintAPI = {
  // Create complaint with file upload
  createComplaint: (formData) => {
    return axios.post(`${API_BASE_URL}/complaints`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
  },

  // Get all complaints (Admin)
  getAllComplaints: (filters = {}) => {
    const params = new URLSearchParams(filters).toString();
    return api.get(`/complaints?${params}`);
  },

  // Get single complaint
  getComplaintById: (id) => api.get(`/complaints/${id}`),

  // Get user's complaints
  getUserComplaints: (contactInfo) => api.get(`/complaints/user/${contactInfo}`),

  // Update complaint status (Admin)
  updateComplaintStatus: (id, data) => api.put(`/complaints/${id}`, data),

  // Delete complaint (Admin)
  deleteComplaint: (id) => api.delete(`/complaints/${id}`)
};

export default api;
