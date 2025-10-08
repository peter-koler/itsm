<template>
  <div class="container">
    <Breadcrumb :items="breadcrumb" />
    <a-card class="general-card" :title="$t('menu.system.role')">
      <!-- Search and Operation Bar -->
      <div class="mb-4">
        <a-row :gutter="16">
          <a-col :xs="24" :sm="24" :md="12" :lg="8" :xl="6">
            <a-input-search
              v-model="roleStore.searchText"
              placeholder="搜索角色名称、编码或描述"
              style="width: 100%"
              allow-clear
              @search="handleSearch"
              @input="handleSearchDebounced"
            />
          </a-col>
          <a-col
            :xs="24"
            :sm="24"
            :md="12"
            :lg="16"
            :xl="18"
            class="text-right"
          >
            <a-space>
              <a-button type="primary" @click="showCreateModal">
                <template #icon>
                  <icon-plus />
                </template>
                创建角色
              </a-button>
              <a-button
                :disabled="roleStore.safeSelectedRowKeys.length === 0"
                @click="handleBatchDelete"
              >
                <template #icon>
                  <icon-delete />
                </template>
                批量删除
                <span v-if="roleStore.safeSelectedRowKeys.length > 0">
                  ({{ roleStore.safeSelectedRowKeys.length }})
                </span>
              </a-button>
              <a-button @click="handleRefresh">
                <template #icon>
                  <icon-refresh />
                </template>
                刷新
              </a-button>
            </a-space>
          </a-col>
        </a-row>
      </div>

      <!-- Clear Filter -->
      <div v-if="roleStore.hasActiveFilters" class="mb-4">
        <a-space wrap>
          <span class="filter-label">当前筛选：</span>
          <a-tag closable @close="roleStore.clearFilters">
            搜索：{{ roleStore.searchText }}
          </a-tag>
        </a-space>
      </div>

      <!-- Role Table -->
      <a-table
        v-model:selected-keys="selectedRowKeys"
        row-key="id"
        :columns="columns"
        :data="roleStore.roles"
        :pagination="roleStore.pagination"
        :row-selection="rowSelection"
        :loading="roleStore.loading"
        :scroll="{ x: 'max-content' }"
        @page-change="handlePageChange"
        @page-size-change="handlePageSizeChange"
      >
        <template #operations="{ record }">
          <a-space>
            <a-tooltip content="修改">
              <a-button type="text" size="small" @click="showEditModal(record)">
                <template #icon><icon-edit /></template>
              </a-button>
            </a-tooltip>

            <a-tooltip content="授权管理">
              <a-button
                type="text"
                size="small"
                @click="showPermissionModal(record)"
              >
                <template #icon><icon-lock /></template>
              </a-button>
            </a-tooltip>

            <a-tooltip content="成员配置">
              <a-button
                type="text"
                size="small"
                @click="showMemberModal(record)"
              >
                <template #icon><icon-user-group /></template>
              </a-button>
            </a-tooltip>

            <a-popconfirm
              content="确定要删除这个角色吗？"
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
          <a-empty description="暂无角色数据">
            <a-button type="primary" @click="showCreateModal">
              立即创建角色
            </a-button>
          </a-empty>
        </template>
      </a-table>
    </a-card>

    <!-- Create/Edit Modal -->
    <a-modal
      v-model:visible="modalVisible"
      :title="isEdit ? '编辑角色' : '创建角色'"
      width="500px"
      @ok="handleSubmit"
      @cancel="handleCancel"
    >
      <a-form
        ref="formRef"
        :model="formData"
        :rules="formRules"
        layout="vertical"
      >
        <a-form-item label="角色名称" field="name">
          <a-input v-model="formData.name" placeholder="请输入角色名称" />
        </a-form-item>
        <a-form-item label="角色编码" field="code">
          <a-input
            v-model="formData.code"
            placeholder="请输入角色编码"
            :disabled="isEdit"
          />
          <template #extra>
            <span v-if="isEdit" class="text-gray-500">
              角色编码创建后不可修改
            </span>
          </template>
        </a-form-item>
        <a-form-item label="角色描述" field="description">
          <a-textarea
            v-model="formData.description"
            placeholder="请输入角色描述"
            :rows="3"
          />
        </a-form-item>
      </a-form>
    </a-modal>

    <!-- Permission Modal -->
    <PermissionModal
      v-model:visible="permissionModalVisible"
      :role="currentRole"
      @success="handlePermissionSuccess"
    />

    <!-- Member Modal -->
    <MemberModal
      v-model:visible="memberModalVisible"
      :role="currentRole"
      @success="handleMemberSuccess"
    />
  </div>
</template>

<script setup lang="ts">
  import { ref, onMounted, reactive, watch } from 'vue';
  import { Message, Modal } from '@arco-design/web-vue';
  import { useRoleStore } from '@/store/modules/system/role';
  import type { Role, RoleCreateRequest } from '@/api/system/role';
  import Breadcrumb from '@/components/breadcrumb/index.vue';
  import PermissionModal from './components/PermissionModal.vue';
  import MemberModal from './components/MemberModal.vue';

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

  const roleStore = useRoleStore();

  // Breadcrumb
  const breadcrumb = ['menu.system', 'menu.system.role'];

  // Selected row keys for table
  const selectedRowKeys = ref<string[]>([]);

  // Modal state
  const modalVisible = ref(false);
  const isEdit = ref(false);
  const editingId = ref<string | undefined>();
  const permissionModalVisible = ref(false);
  const memberModalVisible = ref(false);
  const currentRole = ref<Role | null>(null);

  // Form state
  const formRef = ref();
  const formData = reactive<Partial<RoleCreateRequest & { id?: string }>>({
    name: '',
    code: '',
    description: '',
  });

  const formRules = {
    name: [{ required: true, message: '请输入角色名称' }],
    code: [
      { required: true, message: '请输入角色编码' },
      { min: 2, message: '角色编码至少2位' },
      {
        match: /^[a-zA-Z][a-zA-Z0-9_]*$/,
        message: '角色编码只能包含字母、数字和下划线，且以字母开头',
      },
    ],
  };

  const resetForm = () => {
    formData.name = '';
    formData.code = '';
    formData.description = '';
    editingId.value = undefined;
    formRef.value?.clearValidate();
  };

  const handleSearch = async () => {
    await roleStore.fetchRoles();
  };

  // Table columns
  const columns = [
    {
      title: '角色名称',
      dataIndex: 'name',
      width: 150,
      ellipsis: true,
      tooltip: true,
    },
    {
      title: '角色编码',
      dataIndex: 'code',
      width: 150,
      ellipsis: true,
      tooltip: true,
    },
    {
      title: '角色描述',
      dataIndex: 'description',
      width: 200,
      ellipsis: true,
      tooltip: true,
      render: ({ record }: any) => {
        return record.description || '-';
      },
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
      title: '更新时间',
      dataIndex: 'updated_at',
      width: 180,
      render: ({ record }: any) => {
        return new Date(record.updated_at).toLocaleString();
      },
    },
    {
      title: '操作',
      slotName: 'operations',
      width: 200,
      fixed: 'right',
    },
  ];

  // Row selection
  const rowSelection = reactive({
    type: 'checkbox',
    showCheckedAll: true,
    onlyCurrent: false,
  });

  // Debounced search
  const handleSearchDebounced = debounce(() => {
    handleSearch();
  }, 300);

  // Event handlers
  const handleRefresh = async () => {
    await roleStore.fetchRoles();
    Message.success('刷新成功');
  };

  const handleDelete = async (roleId: string) => {
    try {
      await roleStore.deleteRoleById(roleId);
      Message.success('删除成功');
    } catch (error: any) {
      Message.error(error.response?.data?.detail || '删除失败');
    }
  };

  const handleBatchDelete = () => {
    Modal.confirm({
      title: '确认批量删除',
      content: `确定要删除选中的 ${roleStore.safeSelectedRowKeys.length} 个角色吗？`,
      onOk: async () => {
        try {
          await roleStore.batchDeleteRoles(roleStore.safeSelectedRowKeys);
          Message.success('批量删除成功');
        } catch (error: any) {
          Message.error(error.response?.data?.detail || '批量删除失败');
        }
      },
    });
  };

  const handlePageChange = (page: number) => {
    roleStore.setPage(page);
    roleStore.fetchRoles();
  };

  const handlePageSizeChange = (size: number) => {
    roleStore.setPageSize(size);
    roleStore.fetchRoles();
  };

  // Modal handlers
  const showCreateModal = () => {
    isEdit.value = false;
    resetForm();
    modalVisible.value = true;
  };

  const showEditModal = (role: Role) => {
    isEdit.value = true;
    editingId.value = role.id;
    formData.name = role.name;
    formData.code = role.code;
    formData.description = role.description;
    modalVisible.value = true;
  };

  const showPermissionModal = (role: Role) => {
    currentRole.value = role;
    roleStore.setCurrentRole(role);
    permissionModalVisible.value = true;
  };

  const showMemberModal = (role: Role) => {
    currentRole.value = role;
    roleStore.setCurrentRole(role);
    memberModalVisible.value = true;
  };

  const handleSubmit = async () => {
    try {
      await formRef.value?.validate();

      if (isEdit.value && editingId.value) {
        await roleStore.updateExistingRole(editingId.value, {
          name: formData.name,
          description: formData.description,
        });
        Message.success('更新成功');
      } else {
        await roleStore.createNewRole({
          name: formData.name || '',
          code: formData.code || '',
          description: formData.description,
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

  const handlePermissionSuccess = () => {
    Message.success('权限配置成功');
  };

  const handleMemberSuccess = () => {
    Message.success('成员配置成功');
  };

  // Watch for selected row keys changes and sync with store
  watch(
    () => selectedRowKeys.value,
    (newSelectedKeys) => {
      roleStore.setSelectedRowKeys(newSelectedKeys);
    }
  );

  // Watch for store changes and sync with local selectedRowKeys
  watch(
    () => roleStore.safeSelectedRowKeys,
    (newStoreKeys) => {
      if (
        JSON.stringify(selectedRowKeys.value) !== JSON.stringify(newStoreKeys)
      ) {
        selectedRowKeys.value = [...newStoreKeys];
      }
    },
    { immediate: true }
  );

  // Lifecycle
  onMounted(async () => {
    await roleStore.fetchRoles();
  });
</script>

<style scoped lang="less">
  .container {
    padding: 0 20px 20px 20px;
  }

  .mb-4 {
    margin-bottom: 16px;
  }

  .text-right {
    text-align: right;
  }

  .filter-label {
    color: var(--color-text-2);
    font-size: 14px;
  }

  .text-gray-500 {
    color: var(--color-text-3);
    font-size: 12px;
  }

  :deep(.arco-table) {
    .arco-table-th {
      background-color: var(--color-fill-1);
    }
  }
</style>
