import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import {
  getUsers,
  createUser,
  updateUser,
  updateUserStatus,
  resetUserPassword,
  deleteUser,
  deleteUsers,
  removeUserFromOrganization,
  exportUsers,
  type UserList,
  type UserCreateRequest,
  type UserUpdateRequest,
} from '@/api/system/user';

export const useUserStore = defineStore('systemUser', () => {
  // State
  const users = ref<UserList[]>([]);
  const total = ref(0);
  const currentPage = ref(1);
  const pageSize = ref(10);
  const loading = ref(false);
  const searchText = ref('');
  const statusFilter = ref<number | undefined>(undefined);
  const roleFilter = ref<string>('');
  const selectedOrgId = ref<number | undefined>(undefined);

  // Advanced filter state
  const advancedFilterVisible = ref(false);
  const activeFilters = ref<Record<string, any>>({});

  // Selected rows for batch operations
  const selectedRowKeys = ref<number[]>([]);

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
    // Prevent circular updates by ensuring we return a stable array reference
    const keys = selectedRowKeys.value;
    return Array.isArray(keys) ? [...keys] : [];
  });

  const filterTags = computed(() => {
    const tags: Array<{ key: string; label: string; value: any }> = [];

    if (searchText.value) {
      tags.push({ key: 'search', label: '搜索', value: searchText.value });
    }
    if (statusFilter.value !== undefined) {
      tags.push({
        key: 'status',
        label: '状态',
        value: statusFilter.value === 1 ? '启用' : '停用',
      });
    }
    if (roleFilter.value) {
      tags.push({
        key: 'role',
        label: '角色',
        value: roleFilter.value === 'admin' ? '管理员' : '普通用户',
      });
    }
    if (selectedOrgId.value) {
      tags.push({ key: 'org', label: '组织', value: '指定组织' });
    }

    return tags;
  });

  const hasActiveFilters = computed(() => filterTags.value.length > 0);

  // Helper function
  const updateActiveFilters = () => {
    activeFilters.value = {
      search: searchText.value,
      status: statusFilter.value,
      role: roleFilter.value,
      org_id: selectedOrgId.value,
    };
  };

  // Actions
  const fetchUsers = async () => {
    loading.value = true;
    try {
      const response = await getUsers({
        skip: (currentPage.value - 1) * pageSize.value,
        limit: pageSize.value,
        search: searchText.value || undefined,
        status: statusFilter.value,
        role: roleFilter.value || undefined,
        org_id: selectedOrgId.value,
      });

      users.value = response.data.items;
      total.value = response.data.total;
    } finally {
      loading.value = false;
    }
  };

  const createNewUser = async (data: UserCreateRequest) => {
    const response = await createUser(data);
    await fetchUsers();
    return response.data;
  };

  const updateExistingUser = async (id: number, data: UserUpdateRequest) => {
    const response = await updateUser(id, data);
    await fetchUsers();
    return response.data;
  };

  const updateStatus = async (id: number, status: number) => {
    const response = await updateUserStatus(id, status);
    await fetchUsers();
    return response.data;
  };

  const resetPassword = async (id: number) => {
    const response = await resetUserPassword(id);
    return response.data;
  };

  const deleteUserById = async (id: number) => {
    await deleteUser(id);
    await fetchUsers();
  };

  const batchDeleteUsers = async (userIds: number[]) => {
    await deleteUsers(userIds);
    await fetchUsers();
    selectedRowKeys.value = [];
  };

  const removeFromOrganization = async (userId: number, orgId: number) => {
    await removeUserFromOrganization(userId, orgId);
    await fetchUsers();
  };

  const exportUserList = async (orgId?: number) => {
    const response = await exportUsers(orgId);

    // Create download link
    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'users.csv');
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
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
    updateActiveFilters();
  };

  const setStatusFilter = (status: number | undefined) => {
    statusFilter.value = status;
    currentPage.value = 1;
    updateActiveFilters();
  };

  const setRoleFilter = (role: string) => {
    roleFilter.value = role;
    currentPage.value = 1;
    updateActiveFilters();
  };

  const setSelectedOrg = (orgId: number | undefined) => {
    selectedOrgId.value = orgId;
    // Clear selections when changing organization
    selectedRowKeys.value = [];
    currentPage.value = 1;
    updateActiveFilters();
  };

  const toggleAdvancedFilter = () => {
    advancedFilterVisible.value = !advancedFilterVisible.value;
  };

  const setSelectedRowKeys = (keys: number[]) => {
    const safeKeys = Array.isArray(keys) ? keys : [];
    // Only update if the keys actually changed to prevent circular updates
    if (JSON.stringify(selectedRowKeys.value) !== JSON.stringify(safeKeys)) {
      selectedRowKeys.value = safeKeys;
    }
  };

  const removeFilter = (filterKey: string) => {
    switch (filterKey) {
      case 'search':
        searchText.value = '';
        break;
      case 'status':
        statusFilter.value = undefined;
        break;
      case 'role':
        roleFilter.value = '';
        break;
      case 'org':
        selectedOrgId.value = undefined;
        break;
      default:
        // Unknown filter key, ignore silently
        break;
    }
    currentPage.value = 1;
    updateActiveFilters();
  };

  const clearFilters = () => {
    searchText.value = '';
    statusFilter.value = undefined;
    roleFilter.value = '';
    selectedOrgId.value = undefined;
    currentPage.value = 1;
    updateActiveFilters();
  };

  const reset = () => {
    users.value = [];
    total.value = 0;
    currentPage.value = 1;
    pageSize.value = 10;
    searchText.value = '';
    statusFilter.value = undefined;
    roleFilter.value = '';
    selectedOrgId.value = undefined;
    advancedFilterVisible.value = false;
    selectedRowKeys.value = [];
    activeFilters.value = {};
  };

  return {
    // State
    users,
    total,
    currentPage,
    pageSize,
    loading,
    searchText,
    statusFilter,
    roleFilter,
    selectedOrgId,
    advancedFilterVisible,
    selectedRowKeys,
    activeFilters,

    // Computed
    pagination,
    safeSelectedRowKeys,
    filterTags,
    hasActiveFilters,

    // Actions
    fetchUsers,
    createNewUser,
    updateExistingUser,
    updateStatus,
    resetPassword,
    deleteUserById,
    batchDeleteUsers,
    removeFromOrganization,
    exportUserList,
    setPage,
    setPageSize,
    setSearch,
    setStatusFilter,
    setRoleFilter,
    setSelectedOrg,
    toggleAdvancedFilter,
    setSelectedRowKeys,
    removeFilter,
    clearFilters,
    reset,
  };
});

export default useUserStore;
