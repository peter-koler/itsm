<template>
  <div class="unique-constraints-container">
    <!-- 页面头部 -->
    <div class="page-header">
      <div class="header-left">
        <h2>唯一性约束管理</h2>
        <p class="page-description">
          管理配置项模型的唯一性约束，确保数据的完整性和一致性
        </p>
      </div>
      <div class="header-actions">
        <a-button type="primary" @click="handleCreate">
          <template #icon>
            <icon-plus />
          </template>
          新增约束
        </a-button>
      </div>
    </div>

    <!-- 搜索和筛选 -->
    <div class="search-section">
      <div class="search-form">
        <a-row :gutter="16">
          <a-col :span="6">
            <a-input-search
              v-model="searchForm.name"
              placeholder="搜索约束名称"
              allow-clear
              @search="handleSearch"
              @clear="handleSearch"
            />
          </a-col>
          <a-col :span="6">
            <a-select
              v-model="searchForm.modelId"
              placeholder="选择模型"
              allow-clear
              @change="handleSearch"
            >
              <a-option
                v-for="model in modelList"
                :key="model.id"
                :value="model.id"
              >
                {{ model.name }}
              </a-option>
            </a-select>
          </a-col>
          <a-col :span="6">
            <a-select
              v-model="searchForm.enabled"
              placeholder="约束状态"
              allow-clear
              @change="handleSearch"
            >
              <a-option :value="true">启用</a-option>
              <a-option :value="false">禁用</a-option>
            </a-select>
          </a-col>
          <a-col :span="6">
            <a-button @click="handleReset">重置</a-button>
          </a-col>
        </a-row>
      </div>
    </div>

    <!-- 约束列表 -->
    <div class="constraints-list">
      <!-- 批量操作栏 -->
      <div v-if="selectedRowKeys.length > 0" class="batch-actions">
        <span class="selected-count"
          >已选择 {{ selectedRowKeys.length }} 项</span
        >
        <a-space>
          <a-button size="small" @click="handleBatchEnable">
            <template #icon>
              <icon-check-circle />
            </template>
            批量启用
          </a-button>
          <a-button size="small" @click="handleBatchDisable">
            <template #icon>
              <icon-close-circle />
            </template>
            批量禁用
          </a-button>
          <a-button size="small" status="danger" @click="handleBatchDelete">
            <template #icon>
              <icon-delete />
            </template>
            批量删除
          </a-button>
        </a-space>
      </div>
      <a-table
        :columns="columns"
        :data="tableData"
        :loading="loading"
        :pagination="pagination"
        :row-selection="rowSelection"
        @page-change="handlePageChange"
        @page-size-change="handlePageSizeChange"
      >
        <template #name="{ record }">
          <div class="constraint-name">
            <span class="name-text">{{ record.name }}</span>
            <a-tag v-if="record.isSystem" color="blue" size="small">系统</a-tag>
          </div>
        </template>

        <template #fields="{ record }">
          <div class="fields-list">
            <a-tag
              v-for="field in record.fields"
              :key="field"
              size="small"
              class="field-tag"
            >
              {{ getFieldDisplayName(record.modelId, field) }}
            </a-tag>
          </div>
        </template>

        <template #modelName="{ record }">
          <div class="model-info">
            <span class="model-name">{{ getModelName(record.modelId) }}</span>
          </div>
        </template>

        <template #enabled="{ record }">
          <a-switch
            :model-value="record.enabled"
            :disabled="record.isSystem"
            @change="(value) => handleToggleEnabled(record.id, value)"
          />
        </template>

        <template #actions="{ record }">
          <a-space>
            <a-button size="small" @click="handleView(record)">
              <template #icon>
                <icon-eye />
              </template>
              查看
            </a-button>
            <a-button
              size="small"
              :disabled="record.isSystem"
              @click="handleEdit(record)"
            >
              <template #icon>
                <icon-edit />
              </template>
              编辑
            </a-button>
            <a-button
              size="small"
              status="danger"
              :disabled="record.isSystem"
              @click="handleDelete(record)"
            >
              <template #icon>
                <icon-delete />
              </template>
              删除
            </a-button>
          </a-space>
        </template>
      </a-table>
    </div>

    <!-- 创建/编辑约束对话框 -->
    <a-modal
      v-model:visible="modalVisible"
      :title="modalTitle"
      width="800px"
      @ok="handleModalOk"
      @cancel="handleModalCancel"
    >
      <UniqueConstraintForm
        ref="constraintFormRef"
        :constraint="currentConstraint"
        :model-list="modelList"
        @change="handleFormChange"
      />
    </a-modal>

    <!-- 约束详情对话框 -->
    <a-modal
      v-model:visible="detailModalVisible"
      title="约束详情"
      width="600px"
      :footer="false"
    >
      <UniqueConstraintDetail
        v-if="currentConstraint"
        :constraint="currentConstraint"
        :model-list="modelList"
      />
    </a-modal>

    <!-- 批量操作确认对话框 -->
    <a-modal
      v-model:visible="batchModalVisible"
      :title="batchModalTitle"
      @ok="handleBatchConfirm"
      @cancel="batchModalVisible = false"
    >
      <p>{{ batchModalContent }}</p>
    </a-modal>
  </div>
</template>

<script setup lang="ts">
  import { ref, reactive, computed, onMounted } from 'vue';
  import { Message, Modal } from '@arco-design/web-vue';
  import UniqueConstraintForm from './components/UniqueConstraintForm.vue';
  import UniqueConstraintDetail from './components/UniqueConstraintDetail.vue';

  // 接口定义
  interface UniqueConstraint {
    id: string;
    name: string;
    description?: string;
    modelId: string;
    fields: string[];
    isSystem: boolean;
    enabled: boolean;
    createdAt: string;
    updatedAt: string;
  }

  interface Model {
    id: string;
    name: string;
    attributes: Array<{
      id: string;
      name: string;
      code: string;
    }>;
  }

  // 响应式数据
  const loading = ref(false);
  const tableData = ref<UniqueConstraint[]>([]);
  const modelList = ref<Model[]>([]);
  const selectedRowKeys = ref<string[]>([]);

  // 搜索表单
  const searchForm = reactive({
    name: '',
    modelId: '',
    enabled: undefined as boolean | undefined,
  });

  // 分页
  const pagination = reactive({
    current: 1,
    pageSize: 20,
    total: 0,
    showTotal: true,
    showPageSize: true,
  });

  // 模态框状态
  const modalVisible = ref(false);
  const detailModalVisible = ref(false);
  const batchModalVisible = ref(false);
  const currentConstraint = ref<UniqueConstraint | null>(null);
  const constraintFormRef = ref();

  // 计算属性
  const modalTitle = computed(() => {
    return currentConstraint.value?.id ? '编辑约束' : '新增约束';
  });

  const batchModalTitle = ref('');
  const batchModalContent = ref('');
  const batchAction = ref('');

  // 表格列定义
  const columns = [
    {
      title: '约束名称',
      dataIndex: 'name',
      slotName: 'name',
      width: 200,
    },
    {
      title: '所属模型',
      dataIndex: 'modelName',
      slotName: 'modelName',
      width: 150,
    },
    {
      title: '约束字段',
      dataIndex: 'fields',
      slotName: 'fields',
      width: 300,
    },
    {
      title: '描述',
      dataIndex: 'description',
      ellipsis: true,
      tooltip: true,
      width: 200,
    },
    {
      title: '状态',
      dataIndex: 'enabled',
      slotName: 'enabled',
      width: 80,
    },
    {
      title: '创建时间',
      dataIndex: 'createdAt',
      width: 180,
    },
    {
      title: '操作',
      slotName: 'actions',
      width: 200,
      fixed: 'right',
    },
  ];

  // 行选择配置
  const rowSelection = {
    type: 'checkbox' as const,
    selectedRowKeys,
    onSelectionChange: (keys: string[]) => {
      selectedRowKeys.value = keys;
    },
  };

  // 获取模型名称
  const getModelName = (modelId: string) => {
    const model = modelList.value.find((m) => m.id === modelId);
    return model?.name || '未知模型';
  };

  // 获取字段显示名称
  const getFieldDisplayName = (modelId: string, fieldId: string) => {
    const model = modelList.value.find((m) => m.id === modelId);
    if (!model) return fieldId;

    const attribute = model.attributes.find(
      (attr) => attr.id === fieldId || attr.code === fieldId
    );
    return attribute?.name || fieldId;
  };

  // 数据加载
  const loadData = async () => {
    try {
      loading.value = true;
      // const { data } = await constraintApi.query({
      //   page: pagination.current,
      //   size: pagination.pageSize,
      //   name: searchForm.name,
      //   modelId: searchForm.modelId,
      //   enabled: searchForm.enabled,
      // });
      // tableData.value = data.items;
      // pagination.total = data.total;
    } catch (error) {
      Message.error('加载数据失败');
    } finally {
      loading.value = false;
    }
  };

  // 加载模型列表
  const loadModels = async () => {
    try {
      // 模拟数据
      modelList.value = [
        {
          id: 'server',
          name: '物理服务器',
          attributes: [
            { id: 'hostname', name: '主机名', code: 'hostname' },
            { id: 'ip_address', name: 'IP地址', code: 'ip_address' },
            { id: 'serial_number', name: '序列号', code: 'serial_number' },
            { id: 'cpu', name: 'CPU', code: 'cpu' },
            { id: 'memory', name: '内存', code: 'memory' },
          ],
        },
        {
          id: 'network',
          name: '网络设备',
          attributes: [
            { id: 'device_name', name: '设备名称', code: 'device_name' },
            { id: 'mac_address', name: 'MAC地址', code: 'mac_address' },
            { id: 'port_count', name: '端口数量', code: 'port_count' },
          ],
        },
      ];
    } catch (error) {
      Message.error('加载模型列表失败');
      console.error(error);
    }
  };

  // 事件处理
  const handleSearch = () => {
    pagination.current = 1;
    loadData();
  };

  const handleReset = () => {
    Object.assign(searchForm, {
      name: '',
      modelId: '',
      enabled: undefined,
    });
    handleSearch();
  };

  const handlePageChange = (page: number) => {
    pagination.current = page;
    loadData();
  };

  const handlePageSizeChange = (pageSize: number) => {
    pagination.pageSize = pageSize;
    pagination.current = 1;
    loadData();
  };

  // CRUD 操作
  const handleCreate = () => {
    currentConstraint.value = null;
    modalVisible.value = true;
  };

  const handleEdit = (record: UniqueConstraint) => {
    currentConstraint.value = { ...record };
    modalVisible.value = true;
  };

  const handleView = (record: UniqueConstraint) => {
    currentConstraint.value = { ...record };
    detailModalVisible.value = true;
  };

  const handleDelete = (record: UniqueConstraint) => {
    Modal.confirm({
      title: '确认删除',
      content: `确定要删除约束"${record.name}"吗？此操作不可恢复。`,
      onOk: async () => {
        try {
          // await constraintApi.deleteConstraint(record.modelId, record.id);
          Message.success('删除成功');
          loadData();
        } catch (error) {
          Message.error('删除失败');
          console.error(error);
        }
      },
    });
  };

  const handleToggleEnabled = async (
    constraintId: string,
    enabled: boolean
  ) => {
    try {
      const constraint = tableData.value.find((c) => c.id === constraintId);
      if (!constraint) return;

      // await constraintApi.updateConstraint(constraint.modelId, constraintId, { enabled });

      // 更新本地数据
      constraint.enabled = enabled;
      Message.success(enabled ? '约束已启用' : '约束已禁用');
    } catch (error) {
      Message.error('操作失败');
      console.error(error);
    }
  };

  // 模态框处理
  const handleModalOk = async () => {
    try {
      const formData = await constraintFormRef.value?.validate();
      if (!formData) return;

      if (currentConstraint.value?.id) {
        // 更新
        // await constraintApi.updateConstraint(formData.modelId, currentConstraint.value.id, formData);
        Message.success('更新成功');
      } else {
        // 创建
        // await constraintApi.createConstraint(formData.modelId, formData);
        Message.success('创建成功');
      }

      modalVisible.value = false;
      loadData();
    } catch (error) {
      Message.error('操作失败');
      console.error(error);
    }
  };

  const handleModalCancel = () => {
    modalVisible.value = false;
    currentConstraint.value = null;
  };

  const handleFormChange = () => {
    // 表单数据变化处理
  };

  // 批量操作
  const handleBatchDelete = () => {
    if (selectedRowKeys.value.length === 0) {
      Message.warning('请先选择要删除的记录');
      return;
    }
    batchAction.value = 'delete';
    batchModalTitle.value = '批量删除';
    batchModalContent.value = `确定要删除选中的 ${selectedRowKeys.value.length} 条记录吗？`;
    batchModalVisible.value = true;
  };

  const handleBatchEnable = () => {
    if (selectedRowKeys.value.length === 0) {
      Message.warning('请先选择要启用的记录');
      return;
    }
    batchAction.value = 'enable';
    batchModalTitle.value = '批量启用';
    batchModalContent.value = `确定要启用选中的 ${selectedRowKeys.value.length} 条记录吗？`;
    batchModalVisible.value = true;
  };

  const handleBatchDisable = () => {
    if (selectedRowKeys.value.length === 0) {
      Message.warning('请先选择要禁用的记录');
      return;
    }
    batchAction.value = 'disable';
    batchModalTitle.value = '批量禁用';
    batchModalContent.value = `确定要禁用选中的 ${selectedRowKeys.value.length} 条记录吗？`;
    batchModalVisible.value = true;
  };

  const handleBatchConfirm = async () => {
    try {
      switch (batchAction.value) {
        case 'delete':
          // 批量删除逻辑
          // await constraintApi.batchDeleteConstraints(selectedRowKeys.value);
          Message.success(`成功删除 ${selectedRowKeys.value.length} 条记录`);
          break;
        case 'enable':
          // 批量启用逻辑
          // await constraintApi.batchUpdateConstraints(selectedRowKeys.value, { enabled: true });
          Message.success(`成功启用 ${selectedRowKeys.value.length} 条记录`);
          break;
        case 'disable':
          // 批量禁用逻辑
          // await constraintApi.batchUpdateConstraints(selectedRowKeys.value, { enabled: false });
          Message.success(`成功禁用 ${selectedRowKeys.value.length} 条记录`);
          break;
        default:
          // 默认情况，不执行任何操作
          break;
      }

      batchModalVisible.value = false;
      selectedRowKeys.value = [];
      loadData();
    } catch (error) {
      Message.error('批量操作失败');
    }
  };

  // 组件挂载
  onMounted(() => {
    loadModels();
    loadData();
  });
</script>

<style scoped>
  .unique-constraints-container {
    padding: 24px;
    background: #f7f8fa;
    min-height: 100vh;
  }

  .page-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    margin-bottom: 24px;
    padding: 24px;
    background: white;
    border-radius: 8px;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.02);
  }

  .header-left h2 {
    margin: 0 0 8px 0;
    font-size: 20px;
    font-weight: 600;
    color: #1d2129;
  }

  .page-description {
    margin: 0;
    color: #86909c;
    font-size: 14px;
  }

  .header-actions {
    display: flex;
    gap: 12px;
  }

  .search-section {
    margin-bottom: 16px;
    padding: 20px;
    background: white;
    border-radius: 8px;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.02);
  }

  .search-form {
    width: 100%;
  }

  .constraints-list {
    background: white;
    border-radius: 8px;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.02);
    overflow: hidden;
  }

  .batch-actions {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 12px 16px;
    background: #f7f8fa;
    border-bottom: 1px solid #e5e6eb;
  }

  .selected-count {
    color: #4e5969;
    font-size: 14px;
  }

  .constraint-name {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .name-text {
    font-weight: 500;
    color: #1d2129;
  }

  .fields-list {
    display: flex;
    flex-wrap: wrap;
    gap: 4px;
  }

  .field-tag {
    margin: 0;
  }

  .model-info {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .model-name {
    font-weight: 500;
    color: #1d2129;
  }

  /* 响应式设计 */
  @media (max-width: 768px) {
    .unique-constraints-container {
      padding: 16px;
    }

    .page-header {
      flex-direction: column;
      gap: 16px;
      align-items: stretch;
    }

    .header-actions {
      justify-content: flex-start;
    }

    .search-section {
      padding: 16px;
    }

    .search-form .arco-col {
      margin-bottom: 12px;
    }
  }

  /* 表格样式优化 */
  :deep(.arco-table-th) {
    background: #fafbfc;
    font-weight: 600;
  }

  :deep(.arco-table-td) {
    border-bottom: 1px solid #f2f3f5;
  }

  :deep(.arco-table-tbody .arco-table-tr:hover .arco-table-td) {
    background: #f7f8fa;
  }

  /* 标签样式 */
  :deep(.arco-tag) {
    border-radius: 4px;
    font-size: 12px;
  }

  /* 开关样式 */
  :deep(.arco-switch) {
    min-width: 44px;
  }
</style>
