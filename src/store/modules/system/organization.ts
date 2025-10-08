import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import {
  getOrganizations,
  getOrganizationTree,
  createOrganization,
  updateOrganization,
  updateOrganizationStatus,
  deleteOrganization,
  type Organization,
  type OrganizationCreateRequest,
  type OrganizationUpdateRequest,
} from '@/api/system/organization';

export const useOrganizationStore = defineStore('organization', () => {
  // State
  const organizations = ref<Organization[]>([]);
  const organizationTree = ref<Organization[]>([]);
  const total = ref(0);
  const currentPage = ref(1);
  const pageSize = ref(10);
  const loading = ref(false);
  const treeLoading = ref(false);
  const searchText = ref('');
  const statusFilter = ref<number | undefined>(undefined);
  const selectedOrgId = ref<number | undefined>(undefined);

  // Column configuration with localStorage persistence
  const defaultColumns = [
    'name',
    'code',
    'status',
    'user_count',
    'active_user_count',
    'operations',
  ];
  const visibleColumns = ref<string[]>(
    JSON.parse(
      localStorage.getItem('org_visible_columns') ||
        JSON.stringify(defaultColumns)
    )
  );

  // Computed
  const pagination = computed(() => ({
    current: currentPage.value,
    pageSize: pageSize.value,
    total: total.value,
    showTotal: true,
    showJumper: true,
    showPageSize: true,
  }));

  // Actions
  const fetchOrganizations = async () => {
    loading.value = true;
    try {
      const response = await getOrganizations({
        skip: (currentPage.value - 1) * pageSize.value,
        limit: pageSize.value,
        search: searchText.value || undefined,
        status: statusFilter.value,
      });

      organizations.value = response.data.items;
      total.value = response.data.total;
    } finally {
      loading.value = false;
    }
  };

  const fetchOrganizationTree = async () => {
    treeLoading.value = true;
    try {
      const response = await getOrganizationTree();
      organizationTree.value = response.data;
    } finally {
      treeLoading.value = false;
    }
  };

  const createNewOrganization = async (data: OrganizationCreateRequest) => {
    const response = await createOrganization(data);
    await Promise.all([fetchOrganizations(), fetchOrganizationTree()]);
    return response.data;
  };

  const updateExistingOrganization = async (
    id: number,
    data: OrganizationUpdateRequest
  ) => {
    const response = await updateOrganization(id, data);
    await Promise.all([fetchOrganizations(), fetchOrganizationTree()]);
    return response.data;
  };

  const updateStatus = async (id: number, status: number) => {
    const response = await updateOrganizationStatus(id, status);
    await Promise.all([fetchOrganizations(), fetchOrganizationTree()]);
    return response.data;
  };

  const deleteOrg = async (id: number) => {
    await deleteOrganization(id);
    await Promise.all([fetchOrganizations(), fetchOrganizationTree()]);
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

  const setStatusFilter = (status: number | undefined) => {
    statusFilter.value = status;
    currentPage.value = 1;
  };

  const setSelectedOrg = (orgId: number | undefined) => {
    selectedOrgId.value = orgId;
  };

  const setVisibleColumns = (columns: string[]) => {
    visibleColumns.value = columns;
    localStorage.setItem('org_visible_columns', JSON.stringify(columns));
  };

  const reset = () => {
    organizations.value = [];
    organizationTree.value = [];
    total.value = 0;
    currentPage.value = 1;
    pageSize.value = 10;
    searchText.value = '';
    statusFilter.value = undefined;
    selectedOrgId.value = undefined;
  };

  // Helper functions for tree operations
  const findNodeInTree = (
    tree: Organization[],
    id: number
  ): Organization | null => {
    return tree.reduce<Organization | null>((found, node) => {
      if (found) return found;
      if (node.id === id) return node;
      if (node.children) {
        return findNodeInTree(node.children, id);
      }
      return null;
    }, null);
  };

  const expandToNode = (tree: Organization[], targetId: number): number[] => {
    const path: number[] = [];

    const findPath = (
      nodes: Organization[],
      target: number,
      currentPath: number[]
    ): boolean => {
      return nodes.some((node) => {
        const newPath = [...currentPath, node.id];
        if (node.id === target) {
          path.push(...newPath);
          return true;
        }
        if (node.children && findPath(node.children, target, newPath)) {
          return true;
        }
        return false;
      });
    };

    findPath(tree, targetId, []);
    return path.slice(0, -1); // Remove the target node itself from expanded keys
  };

  return {
    // State
    organizations,
    organizationTree,
    total,
    currentPage,
    pageSize,
    loading,
    treeLoading,
    searchText,
    statusFilter,
    selectedOrgId,
    visibleColumns,

    // Computed
    pagination,

    // Actions
    fetchOrganizations,
    fetchOrganizationTree,
    createNewOrganization,
    updateExistingOrganization,
    updateStatus,
    deleteOrg,
    setPage,
    setPageSize,
    setSearch,
    setStatusFilter,
    setSelectedOrg,
    setVisibleColumns,
    reset,

    // Helper functions
    findNodeInTree,
    expandToNode,
  };
});

export default useOrganizationStore;
