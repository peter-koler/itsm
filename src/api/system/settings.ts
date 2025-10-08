import axios from 'axios';

export interface SystemSettings {
  id?: number;
  logo_url?: string;
  logo_filename?: string;
  idle_timeout_minutes?: number;
  created_at?: string;
  updated_at?: string;
}

export interface LogoUploadResponse {
  url: string;
  filename: string;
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

// System Settings API functions
export function getSystemSettings() {
  return apiClient.get<SystemSettings>('/settings');
}

export function updateSystemSettings(data: Partial<SystemSettings>) {
  return apiClient.put<SystemSettings>('/settings', data);
}

export function uploadLogo(file: File) {
  const formData = new FormData();
  formData.append('file', file);

  // Don't set Content-Type manually - let axios handle it
  return apiClient.post<LogoUploadResponse>('/settings/logo/upload', formData);
}

export function resetLogo() {
  return apiClient.delete<SystemSettings>('/settings/logo');
}

// Helper function to convert relative URLs to absolute URLs
export function getFullLogoUrl(logoUrl: string | undefined): string {
  if (!logoUrl) {
    return '';
  }

  // If it's already a full URL, return as is
  if (logoUrl.startsWith('http://') || logoUrl.startsWith('https://')) {
    return logoUrl;
  }

  // If it's a relative URL starting with /static, convert to full URL
  if (logoUrl.startsWith('/static/')) {
    return `${API_BASE_URL}${logoUrl}`;
  }

  // Return as is for other cases
  return logoUrl;
}
