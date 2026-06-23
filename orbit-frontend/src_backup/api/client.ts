import axios from 'axios';
import { auth } from '@/config/firebase';

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add interceptor to append Firebase Auth Token to every request
apiClient.interceptors.request.use(
  async (config) => {
    const token = localStorage.getItem('orbit_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export default apiClient;
