import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

const api = axios.create({
  baseURL: API_BASE,
  headers: { 'Content-Type': 'application/json' }
});

// Add auth token to requests if available
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('fairshare_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const billionairesApi = {
  list: (params) => api.get('/billionaires', { params }),
  get: (id) => api.get(`/billionaires/${id}`)
};

export const occupationsApi = {
  list: (params) => api.get('/occupations', { params }),
  get: (id) => api.get(`/occupations/${id}`)
};

export const budgetsApi = {
  list: (params) => api.get('/budgets', { params }),
  get: (id) => api.get(`/budgets/${id}`),
  categories: () => api.get('/budgets/categories')
};

export const comparisonsApi = {
  create: (data) => api.post('/comparisons', data),
  get: (slug) => api.get(`/comparisons/${slug}`),
  list: (params) => api.get('/comparisons', { params }),
  calculate: (config) => api.post('/comparisons/calculate', { config })
};

export const authApi = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  me: () => api.get('/auth/me')
};

export default api;
