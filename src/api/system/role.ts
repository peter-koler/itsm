import axios from 'axios';

export interface Role {
  id: string;
  name: string;
  code: string;
  description?: string;
  created_at: string;
  updated_at: string;
}

export interface RoleCreateRequest {
  name: string;
  code: string;
  description?: string;
}

export interface RoleUpdateRequest {
  name?: string;
  code?: string;
  description?: string;
}

export interface RoleListResponse {
  items: Role[];
  total: number;
  page: number;
  per_page: number;
  pages: number;
}

export interface RolePermissionsRequest {
  permission_codes: string[];
}

export interface RolePermissionsResponse {
  role_id: string;
  permission_codes: string[];
}

export interface RoleMemberAddRequest {
  user_ids?: number[];
  org_ids?: number[];
}

export interface RoleMemberRemoveRequest {
  user_ids: number[];
}

export interface RoleMemberResponse {
  id: number;
  username: string;
  name: string;
  email?: string;
  organizations: string[];
}

export interface RoleListParams {
  skip?: number;
  limit?: number;
  search?: string;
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

// Get roles with pagination and search
export function getRoles(params: RoleListParams = {}) {
  return apiClient.get<RoleListResponse>('/roles/', {
    params: {
      skip: params.skip || 0,
      limit: params.limit || 20,
      search: params.search,
    },
  });
}

// Create a new role
export function createRole(data: RoleCreateRequest) {
  return apiClient.post<Role>('/roles/', data);
}

// Get a specific role
export function getRole(roleId: string) {
  return apiClient.get<Role>(`/roles/${roleId}`);
}

// Update a role
export function updateRole(roleId: string, data: RoleUpdateRequest) {
  return apiClient.put<Role>(`/roles/${roleId}`, data);
}

// Delete a role
export function deleteRole(roleId: string) {
  return apiClient.delete<Role>(`/roles/${roleId}`);
}

// Get role permissions
export function getRolePermissions(roleId: string) {
  return apiClient.get<RolePermissionsResponse>(`/roles/${roleId}/permissions`);
}

// Set role permissions
export function setRolePermissions(
  roleId: string,
  data: RolePermissionsRequest
) {
  return apiClient.post<RolePermissionsResponse>(
    `/roles/${roleId}/permissions`,
    data
  );
}

// Get role members
export function getRoleMembers(roleId: string) {
  return apiClient.get<RoleMemberResponse[]>(`/roles/${roleId}/members`);
}

// Add members to role
export function addRoleMembers(roleId: string, data: RoleMemberAddRequest) {
  return apiClient.post<{ message: string }>(`/roles/${roleId}/members`, data);
}

// Remove members from role
export function removeRoleMembers(
  roleId: string,
  data: RoleMemberRemoveRequest
) {
  return apiClient.delete<{ message: string }>(`/roles/${roleId}/members`, {
    data,
  });
}

// Menu APIs
export interface MenuTreeNode {
  id: string;
  parent_id?: string;
  name: string;
  path?: string;
  permission_code: string;
  sort_order: number;
  icon?: string;
  children: MenuTreeNode[];
}

// Get menu tree for permission configuration
export function getMenuTree() {
  return apiClient.get<MenuTreeNode[]>('/menus/tree');
}
