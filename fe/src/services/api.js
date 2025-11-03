
import axios from 'axios';

const API_BASE = 'http://localhost:8080/api';
const api = axios.create({ baseURL: API_BASE });

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    if (!config.headers['Content-Type']) config.headers['Content-Type'] = 'application/json';
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      console.warn('401 - Token invalid, logging out');
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  login: (data) => api.post('/auth/login', data),
  register: (data) => api.post('/auth/register', data),
};

export const productAPI = {
  list: () => api.get('/products'),
  create: (productData, imageFile) => {
    const formData = new FormData();
    formData.append('product', new Blob([JSON.stringify(productData)], { type: 'application/json' }));
    if (imageFile) formData.append('image', imageFile);
    return api.post('/products', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
  },
  update: (id, productData, imageFile) => {
    const formData = new FormData();
    formData.append('product', new Blob([JSON.stringify(productData)], { type: 'application/json' }));
    if (imageFile) formData.append('image', imageFile);
    return api.put(`/products/${id}`, formData, { headers: { 'Content-Type': 'multipart/form-data' } });
  },
  delete: (id) => api.delete(`/products/${id}`)
};

export const tableAPI = {
  list: () => api.get('/tables'),
  create: (data) => api.post('/tables', data),
  update: (id, status) => api.put(`/tables/${id}`, status, { headers: { 'Content-Type': 'text/plain' } }),
  delete: (id) => api.delete(`/tables/${id}`)
};

export const orderAPI = {
  create: (data) => api.post('/orders', data),
  list: () => api.get('/orders'),
  updateStatus: (id, status) => api.put(`/orders/${id}/status`, status),
  payOrder: (id) => api.put(`/orders/${id}/pay`)
};

export const reportAPI = {
  dailyRevenue: (date) => api.get(`/orders/reports/daily-revenue?date=${date}`),
  dailyCustomers: (date) => api.get(`/orders/reports/daily-customers?date=${date}`)
};
