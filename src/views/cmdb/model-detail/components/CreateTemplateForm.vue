<template>
  <div class="create-template-form">
    <a-form
      ref="formRef"
      :model="formData"
      :rules="rules"
      layout="vertical"
      @submit="handleSubmit"
    >
      <a-form-item label="模板名称" field="name">
        <a-input
          v-model="formData.name"
          placeholder="请输入模板名称"
          :max-length="100"
          show-word-limit
        />
      </a-form-item>

      <a-form-item label="模板分类" field="category">
        <a-select
          v-model="formData.category"
          placeholder="请选择模板分类"
          allow-create
        >
          <a-option value="basic">基础模板</a-option>
          <a-option value="business">业务模板</a-option>
          <a-option value="industry">行业模板</a-option>
          <a-option value="custom">自定义模板</a-option>
        </a-select>
      </a-form-item>

      <a-form-item label="模板描述" field="description">
        <a-textarea
          v-model="formData.description"
          placeholder="请输入模板描述"
          :rows="3"
          :max-length="500"
          show-word-limit
        />
      </a-form-item>

      <a-divider>属性配置</a-divider>

      <div class="attributes-config">
        <div class="config-header">
          <h4>包含的属性</h4>
          <div class="header-actions">
            <a-button size="small" type="outline" @click="selectFromCurrent">
              <icon-import />
              从当前模型选择
            </a-button>
            <a-button size="small" type="primary" @click="addAttribute">
              <icon-plus />
              添加属性
            </a-button>
          </div>
        </div>

        <div class="attributes-list">
          <div
            v-for="(attr, index) in formData.attributes"
            :key="index"
            class="attribute-item"
          >
            <div class="attr-header">
              <div class="attr-info">
                <span class="attr-name">{{ attr.name || '未命名属性' }}</span>
                <span class="attr-type">{{ getTypeLabel(attr.type) }}</span>
              </div>
              <div class="attr-actions">
                <a-button size="mini" type="text" @click="editAttribute(index)">
                  <icon-edit />
                </a-button>
                <a-button
                  size="mini"
                  type="text"
                  status="danger"
                  @click="removeAttribute(index)"
                >
                  <icon-delete />
                </a-button>
              </div>
            </div>

            <div class="attr-details">
              <div class="detail-item">
                <span class="label">属性标识：</span>
                <span class="value">{{ attr.code || '-' }}</span>
              </div>
              <div class="detail-item">
                <span class="label">是否必填：</span>
                <a-tag :color="attr.required ? 'red' : 'gray'" size="small">
                  {{ attr.required ? '必填' : '可选' }}
                </a-tag>
              </div>
              <div class="detail-item">
                <span class="label">布局比例：</span>
                <span class="value">{{ attr.layout || '1/2' }}</span>
              </div>
            </div>

            <div v-if="attr.description" class="attr-description">
              {{ attr.description }}
            </div>
          </div>

          <div v-if="formData.attributes.length === 0" class="empty-attributes">
            <a-empty description="暂无属性">
              <a-button type="primary" @click="addAttribute">
                <icon-plus />
                添加第一个属性
              </a-button>
            </a-empty>
          </div>
        </div>
      </div>

      <a-divider>高级设置</a-divider>

      <a-row :gutter="16">
        <a-col :span="12">
          <a-form-item label="是否启用">
            <a-switch v-model="formData.enabled" />
          </a-form-item>
        </a-col>
        <a-col :span="12">
          <a-form-item label="是否系统模板">
            <a-switch v-model="formData.isSystem" />
            <template #help>
              <div class="form-help"> 系统模板不允许普通用户修改或删除 </div>
            </template>
          </a-form-item>
        </a-col>
      </a-row>
    </a-form>

    <!-- 属性编辑对话框 -->
    <a-modal
      v-model:visible="showAttributeDialog"
      :title="editingIndex >= 0 ? '编辑属性' : '添加属性'"
      width="600px"
      @ok="saveAttribute"
      @cancel="cancelAttribute"
    >
      <AttributeConfigPanel
        ref="attributeFormRef"
        :attribute="currentAttribute"
        @update="saveAttribute"
        @close="cancelAttribute"
      />
    </a-modal>

    <!-- 从当前模型选择对话框 -->
    <a-modal
      v-model:visible="showSelectDialog"
      title="从当前模型选择属性"
      width="800px"
      @ok="confirmSelect"
      @cancel="cancelSelect"
    >
      <div class="select-attributes">
        <div class="select-header">
          <a-checkbox
            v-model="selectAll"
            :indeterminate="indeterminate"
            @change="handleSelectAll"
          >
            全选
          </a-checkbox>
          <span class="select-count">
            已选择 {{ selectedAttributes.length }} /
            {{ availableAttributes.length }} 个属性
          </span>
        </div>

        <div class="attributes-grid">
          <div
            v-for="attr in availableAttributes"
            :key="attr.id"
            class="attr-card"
            :class="{ selected: selectedAttributes.includes(attr.id) }"
          >
            <a-checkbox
              :model-value="selectedAttributes.includes(attr.id)"
              @change="(checked) => handleAttributeSelect(attr.id, checked)"
            >
              <div class="card-content">
                <div class="card-header">
                  <span class="card-name">{{ attr.name }}</span>
                  <a-tag size="small">{{ getTypeLabel(attr.type) }}</a-tag>
                </div>
                <div class="card-details">
                  <span class="card-code">{{ attr.code }}</span>
                  <span v-if="attr.required" class="card-required">必填</span>
                </div>
                <div v-if="attr.description" class="card-description">
                  {{ attr.description }}
                </div>
              </div>
            </a-checkbox>
          </div>
        </div>
      </div>
    </a-modal>
  </div>
</template>

<script setup lang="ts">
  import { ref, reactive, computed, inject } from 'vue';
  import { Message } from '@arco-design/web-vue';
  import AttributeConfigPanel from './AttributeConfigPanel.vue';

  // 接口定义
  interface TemplateAttribute {
    name: string;
    code: string;
    type: string;
    description?: string;
    required: boolean;
    layout: string;
    config?: any;
  }

  interface TemplateFormData {
    name: string;
    category: string;
    description?: string;
    enabled: boolean;
    isSystem: boolean;
    attributes: TemplateAttribute[];
  }

  const emit = defineEmits<{
    submit: [data: TemplateFormData];
  }>();

  // 注入当前模型的属性列表
  const availableAttributes = inject('modelAttributes', ref([]));

  // 响应式数据
  const formRef = ref();
  const attributeFormRef = ref();
  const formData = reactive<TemplateFormData>({
    name: '',
    category: 'custom',
    description: '',
    enabled: true,
    isSystem: false,
    attributes: [],
  });

  // 属性编辑相关
  const showAttributeDialog = ref(false);
  const editingIndex = ref(-1);
  const currentAttribute = ref<TemplateAttribute>({
    name: '',
    code: '',
    type: 'text',
    required: false,
    layout: '1/2',
  });

  // 属性选择相关
  const showSelectDialog = ref(false);
  const selectedAttributes = ref<string[]>([]);
  const selectAll = ref(false);

  // 表单验证规则
  const rules = {
    name: [
      { required: true, message: '请输入模板名称' },
      { min: 2, max: 100, message: '模板名称长度为2-100个字符' },
    ],
    category: [{ required: true, message: '请选择模板分类' }],
  };

  // 计算属性
  const indeterminate = computed(() => {
    const selected = selectedAttributes.value.length;
    const total = availableAttributes.value.length;
    return selected > 0 && selected < total;
  });

  // 获取类型标签
  const getTypeLabel = (type: string) => {
    const typeLabels: Record<string, string> = {
      text: '单行文本',
      textarea: '多行文本',
      number: '数字',
      select: '下拉选择',
      radio: '单选',
      checkbox: '多选',
      switch: '开关',
      date: '日期',
      datetime: '日期时间',
    };
    return typeLabels[type] || type;
  };

  // 添加属性
  const addAttribute = () => {
    editingIndex.value = -1;
    currentAttribute.value = {
      name: '',
      code: '',
      type: 'text',
      required: false,
      layout: '1/2',
    };
    showAttributeDialog.value = true;
  };

  // 编辑属性
  const editAttribute = (index: number) => {
    editingIndex.value = index;
    currentAttribute.value = { ...formData.attributes[index] };
    showAttributeDialog.value = true;
  };

  // 删除属性
  const removeAttribute = (index: number) => {
    formData.attributes.splice(index, 1);
    Message.success('属性删除成功');
  };

  // 保存属性
  const saveAttribute = (attribute: any) => {
    if (editingIndex.value >= 0) {
      // 编辑模式
      formData.attributes[editingIndex.value] = { ...attribute };
      Message.success('属性更新成功');
    } else {
      // 添加模式
      formData.attributes.push({ ...attribute });
      Message.success('属性添加成功');
    }

    showAttributeDialog.value = false;
  };

  // 取消属性编辑
  const cancelAttribute = () => {
    showAttributeDialog.value = false;
  };

  // 从当前模型选择
  const selectFromCurrent = () => {
    if (availableAttributes.value.length === 0) {
      Message.warning('当前模型没有可选择的属性');
      return;
    }

    selectedAttributes.value = [];
    selectAll.value = false;
    showSelectDialog.value = true;
  };

  // 处理全选
  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      selectedAttributes.value = availableAttributes.value.map(
        (attr: any) => attr.id
      );
    } else {
      selectedAttributes.value = [];
    }
  };

  // 处理单个属性选择
  const handleAttributeSelect = (attrId: string, checked: boolean) => {
    if (checked) {
      selectedAttributes.value.push(attrId);
    } else {
      const index = selectedAttributes.value.indexOf(attrId);
      if (index > -1) {
        selectedAttributes.value.splice(index, 1);
      }
    }

    // 更新全选状态
    selectAll.value =
      selectedAttributes.value.length === availableAttributes.value.length;
  };

  // 确认选择
  const confirmSelect = () => {
    const selectedAttrs = availableAttributes.value.filter((attr: any) =>
      selectedAttributes.value.includes(attr.id)
    );

    selectedAttrs.forEach((attr: any) => {
      const templateAttr: TemplateAttribute = {
        name: attr.name,
        code: attr.code,
        type: attr.type,
        description: attr.description,
        required: attr.required,
        layout: attr.layout,
        config: attr.config,
      };
      formData.attributes.push(templateAttr);
    });

    Message.success(`已添加 ${selectedAttrs.length} 个属性`);
    showSelectDialog.value = false;
  };

  // 取消选择
  const cancelSelect = () => {
    showSelectDialog.value = false;
  };

  // 提交表单
  const handleSubmit = async () => {
    try {
      const valid = await formRef.value?.validate();
      if (!valid) return;

      if (formData.attributes.length === 0) {
        Message.warning('请至少添加一个属性');
        return;
      }

      emit('submit', { ...formData });
    } catch (error) {
      console.error('表单验证失败:', error);
    }
  };

  // 暴露方法给父组件
  defineExpose({
    validate: () => formRef.value?.validate(),
    resetFields: () => formRef.value?.resetFields(),
    getFormData: () => formData,
  });
</script>

<style scoped>
  .create-template-form {
    max-height: 60vh;
    overflow-y: auto;
    padding-right: 8px;
  }

  .form-help {
    font-size: 12px;
    color: #86909c;
    line-height: 1.4;
  }

  /* 属性配置 */
  .attributes-config {
    margin: 16px 0;
  }

  .config-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 16px;
  }

  .config-header h4 {
    margin: 0;
    font-size: 14px;
    font-weight: 600;
    color: #1d2129;
  }

  .header-actions {
    display: flex;
    gap: 8px;
  }

  .attributes-list {
    border: 1px solid #e5e6eb;
    border-radius: 8px;
    overflow: hidden;
  }

  .attribute-item {
    padding: 16px;
    border-bottom: 1px solid #f2f3f5;
    background: white;
  }

  .attribute-item:last-child {
    border-bottom: none;
  }

  .attribute-item:nth-child(even) {
    background: #fafbfc;
  }

  .attr-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 12px;
  }

  .attr-info {
    display: flex;
    align-items: center;
    gap: 12px;
  }

  .attr-name {
    font-size: 14px;
    font-weight: 600;
    color: #1d2129;
  }

  .attr-type {
    font-size: 12px;
    color: #86909c;
    background: #f2f3f5;
    padding: 2px 8px;
    border-radius: 4px;
  }

  .attr-actions {
    display: flex;
    gap: 4px;
  }

  .attr-details {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 16px;
    margin-bottom: 8px;
  }

  .detail-item {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .detail-item .label {
    font-size: 12px;
    color: #4e5969;
    min-width: 60px;
  }

  .detail-item .value {
    font-size: 12px;
    color: #1d2129;
  }

  .attr-description {
    font-size: 12px;
    color: #86909c;
    line-height: 1.4;
    padding: 8px 12px;
    background: #f7f8fa;
    border-radius: 4px;
    border-left: 3px solid #e5e6eb;
  }

  .empty-attributes {
    padding: 40px 20px;
    text-align: center;
  }

  /* 属性选择对话框 */
  .select-attributes {
    max-height: 50vh;
    overflow-y: auto;
  }

  .select-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 12px 0;
    border-bottom: 1px solid #e5e6eb;
    margin-bottom: 16px;
  }

  .select-count {
    font-size: 13px;
    color: #4e5969;
  }

  .attributes-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
    gap: 12px;
  }

  .attr-card {
    border: 1px solid #e5e6eb;
    border-radius: 8px;
    padding: 12px;
    transition: all 0.2s;
    cursor: pointer;
  }

  .attr-card:hover {
    border-color: #1890ff;
    box-shadow: 0 2px 8px rgba(24, 144, 255, 0.1);
  }

  .attr-card.selected {
    border-color: #1890ff;
    background: #f0f8ff;
  }

  .card-content {
    width: 100%;
  }

  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 8px;
  }

  .card-name {
    font-size: 14px;
    font-weight: 500;
    color: #1d2129;
  }

  .card-details {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 8px;
  }

  .card-code {
    font-size: 12px;
    color: #86909c;
    font-family: monospace;
  }

  .card-required {
    font-size: 11px;
    color: #f53f3f;
    background: #ffece8;
    padding: 1px 6px;
    border-radius: 3px;
  }

  .card-description {
    font-size: 12px;
    color: #4e5969;
    line-height: 1.4;
  }

  /* 响应式设计 */
  @media (max-width: 768px) {
    .config-header {
      flex-direction: column;
      align-items: stretch;
      gap: 12px;
    }

    .header-actions {
      justify-content: center;
    }

    .attr-details {
      grid-template-columns: 1fr;
      gap: 8px;
    }

    .attributes-grid {
      grid-template-columns: 1fr;
    }

    .select-header {
      flex-direction: column;
      align-items: stretch;
      gap: 8px;
    }
  }

  /* 表单项样式优化 */
  :deep(.arco-form-item) {
    margin-bottom: 16px;
  }

  :deep(.arco-form-item-label) {
    font-weight: 500;
    color: #1d2129;
  }

  /* 分割线样式 */
  :deep(.arco-divider) {
    margin: 24px 0 16px 0;
    border-color: #e5e6eb;
  }

  :deep(.arco-divider-text) {
    font-size: 13px;
    font-weight: 600;
    color: #4e5969;
    background: white;
    padding: 0 16px;
  }

  /* 复选框样式 */
  :deep(.arco-checkbox) {
    width: 100%;
  }

  :deep(.arco-checkbox-label) {
    width: 100%;
  }

  /* 空状态样式 */
  :deep(.arco-empty) {
    padding: 20px;
  }

  /* 滚动条样式 */
  .create-template-form::-webkit-scrollbar,
  .select-attributes::-webkit-scrollbar {
    width: 6px;
  }

  .create-template-form::-webkit-scrollbar-track,
  .select-attributes::-webkit-scrollbar-track {
    background: #f2f3f5;
    border-radius: 3px;
  }

  .create-template-form::-webkit-scrollbar-thumb,
  .select-attributes::-webkit-scrollbar-thumb {
    background: #c9cdd4;
    border-radius: 3px;
  }

  .create-template-form::-webkit-scrollbar-thumb:hover,
  .select-attributes::-webkit-scrollbar-thumb:hover {
    background: #a9aeb8;
  }
</style>
