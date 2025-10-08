import axios from 'axios';

export interface UserList {
  id: number;
  username: string;
  name: string;
  email?: string;
  phone?: string;
  status: number;
  role: string;
  created_at: string;
  updated_at: string;
  organizations: string[];
}

export interface User {
  id: number;
  username: string;
  name: string;
  email?: string;
  phone?: string;
  status: number;
  role: string;
  created_at: string;
  updated_at: string;
}

export interface UserCreateRequest {
  username: string;
  password: string;
  name: string;
  email?: string;
  phone?: string;
  status?: number;
  role?: string;
  organization_ids: number[];
}

export interface UserUpdateRequest {
  username?: string;
  name?: string;
  email?: string;
  phone?: string;
  status?: number;
  role?: string;
  organization_ids?: number[];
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

// User API functions
export function getUsers(params?: {
  skip?: number;
  limit?: number;
  search?: string;
  status?: number;
  role?: string;
  org_id?: number;
}) {
  return apiClient.get<PaginatedResponse<UserList>>('/users/', {
    params,
  });
}

export function getUser(id: number) {
  return apiClient.get<User>(`/users/${id}`);
}

export function createUser(data: UserCreateRequest) {
  return apiClient.post<User>('/users/', data);
}

export function updateUser(id: number, data: UserUpdateRequest) {
  return apiClient.put<User>(`/users/${id}`, data);
}

export function updateUserStatus(id: number, status: number) {
  return apiClient.patch<User>(`/users/${id}/status`, { status });
}

export function resetUserPassword(id: number) {
  return apiClient.patch<{ message: string; new_password: string }>(
    `/users/${id}/reset-password`
  );
}

export function deleteUser(id: number) {
  return apiClient.delete(`/users/${id}`);
}

export function deleteUsers(userIds: number[]) {
  return apiClient.delete('/users/batch', { data: userIds });
}

export function removeUserFromOrganization(userId: number, orgId: number) {
  return apiClient.patch(`/users/${userId}/remove-from-org/${orgId}`);
}

export function exportUsers(orgId?: number) {
  return apiClient.get('/users/export', {
    params: orgId !== undefined ? { org_id: orgId } : {},
    responseType: 'blob',
  });
}
