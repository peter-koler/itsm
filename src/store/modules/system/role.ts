import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import {
  getRoles,
  createRole,
  updateRole,
  deleteRole,
  getRolePermissions,
  setRolePermissions,
  getRoleMembers,
  addRoleMembers,
  removeRoleMembers,
  getMenuTree,
  type Role,
  type RoleCreateRequest,
  type RoleUpdateRequest,
  type RoleListParams,
  type RolePermissionsRequest,
  type RoleMemberAddRequest,
  type RoleMemberRemoveRequest,
  type RoleMemberResponse,
  type MenuTreeNode,
} from '@/api/system/role';

export const useRoleStore = defineStore('systemRole', () => {
  // State
  const roles = ref<Role[]>([]);
  const total = ref(0);
  const currentPage = ref(1);
  const pageSize = ref(20);
  const loading = ref(false);
  const searchText = ref('');

  // Selected rows for batch operations
  const selectedRowKeys = ref<string[]>([]);

  // Current role being managed
  const currentRole = ref<Role | null>(null);
  const currentRolePermissions = ref<string[]>([]);
  const currentRoleMembers = ref<RoleMemberResponse[]>([]);

  // Menu tree for permission configuration
  const menuTree = ref<MenuTreeNode[]>([]);
  const menuTreeLoading = ref(false);

  // Computed
  const pagination = computed(() => ({
    current: currentPage.value,
    pageSize: pageSize.value,
    total: total.value,
    showTotal: true,
    showJumper: true,
    showPageSize: true,
  }));

  const safeSelectedRowKeys = computed(() => {
    const keys = selectedRowKeys.value;
    return Array.isArray(keys) ? [...keys] : [];
  });

  const hasActiveFilters = computed(() => {
    return searchText.value.length > 0;
  });

  // Actions
  const fetchRoles = async () => {
    loading.value = true;
    try {
      const params: RoleListParams = {
        skip: (currentPage.value - 1) * pageSize.value,
        limit: pageSize.value,
        search: searchText.value || undefined,
      };

      const response = await getRoles(params);
      roles.value = response.data.items;
      total.value = response.data.total;
    } finally {
      loading.value = false;
    }
  };

  const createNewRole = async (data: RoleCreateRequest) => {
    const response = await createRole(data);
    await fetchRoles();
    return response.data;
  };

  const updateExistingRole = async (
    roleId: string,
    data: RoleUpdateRequest
  ) => {
    const response = await updateRole(roleId, data);
    await fetchRoles();
    return response.data;
  };

  const deleteRoleById = async (roleId: string) => {
    await deleteRole(roleId);
    await fetchRoles();
  };

  const batchDeleteRoles = async (roleIds: string[]) => {
    await Promise.all(roleIds.map((id) => deleteRole(id)));
    await fetchRoles();
    selectedRowKeys.value = [];
  };

  const setPage = (page: number) => {
    currentPage.value = page;
  };

  const setPageSize = (size: number) => {
    pageSize.value = size;
    currentPage.value = 1;
  };

  const setSearch = (search: string) => {
    searchText.value = search;
    currentPage.value = 1;
  };

  const setSelectedRowKeys = (keys: string[]) => {
    const safeKeys = Array.isArray(keys) ? keys : [];
    // Only update if the keys actually changed to prevent circular updates
    if (JSON.stringify(selectedRowKeys.value) !== JSON.stringify(safeKeys)) {
      selectedRowKeys.value = safeKeys;
    }
  };

  const clearFilters = () => {
    searchText.value = '';
    currentPage.value = 1;
  };

  // Permission management
  const fetchMenuTree = async () => {
    menuTreeLoading.value = true;
    try {
      const response = await getMenuTree();
      menuTree.value = response.data;
    } finally {
      menuTreeLoading.value = false;
    }
  };

  const fetchRolePermissions = async (roleId: string) => {
    const response = await getRolePermissions(roleId);
    currentRolePermissions.value = response.data.permission_codes;
    return response.data;
  };

  const updateRolePermissions = async (
    roleId: string,
    permissionCodes: string[]
  ) => {
    const data: RolePermissionsRequest = { permission_codes: permissionCodes };
    const response = await setRolePermissions(roleId, data);
    currentRolePermissions.value = response.data.permission_codes;
    return response.data;
  };

  // Member management
  const fetchRoleMembers = async (roleId: string) => {
    const response = await getRoleMembers(roleId);
    currentRoleMembers.value = response.data;
    return response.data;
  };

  const addMembersToRole = async (
    roleId: string,
    data: RoleMemberAddRequest
  ) => {
    const response = await addRoleMembers(roleId, data);
    await fetchRoleMembers(roleId); // Refresh members list
    return response.data;
  };

  const removeMembersFromRole = async (roleId: string, userIds: number[]) => {
    const data: RoleMemberRemoveRequest = { user_ids: userIds };
    const response = await removeRoleMembers(roleId, data);
    await fetchRoleMembers(roleId); // Refresh members list
    return response.data;
  };

  // Set current role for management
  const setCurrentRole = (role: Role | null) => {
    currentRole.value = role;
    if (role) {
      // Clear previous data
      currentRolePermissions.value = [];
      currentRoleMembers.value = [];
    }
  };

  const reset = () => {
    roles.value = [];
    total.value = 0;
    currentPage.value = 1;
    pageSize.value = 20;
    searchText.value = '';
    selectedRowKeys.value = [];
    currentRole.value = null;
    currentRolePermissions.value = [];
    currentRoleMembers.value = [];
    menuTree.value = [];
  };

  return {
    // State
    roles,
    total,
    currentPage,
    pageSize,
    loading,
    searchText,
    selectedRowKeys,
    currentRole,
    currentRolePermissions,
    currentRoleMembers,
    menuTree,
    menuTreeLoading,

    // Computed
    pagination,
    safeSelectedRowKeys,
    hasActiveFilters,

    // Actions
    fetchRoles,
    createNewRole,
    updateExistingRole,
    deleteRoleById,
    batchDeleteRoles,
    setPage,
    setPageSize,
    setSearch,
    setSelectedRowKeys,
    clearFilters,

    // Permission management
    fetchMenuTree,
    fetchRolePermissions,
    updateRolePermissions,

    // Member management
    fetchRoleMembers,
    addMembersToRole,
    removeMembersFromRole,

    // Current role management
    setCurrentRole,
    reset,
  };
});

export default useRoleStore;
