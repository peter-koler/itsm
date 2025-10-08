import axios from 'axios';

export interface Organization {
  id: number;
  name: string;
  code: string;
  status: number;
  parent_id?: number;
  created_at: string;
  updated_at: string;
  children?: Organization[];
  user_count?: number;
  active_user_count?: number;
}

export interface OrganizationCreateRequest {
  name: string;
  code: string;
  status?: number;
  parent_id?: number;
}

export interface OrganizationUpdateRequest {
  name?: string;
  code?: string;
  status?: number;
  parent_id?: number;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  size: number;
  pages: number;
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
    // FastAPI returns data directly, not wrapped in a response object
    return response;
  },
  (error) => {
    // Handle error responses
    if (error.response?.status === 401) {
      // Redirect to login if unauthorized
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Organization API functions
export function getOrganizations(params?: {
  skip?: number;
  limit?: number;
  search?: string;
  status?: number;
}) {
  return apiClient.get<PaginatedResponse<Organization>>('/organizations/', {
    params,
  });
}

export function getOrganizationTree() {
  return apiClient.get<Organization[]>('/organizations/tree');
}

export function getOrganization(id: number) {
  return apiClient.get<Organization>(`/organizations/${id}`);
}

export function createOrganization(data: OrganizationCreateRequest) {
  return apiClient.post<Organization>('/organizations/', data);
}

export function updateOrganization(
  id: number,
  data: OrganizationUpdateRequest
) {
  return apiClient.put<Organization>(`/organizations/${id}`, data);
}

export function updateOrganizationStatus(id: number, status: number) {
  return apiClient.patch<Organization>(`/organizations/${id}/status`, {
    status,
  });
}

export function deleteOrganization(id: number) {
  return apiClient.delete(`/organizations/${id}`);
}
