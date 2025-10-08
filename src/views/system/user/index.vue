<template>
  <div class="container">
    <Breadcrumb :items="breadcrumb" />
    <a-card class="general-card" :title="$t('menu.system.user')">
      <a-row :gutter="16">
        <!-- Left Side: Organization Tree -->
        <a-col :span="6">
          <a-card title="组织架构" size="small" :bordered="false">
            <a-spin :loading="organizationStore.treeLoading">
              <a-tree
                v-model:selected-keys="selectedOrgKeys"
                :data="organizationTreeWithAll"
                :show-line="true"
                :block-node="true"
                @select="handleOrgSelect"
              >
                <template #title="nodeData">
                  <span class="tree-node-title">
                    {{ nodeData.title }}
                    <a-tag
                      v-if="nodeData.user_count !== undefined"
                      size="small"
                      class="ml-1"
                    >
                      {{ nodeData.user_count }}
                    </a-tag>
                  </span>
                </template>
              </a-tree>
            </a-spin>
          </a-card>
        </a-col>

        <!-- Right Side: User Management -->
        <a-col :span="18">
          <!-- Operation Bar -->
          <div class="mb-4">
            <a-space>
              <a-button type="primary" @click="showCreateModal">
                <template #icon>
                  <icon-plus />
                </template>
                创建用户
              </a-button>
              <a-button
                :disabled="userStore.safeSelectedRowKeys.length === 0"
                @click="handleBatchDelete"
              >
                <template #icon>
                  <icon-delete />
                </template>
                批量删除
                <span v-if="userStore.safeSelectedRowKeys.length > 0">
                  ({{ userStore.safeSelectedRowKeys.length }})
                </span>
              </a-button>
              <a-button @click="handleExport">
                <template #icon>
                  <icon-download />
                </template>
                导出用户
              </a-button>
            </a-space>
          </div>

          <!-- Selection Summary Bar -->
          <div v-if="userStore.users.length > 0" class="mb-4">
            <a-space>
              <a-typography-text type="secondary">
                共 {{ userStore.users.length }} 条记录
                <span v-if="userStore.safeSelectedRowKeys.length > 0">
                  ，已选择 {{ userStore.safeSelectedRowKeys.length }} 项
                </span>
              </a-typography-text>
              <a-divider direction="vertical" />
              <a-button
                :disabled="userStore.users.length === 0"
                type="text"
                size="small"
                @click="handleSelectAll"
              >
                {{ isAllSelected ? '取消全选' : '全选' }}
              </a-button>
              <a-button
                v-if="userStore.safeSelectedRowKeys.length > 0"
                type="text"
                size="small"
                @click="handleClearSelection"
              >
                清空选择
              </a-button>
            </a-space>
          </div>

          <!-- Search and Filter Bar -->
          <div class="mb-4">
            <a-space>
              <a-input
                v-model="userStore.searchText"
                placeholder="搜索用户名、姓名、邮箱或手机号"
                style="width: 300px"
                allow-clear
                @input="handleSearchDebounced"
              >
                <template #prefix>
                  <icon-search />
                </template>
              </a-input>
              <a-button type="primary" @click="handleSearch">
                <template #icon>
                  <icon-search />
                </template>
                搜索
              </a-button>
              <a-button @click="userStore.toggleAdvancedFilter">
                {{ userStore.advancedFilterVisible ? '收起筛选' : '高级筛选' }}
              </a-button>
              <a-button
                v-if="userStore.hasActiveFilters"
                @click="handleClearFilters"
              >
                清空筛选
              </a-button>
            </a-space>
          </div>

          <!-- Active Filters Display -->
          <div v-if="userStore.hasActiveFilters" class="mb-4">
            <a-space wrap>
              <span class="filter-label">当前筛选：</span>
              <a-tag
                v-for="tag in userStore.filterTags"
                :key="tag.key"
                closable
                @close="userStore.removeFilter(tag.key)"
              >
                {{ tag.label }}：{{ tag.value }}
              </a-tag>
            </a-space>
          </div>

          <!-- Advanced Filter -->
          <div
            v-if="userStore.advancedFilterVisible"
            class="mb-4 p-4 bg-gray-50 rounded"
          >
            <a-row :gutter="16">
              <a-col :span="6">
                <a-select
                  v-model="userStore.statusFilter"
                  placeholder="状态"
                  style="width: 100%"
                  allow-clear
                  @change="handleSearch"
                >
                  <a-option :value="undefined">全部状态</a-option>
                  <a-option :value="1">启用</a-option>
                  <a-option :value="0">停用</a-option>
                </a-select>
              </a-col>
              <a-col :span="6">
                <a-select
                  v-model="userStore.roleFilter"
                  placeholder="角色"
                  style="width: 100%"
                  allow-clear
                  @change="handleSearch"
                >
                  <a-option value="">全部角色</a-option>
                  <a-option value="admin">管理员</a-option>
                  <a-option value="user">普通用户</a-option>
                </a-select>
              </a-col>
              <a-col :span="6">
                <a-button type="primary" @click="handleSearch">搜索</a-button>
              </a-col>
              <a-col :span="6">
                <a-button @click="handleClearFilters">清空筛选</a-button>
              </a-col>
            </a-row>
          </div>

          <!-- User Table -->
          <a-skeleton
            v-if="userStore.loading"
            :loading="true"
            :animation="true"
          >
            <a-skeleton-line :rows="8" />
          </a-skeleton>

          <a-table
            v-else
            v-model:selected-keys="selectedRowKeys"
            row-key="id"
            :columns="columns"
            :data="userStore.users"
            :pagination="userStore.pagination"
            :row-selection="rowSelection"
            :scroll="{ x: 'max-content' }"
            @page-change="handlePageChange"
            @page-size-change="handlePageSizeChange"
          >
            <template #status="{ record }">
              <a-switch
                :model-value="record.status === 1"
                :loading="switchLoading[record.id]"
                @change="
                  (value) => handleStatusChange(record.id, value ? 1 : 0)
                "
              />
            </template>

            <template #role="{ record }">
              <a-tag :color="record.role === 'admin' ? 'red' : 'blue'">
                {{ record.role === 'admin' ? '管理员' : '普通用户' }}
              </a-tag>
            </template>

            <template #organizations="{ record }">
              <a-space wrap>
                <template v-if="record.organizations.length <= 3">
                  <a-tag
                    v-for="org in record.organizations"
                    :key="org"
                    color="blue"
                  >
                    {{ org }}
                  </a-tag>
                </template>
                <template v-else>
                  <a-tag
                    v-for="org in record.organizations.slice(0, 2)"
                    :key="org"
                    color="blue"
                  >
                    {{ org }}
                  </a-tag>
                  <a-popover title="所属组织" trigger="hover">
                    <a-tag color="gray">
                      +{{ record.organizations.length - 2 }}
                    </a-tag>
                    <template #content>
                      <div class="max-w-xs">
                        <a-space wrap>
                          <a-tag
                            v-for="org in record.organizations"
                            :key="org"
                            color="blue"
                            size="small"
                          >
                            {{ org }}
                          </a-tag>
                        </a-space>
                      </div>
                    </template>
                  </a-popover>
                </template>
              </a-space>
            </template>

            <template #operations="{ record }">
              <a-space>
                <a-tooltip content="编辑">
                  <a-button
                    type="text"
                    size="small"
                    @click="showEditModal(record)"
                  >
                    <template #icon><icon-edit /></template>
                  </a-button>
                </a-tooltip>

                <a-tooltip content="重置密码">
                  <a-button
                    type="text"
                    size="small"
                    @click="handleResetPassword(record.id)"
                  >
                    <template #icon><icon-lock /></template>
                  </a-button>
                </a-tooltip>

                <a-popconfirm
                  content="确定要删除这个用户吗？"
                  @ok="handleDelete(record.id)"
                >
                  <a-tooltip content="删除">
                    <a-button type="text" status="danger" size="small">
                      <template #icon><icon-delete /></template>
                    </a-button>
                  </a-tooltip>
                </a-popconfirm>
              </a-space>
            </template>

            <!-- Empty state -->
            <template #empty>
              <a-empty description="该组织下暂无用户">
                <a-button type="primary" @click="showCreateModal">
                  立即创建用户
                </a-button>
              </a-empty>
            </template>
          </a-table>
        </a-col>
      </a-row>
    </a-card>

    <!-- Create/Edit Modal -->
    <a-modal
      v-model:visible="modalVisible"
      :title="isEdit ? '编辑用户' : '创建用户'"
      width="600px"
      @ok="handleSubmit"
      @cancel="handleCancel"
    >
      <a-form
        ref="formRef"
        :model="formData"
        :rules="formRules"
        layout="vertical"
      >
        <a-row :gutter="16">
          <a-col :span="12">
            <a-form-item label="用户名" field="username">
              <a-input
                v-model="formData.username"
                placeholder="请输入用户名"
                :disabled="isEdit"
              />
              <template #extra>
                <span v-if="isEdit" class="text-gray-500">
                  用户名创建后不可修改
                </span>
              </template>
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="姓名" field="name">
              <a-input v-model="formData.name" placeholder="请输入姓名" />
            </a-form-item>
          </a-col>
        </a-row>
        <a-row :gutter="16">
          <a-col :span="12">
            <a-form-item label="邮箱" field="email">
              <a-input v-model="formData.email" placeholder="请输入邮箱" />
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="手机号" field="phone">
              <a-input v-model="formData.phone" placeholder="请输入手机号" />
            </a-form-item>
          </a-col>
        </a-row>
        <a-row :gutter="16">
          <a-col :span="12">
            <a-form-item label="角色" field="role">
              <a-select v-model="formData.role">
                <a-option value="user">普通用户</a-option>
                <a-option value="admin">管理员</a-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="状态" field="status">
              <a-select v-model="formData.status">
                <a-option :value="1">启用</a-option>
                <a-option :value="0">停用</a-option>
              </a-select>
            </a-form-item>
          </a-col>
        </a-row>
        <a-form-item v-if="!isEdit" label="密码" field="password">
          <a-input-password
            v-model="formData.password"
            placeholder="请输入密码"
          />
        </a-form-item>
        <a-form-item label="所属组织" field="organization_ids">
          <a-tree-select
            v-model="formData.organization_ids"
            :data="organizationTreeOptions"
            placeholder="选择组织（可多选）"
            multiple
            allow-clear
            allow-search
            :tree-props="{
              checkable: true,
              checkStrictly: true,
            }"
          />
        </a-form-item>
      </a-form>
    </a-modal>

    <!-- Password Reset Result Modal -->
    <a-modal
      v-model:visible="passwordResetVisible"
      title="密码重置成功"
      :footer="false"
    >
      <a-result status="success" :title="`用户 ${resetUserName} 的密码已重置`">
        <template #subtitle>
          <div class="text-center">
            <p
              >新密码：<strong class="text-primary">{{
                newPassword
              }}</strong></p
            >
            <a-button type="primary" size="small" @click="copyPassword">
              <template #icon><icon-copy /></template>
              一键复制
            </a-button>
          </div>
        </template>
        <template #extra>
          <div class="text-center">
            <p class="text-gray-500"
              >请将新密码告知用户，建议用户首次登录后修改密码。</p
            >
          </div>
        </template>
      </a-result>
    </a-modal>
  </div>
</template>

<script setup lang="ts">
  import { ref, computed, onMounted, reactive, watch } from 'vue';
  import { Message, Modal } from '@arco-design/web-vue';
  import { useUserStore } from '@/store/modules/system/user';
  import { useOrganizationStore } from '@/store/modules/system/organization';
  import type { UserList, UserCreateRequest } from '@/api/system/user';
  import type { Organization } from '@/api/system/organization';
  import Breadcrumb from '@/components/breadcrumb/index.vue';

  // Simple debounce implementation
  function debounce<T extends (...args: any[]) => any>(
    func: T,
    wait: number
  ): (...args: Parameters<T>) => void {
    let timeout: number;
    return (...args: Parameters<T>) => {
      clearTimeout(timeout);
      timeout = window.setTimeout(() => func(...args), wait);
    };
  }

  const userStore = useUserStore();
  const organizationStore = useOrganizationStore();

  // Selected row keys for table
  const selectedRowKeys = ref<number[]>([]);

  // Breadcrumb
  const breadcrumb = ['menu.system', 'menu.system.user'];

  // Tree selection
  const selectedOrgKeys = ref<string[]>(['all']);

  // Table state
  const switchLoading = ref<Record<number, boolean>>({});

  // Modal state
  const modalVisible = ref(false);
  const isEdit = ref(false);
  const editingId = ref<number | undefined>();

  // Password reset modal
  const passwordResetVisible = ref(false);
  const newPassword = ref('');
  const resetUserName = ref('');

  // Form state
  const formRef = ref();
  const formData = reactive<Partial<UserCreateRequest & { id?: number }>>({
    username: '',
    name: '',
    email: '',
    phone: '',
    password: '',
    role: 'user',
    status: 1,
    organization_ids: [],
  });

  const formRules = {
    username: [{ required: true, message: '请输入用户名' }],
    name: [{ required: true, message: '请输入姓名' }],
    role: [{ required: true, message: '请选择角色' }],
    status: [{ required: true, message: '请选择状态' }],
    password: [
      { required: true, message: '请输入密码' },
      { min: 6, message: '密码长度至少6位' },
    ],
    organization_ids: [{ required: true, message: '请选择所属组织' }],
  };

  // Helper functions
  const transformToTreeData = (data: Organization[]): any[] => {
    return data.map((item) => ({
      key: item.id.toString(),
      title: item.name,
      id: item.id,
      user_count: item.user_count,
      children: item.children ? transformToTreeData(item.children) : [],
    }));
  };

  const transformToSelectOptions = (data: Organization[]): any[] => {
    const options: any[] = [];

    const addOptions = (items: Organization[], level = 0) => {
      items.forEach((item) => {
        options.push({
          key: item.id,
          title: '  '.repeat(level) + item.name,
          value: item.id,
          checkable: true,
        });
        if (item.children) {
          addOptions(item.children, level + 1);
        }
      });
    };

    addOptions(data);
    return options;
  };

  const resetForm = () => {
    formData.username = '';
    formData.name = '';
    formData.email = '';
    formData.phone = '';
    formData.password = '';
    formData.role = 'user';
    formData.status = 1;
    formData.organization_ids = [];
    editingId.value = undefined;
    formRef.value?.clearValidate();
  };

  const handleSearch = async () => {
    await userStore.fetchUsers();
  };

  // Table columns
  const columns = [
    {
      title: '用户名',
      dataIndex: 'username',
      width: 120,
      ellipsis: true,
      tooltip: true,
    },
    {
      title: '姓名',
      dataIndex: 'name',
      width: 100,
      ellipsis: true,
      tooltip: true,
    },
    {
      title: '邮箱',
      dataIndex: 'email',
      width: 180,
      ellipsis: true,
      tooltip: true,
    },
    {
      title: '手机号',
      dataIndex: 'phone',
      width: 130,
    },
    {
      title: '角色',
      dataIndex: 'role',
      slotName: 'role',
      width: 80,
    },
    {
      title: '状态',
      dataIndex: 'status',
      slotName: 'status',
      width: 80,
    },
    {
      title: '所属组织',
      dataIndex: 'organizations',
      slotName: 'organizations',
      width: 200,
    },
    {
      title: '创建时间',
      dataIndex: 'created_at',
      width: 180,
      render: ({ record }: any) => {
        return new Date(record.created_at).toLocaleString();
      },
    },
    {
      title: '操作',
      slotName: 'operations',
      width: 150,
      fixed: 'right',
    },
  ];

  // Row selection - Fixed implementation
  const rowSelection = reactive({
    type: 'checkbox' as const,
    showCheckedAll: true,
    onlyCurrent: false,
  });

  // Computed
  const organizationTreeWithAll = computed(() => {
    const allNode = {
      key: 'all',
      title: '全部用户',
      user_count: userStore.total,
    };
    return [
      allNode,
      ...transformToTreeData(organizationStore.organizationTree),
    ];
  });

  const organizationTreeOptions = computed(() => {
    return transformToSelectOptions(organizationStore.organizationTree);
  });

  // Check if all visible users are selected
  const isAllSelected = computed(() => {
    if (userStore.users.length === 0) return false;
    const selectedIds = new Set(userStore.safeSelectedRowKeys);
    return userStore.users.every((user) => selectedIds.has(user.id));
  });

  // Debounced search
  const handleSearchDebounced = debounce(() => {
    handleSearch();
  }, 300);

  // Event handlers
  const handleOrgSelect = (selectedKeys: string[]) => {
    if (selectedKeys.length > 0) {
      const key = selectedKeys[0];
      if (key === 'all') {
        userStore.setSelectedOrg(undefined);
      } else {
        const orgId = parseInt(key, 10);
        userStore.setSelectedOrg(orgId);
      }
      // Clear row selections when changing organization
      userStore.setSelectedRowKeys([]);
      userStore.fetchUsers();
    }
  };

  // Selection handlers
  const handleSelectAll = () => {
    if (isAllSelected.value) {
      // If all are selected, clear selection
      userStore.setSelectedRowKeys([]);
    } else {
      // Select all current page users
      const allKeys = userStore.users.map((user) => user.id);
      userStore.setSelectedRowKeys([...allKeys]);
    }
  };

  const handleClearSelection = () => {
    userStore.setSelectedRowKeys([]);
  };

  const handleClearFilters = async () => {
    userStore.clearFilters();
    await userStore.fetchUsers();
  };

  const handleStatusChange = async (id: number, status: number) => {
    switchLoading.value[id] = true;
    try {
      await userStore.updateStatus(id, status);
      Message.success(`${status === 1 ? '启用' : '停用'}成功`);
    } catch (error: any) {
      Message.error(error.response?.data?.detail || '操作失败');
    } finally {
      switchLoading.value[id] = false;
    }
  };

  const handleResetPassword = async (id: number) => {
    Modal.confirm({
      title: '确认重置密码',
      content: '确定要重置该用户的密码吗？',
      onOk: async () => {
        try {
          const user = userStore.users.find((u) => u.id === id);
          const result = await userStore.resetPassword(id);
          resetUserName.value = user?.name || user?.username || '';
          newPassword.value = result.new_password;
          passwordResetVisible.value = true;
        } catch (error: any) {
          Message.error(error.response?.data?.detail || '重置密码失败');
        }
      },
    });
  };

  const handleDelete = async (id: number) => {
    try {
      await userStore.deleteUserById(id);
      Message.success('删除成功');
    } catch (error: any) {
      Message.error(error.response?.data?.detail || '删除失败');
    }
  };

  const handleBatchDelete = () => {
    Modal.confirm({
      title: '确认批量删除',
      content: `确定要删除选中的 ${userStore.safeSelectedRowKeys.length} 个用户吗？`,
      onOk: async () => {
        try {
          await userStore.batchDeleteUsers(userStore.safeSelectedRowKeys);
          Message.success('批量删除成功');
        } catch (error: any) {
          Message.error(error.response?.data?.detail || '批量删除失败');
        }
      },
    });
  };

  const handleExport = async () => {
    try {
      await userStore.exportUserList(userStore.selectedOrgId);
      Message.success('导出成功');
    } catch (error: any) {
      Message.error(error.response?.data?.detail || '导出失败');
    }
  };

  const handlePageChange = (page: number) => {
    userStore.setPage(page);
    userStore.fetchUsers();
  };

  const handlePageSizeChange = (size: number) => {
    userStore.setPageSize(size);
    userStore.fetchUsers();
  };

  // Modal handlers
  const showCreateModal = () => {
    isEdit.value = false;
    resetForm();
    modalVisible.value = true;
  };

  const showEditModal = (user: UserList) => {
    isEdit.value = true;
    editingId.value = user.id;
    formData.username = user.username;
    formData.name = user.name;
    formData.email = user.email;
    formData.phone = user.phone;
    formData.role = user.role;
    formData.status = user.status;
    // Note: organization_ids would need to be fetched from the backend
    formData.organization_ids = [];
    modalVisible.value = true;
  };

  const handleSubmit = async () => {
    try {
      await formRef.value?.validate();

      if (isEdit.value && editingId.value) {
        await userStore.updateExistingUser(editingId.value, {
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          role: formData.role,
          status: formData.status,
          organization_ids: formData.organization_ids,
        });
        Message.success('更新成功');
      } else {
        await userStore.createNewUser({
          username: formData.username || '',
          password: formData.password || '',
          name: formData.name || '',
          email: formData.email,
          phone: formData.phone,
          role: formData.role || 'user',
          status: formData.status || 1,
          organization_ids: formData.organization_ids || [],
        });
        Message.success('创建成功');
      }

      modalVisible.value = false;
    } catch (error: any) {
      Message.error(error.response?.data?.detail || '操作失败');
    }
  };

  const handleCancel = () => {
    modalVisible.value = false;
    resetForm();
  };

  const copyPassword = async () => {
    try {
      await navigator.clipboard.writeText(newPassword.value);
      Message.success('密码已复制到剪贴板');
    } catch {
      Message.error('复制失败，请手动复制');
    }
  };

  // Lifecycle
  onMounted(async () => {
    await Promise.all([
      organizationStore.fetchOrganizationTree(),
      userStore.fetchUsers(),
    ]);
  });

  // Watch for selected row keys changes and sync with store
  watch(
    () => selectedRowKeys.value,
    (newSelectedKeys) => {
      userStore.setSelectedRowKeys(newSelectedKeys);
    }
  );

  // Watch for store changes and sync with local selectedRowKeys
  watch(
    () => userStore.safeSelectedRowKeys,
    (newStoreKeys) => {
      if (
        JSON.stringify(selectedRowKeys.value) !== JSON.stringify(newStoreKeys)
      ) {
        selectedRowKeys.value = [...newStoreKeys];
      }
    },
    { immediate: true }
  );

  // Watch for user list changes and clean up invalid selections
  watch(
    () => userStore.users,
    (newUsers) => {
      const currentUserIds = new Set(newUsers.map((user) => user.id));
      const validSelectedKeys = userStore.safeSelectedRowKeys.filter((id) =>
        currentUserIds.has(id)
      );

      // Only update if there are invalid selections
      if (validSelectedKeys.length !== userStore.safeSelectedRowKeys.length) {
        userStore.setSelectedRowKeys(validSelectedKeys);
      }
    },
    { immediate: false }
  );
</script>

<style scoped lang="less">
  .container {
    padding: 0 20px 20px 20px;
  }

  .tree-node-title {
    display: inline-flex;
    align-items: center;
    width: 100%;
  }

  .ml-1 {
    margin-left: 4px;
  }

  .mb-4 {
    margin-bottom: 16px;
  }

  .p-4 {
    padding: 16px;
  }

  .bg-gray-50 {
    background-color: var(--color-fill-1);
  }

  .rounded {
    border-radius: 6px;
  }

  .filter-label {
    color: var(--color-text-2);
    font-size: 14px;
  }

  .text-gray-500 {
    color: var(--color-text-3);
    font-size: 12px;
  }

  .text-primary {
    color: var(--color-primary-6);
  }

  .text-center {
    text-align: center;
  }

  .max-w-xs {
    max-width: 300px;
  }

  :deep(.arco-table) {
    .arco-table-th {
      background-color: var(--color-fill-1);
    }
  }

  :deep(.arco-tree) {
    .arco-tree-node-title {
      width: 100%;
    }
  }

  :deep(.arco-result-title) {
    font-size: 16px;
  }
</style>
