import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('edumern_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export function extractErrorMessage(error, fallback = 'Đã xảy ra lỗi, vui lòng thử lại') {
  return error?.response?.data?.message || error?.message || fallback;
}

export function resolveFileUrl(path) {
  if (!path) return '';
  if (/^https?:\/\//i.test(path)) return path;
  if (API_BASE_URL.startsWith('http')) {
    const origin = API_BASE_URL.replace(/\/api\/?$/, '');
    return `${origin}${path}`;
  }
  return path;
}

export default api;
