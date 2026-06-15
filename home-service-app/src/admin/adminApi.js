import axios from 'axios';

const API_BASE = 'http://127.0.0.1:8000/api';

const adminApi = axios.create({ baseURL: API_BASE });

adminApi.interceptors.request.use((config) => {
  const token = localStorage.getItem('adminAccessToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

adminApi.interceptors.response.use(
  (res) => res,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('adminAccessToken');
      localStorage.removeItem('adminRefreshToken');
      if (!window.location.pathname.includes('/admin/login')) {
        window.location.href = '/admin/login';
      }
    }
    return Promise.reject(error);
  }
);

export const adminLogin = (email, password) =>
  adminApi.post('/admin/login/', { email, password });

export const adminFirebaseLogin = (firebase_token) =>
  adminApi.post('/admin/firebase-login/', { firebase_token });

export const fetchAdminMe = () => adminApi.get('/admin/me/');

export const fetchDashboardStats = () => adminApi.get('/admin/stats/');

export const fetchAdminUsers = (params) => adminApi.get('/admin/users/', { params });

export const updateAdminUser = (id, data) => adminApi.patch(`/admin/users/${id}/`, data);

export const fetchAdminServices = (params) => adminApi.get('/admin/services/', { params });

export const deleteAdminService = (id) => adminApi.delete(`/admin/services/${id}/`);

export const fetchAdminBookings = (params) => adminApi.get('/admin/bookings/', { params });

export const updateAdminBooking = (id, data) => adminApi.patch(`/admin/bookings/${id}/`, data);

export const fetchAdminMessages = (params) => adminApi.get('/admin/messages/', { params });

export const updateAdminMessage = (id, data) => adminApi.patch(`/admin/messages/${id}/`, data);

export const deleteAdminMessage = (id) => adminApi.delete(`/admin/messages/${id}/`);

export const fetchActivityLogs = (params) => adminApi.get('/admin/activity-logs/', { params });

export default adminApi;
