import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:5000/api', // Adjust in production
});

// Request interceptor to add token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('ayux_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;
