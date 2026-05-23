import axios from 'axios';

const BASE = 'https://api.skup.ge/v1';

export const api = axios.create({ baseURL: BASE });

api.interceptors.request.use((config) => {
  const token = typeof window !== 'undefined' ? localStorage.getItem('admin_token') : null;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (r) => r,
  (err) => {
    if (err.response?.status === 401 && typeof window !== 'undefined') {
      localStorage.removeItem('admin_token');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

export const authApi = {
  login: (identifier: string, password: string) => api.post('/auth/login', { identifier, password }),
  me: () => api.get('/auth/me'),
};

export const statsApi = {
  overview: () => api.get('/admin/stats'),
  bookingsChart: () => api.get('/admin/stats/bookings-chart'),
  topRestaurants: () => api.get('/admin/stats/top-restaurants'),
};

export const restaurantsApi = {
  getAll: (params?: Record<string, any>) => api.get('/admin/restaurants', { params }),
  getById: (id: string) => api.get(`/admin/restaurants/${id}`),
  create: (data: Record<string, any>) => api.post('/admin/restaurants', data),
  update: (id: string, data: Record<string, any>) => api.patch(`/admin/restaurants/${id}`, data),
  updateStatus: (id: string, status: string) => api.patch(`/admin/restaurants/${id}/status`, { status }),
  delete: (id: string) => api.delete(`/admin/restaurants/${id}`),
};

export const bookingsApi = {
  getAll: (params?: Record<string, any>) => api.get('/admin/bookings', { params }),
  getById: (id: string) => api.get(`/admin/bookings/${id}`),
  updateStatus: (id: string, status: string) => api.patch(`/bookings/${id}/status`, { status }),
};

export const usersApi = {
  getAll: (params?: Record<string, any>) => api.get('/admin/users', { params }),
  getById: (id: string) => api.get(`/admin/users/${id}`),
  updateStatus: (id: string, status: 'active' | 'blocked') => api.patch(`/admin/users/${id}/status`, { status }),
  updateRole: (id: string, role: string) => api.patch(`/admin/users/${id}/role`, { role }),
  verifyEmail: (id: string) => api.patch(`/admin/users/${id}/verify-email`),
  delete: (id: string) => api.delete(`/admin/users/${id}`),
};

export const reviewsApi = {
  getAll: (params?: Record<string, any>) => api.get('/admin/reviews', { params }),
  updateStatus: (id: string, status: 'approved' | 'hidden') => api.patch(`/admin/reviews/${id}/status`, { status }),
  delete: (id: string) => api.delete(`/admin/reviews/${id}`),
};

export const cuisinesApi = {
  getAll: () => api.get('/cuisines'),
  create: (data: { name: string; slug: string; icon?: string }) => api.post('/admin/cuisines', data),
  update: (id: string, data: { name?: string; slug?: string; icon?: string }) => api.patch(`/admin/cuisines/${id}`, data),
  delete: (id: string) => api.delete(`/admin/cuisines/${id}`),
};

export const notificationsApi = {
  sendAll: (title: string, body: string) => api.post('/admin/notifications/send-all', { title, body }),
  sendUser: (userId: string, title: string, body: string) => api.post(`/admin/notifications/send-user/${userId}`, { title, body }),
};

export const collectionsApi = {
  getAll: () => api.get('/admin/collections'),
  create: (data: Record<string, any>) => api.post('/admin/collections', data),
  update: (id: string, data: Record<string, any>) => api.patch(`/admin/collections/${id}`, data),
  delete: (id: string) => api.delete(`/admin/collections/${id}`),
  reorder: (orders: { id: string; sortOrder: number }[]) => api.patch('/admin/collections/reorder', { orders }),
};

export const homeSectionsApi = {
  getAll: () => api.get('/admin/home-sections'),
  toggle: (key: string) => api.patch(`/admin/home-sections/${key}/toggle`),
  reorder: (orders: { sectionKey: string; sortOrder: number }[]) => api.patch('/admin/home-sections/reorder', { orders }),
};

export const mailApi = {
  getRecipients: () => api.get('/admin/mail/recipients'),
  getCampaigns: () => api.get('/admin/mail/campaigns'),
  send: (data: { subject: string; html: string; toAll?: boolean; emails?: string[] }) => api.post('/admin/mail/send', data),
  test: (data: { subject: string; html: string; email: string }) => api.post('/admin/mail/test', data),
};
