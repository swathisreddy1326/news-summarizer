// services/api.js — Axios instance + interceptors
import axios from 'axios';
import toast from 'react-hot-toast';

const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || '/api',
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

// Request interceptor - attach token
api.interceptors.request.use(
  config => {
    const token = localStorage.getItem('cb_token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  err => Promise.reject(err)
);

// Response interceptor - global error handling
api.interceptors.response.use(
  res => res,
  err => {
    const message = err.response?.data?.error || err.message || 'Something went wrong';
    if (err.response?.status === 401) {
      localStorage.removeItem('cb_token');
      if (window.location.pathname !== '/login') window.location.href = '/login';
    } else if (err.response?.status === 429) {
      toast.error('Rate limit reached. Please wait a moment.');
    } else if (err.response?.status >= 500) {
      toast.error('Server error. Please try again.');
    }
    return Promise.reject({ ...err, message });
  }
);

export default api;

// ── News API ──────────────────────────────────────────────────
export const newsApi = {
  getNews: (params) => api.get('/news', { params }),
  search: (params) => api.get('/news/search', { params }),
  getTrending: () => api.get('/news/trending'),
  summarize: (data) => api.post('/news/summarize', data),
};

// ── Auth API ──────────────────────────────────────────────────
export const authApi = {
  login: (data) => api.post('/auth/login', data),
  register: (data) => api.post('/auth/register', data),
  me: () => api.get('/auth/me'),
};

// ── User API ──────────────────────────────────────────────────
export const userApi = {
  getProfile: () => api.get('/user/profile'),
  updateProfile: (data) => api.put('/user/profile', data),
  getAvatarUploadUrl: (fileType) => api.get('/user/avatar-upload-url', { params: { fileType } }),
  addBookmark: (data) => api.post('/user/bookmark', data),
  getBookmarks: () => api.get('/user/bookmarks'),
  getHistory: () => api.get('/user/history'),
  addToHistory: (data) => api.post('/user/history', data),
};

// ── Admin API ─────────────────────────────────────────────────
export const adminApi = {
  getUsers: (params) => api.get('/admin/users', { params }),
  updateRole: (userId, role) => api.patch(`/admin/users/${userId}/role`, { role }),
  toggleStatus: (userId) => api.patch(`/admin/users/${userId}/status`),
  getAnalytics: () => api.get('/admin/analytics'),
};
