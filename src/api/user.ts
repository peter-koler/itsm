import axios from 'axios';
import type { RouteRecordNormalized } from 'vue-router';
import { login as fastApiLogin } from '@/api/system/auth';

export interface LoginData {
  username: string;
  password: string;
}

export interface LoginRes {
  token?: string;
  access_token?: string;
}

export interface UserRole {
  id: string;
  name: string;
  code: string;
  description?: string;
}

export interface CurrentUserInfo {
  id: number;
  username: string;
  name: string;
  email?: string;
  phone?: string;
  status: number;
  role: string; // Legacy role field
  roles: UserRole[];
  permissions: string[];
  organizations: string[];
  created_at: string;
  updated_at: string;
}

// Update the base URL for our backend
const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

// Create a custom axios instance for our backend
const apiClient = axios.create({
  baseURL: `${API_BASE_URL}/api`,
  timeout: 10000,
});

// Add request interceptor to include auth token
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      if (!config.headers) {
        config.headers = {};
      }
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Add response interceptor for error handling
apiClient.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export function login(data: LoginData) {
  // Use our FastAPI login endpoint
  return fastApiLogin(data).then((response) => ({
    data: {
      token: response.data.access_token,
      access_token: response.data.access_token,
    },
  }));
}

export function logout() {
  return axios.post<LoginRes>('/api/user/logout');
}

export function getUserInfo() {
  return apiClient.get<CurrentUserInfo>('/users/me');
}

export function getMenuList() {
  return axios.post<RouteRecordNormalized[]>('/api/user/menu');
}
