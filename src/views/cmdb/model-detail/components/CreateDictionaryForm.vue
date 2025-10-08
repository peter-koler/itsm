<template>
  <div class="create-dictionary-form">
    <a-form
      ref="formRef"
      :model="formData"
      :rules="rules"
      layout="vertical"
      @submit="handleSubmit"
    >
      <a-form-item label="字典名称" field="name">
        <a-input
          v-model="formData.name"
          placeholder="请输入字典名称"
          :max-length="100"
          show-word-limit
        />
      </a-form-item>

      <a-form-item label="字典编码" field="code">
        <a-input
          v-model="formData.code"
          placeholder="请输入字典编码（英文字母、数字、下划线）"
          :max-length="50"
          show-word-limit
        />
        <template #help>
          <div class="form-help">
            编码用于系统内部标识，只能包含英文字母、数字和下划线
          </div>
        </template>
      </a-form-item>

      <a-form-item label="字典分类" field="category">
        <a-select
          v-model="formData.category"
          placeholder="请选择字典分类"
          allow-create
        >
          <a-option value="system">系统字典</a-option>
          <a-option value="business">业务字典</a-option>
          <a-option value="custom">自定义字典</a-option>
        </a-select>
      </a-form-item>

      <a-form-item label="字典描述" field="description">
        <a-textarea
          v-model="formData.description"
          placeholder="请输入字典描述"
          :rows="3"
          :max-length="500"
          show-word-limit
        />
      </a-form-item>

      <a-divider>字典项配置</a-divider>

      <div class="dictionary-items">
        <div class="items-header">
          <h4>字典项列表</h4>
          <a-button size="small" type="primary" @click="addItem">
            <icon-plus />
            添加项
          </a-button>
        </div>

        <div class="items-list">
          <div
            v-for="(item, index) in formData.items"
            :key="index"
            class="item-row"
          >
            <div class="item-order">{{ index + 1 }}</div>

            <div class="item-fields">
              <a-form-item
                :field="`items.${index}.label`"
                :rules="[{ required: true, message: '请输入显示标签' }]"
                hide-label
              >
                <a-input
                  v-model="item.label"
                  placeholder="显示标签"
                  size="small"
                />
              </a-form-item>

              <a-form-item
                :field="`items.${index}.value`"
                :rules="[{ required: true, message: '请输入实际值' }]"
                hide-label
              >
                <a-input
                  v-model="item.value"
                  placeholder="实际值"
                  size="small"
                />
              </a-form-item>

              <a-form-item hide-label>
                <a-input
                  v-model="item.description"
                  placeholder="描述（可选）"
                  size="small"
                />
              </a-form-item>

              <div class="item-controls">
                <a-switch
                  v-model="item.enabled"
                  size="small"
                  :checked-text="'启用'"
                  :unchecked-text="'禁用'"
                />

                <a-button
                  size="mini"
                  type="text"
                  status="danger"
                  @click="removeItem(index)"
                >
                  <icon-delete />
                </a-button>
              </div>
            </div>
          </div>

          <div v-if="formData.items.length === 0" class="empty-items">
            <a-empty description="暂无字典项">
              <a-button type="primary" @click="addItem">
                <icon-plus />
                添加第一个字典项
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
          <a-form-item label="排序">
            <a-input-number
              v-model="formData.sortOrder"
              :min="0"
              :max="9999"
              placeholder="排序值"
            />
          </a-form-item>
        </a-col>
      </a-row>
    </a-form>
  </div>
</template>

<script setup lang="ts">
  import { ref, reactive } from 'vue';
  import { Message } from '@arco-design/web-vue';

  // 接口定义
  interface DictionaryItem {
    label: string;
    value: string;
    description?: string;
    enabled: boolean;
    sortOrder: number;
  }

  interface DictionaryFormData {
    name: string;
    code: string;
    category: string;
    description?: string;
    enabled: boolean;
    sortOrder: number;
    items: DictionaryItem[];
  }

  const emit = defineEmits<{
    submit: [data: DictionaryFormData];
  }>();

  // 响应式数据
  const formRef = ref();
  const formData = reactive<DictionaryFormData>({
    name: '',
    code: '',
    category: 'custom',
    description: '',
    enabled: true,
    sortOrder: 0,
    items: [],
  });

  // 表单验证规则
  const rules = {
    name: [
      { required: true, message: '请输入字典名称' },
      { min: 2, max: 100, message: '字典名称长度为2-100个字符' },
    ],
    code: [
      { required: true, message: '请输入字典编码' },
      {
        pattern: /^[a-zA-Z][a-zA-Z0-9_]*$/,
        message: '编码必须以字母开头，只能包含字母、数字和下划线',
      },
      { min: 2, max: 50, message: '编码长度为2-50个字符' },
    ],
    category: [{ required: true, message: '请选择字典分类' }],
  };

  // 添加字典项
  const addItem = () => {
    const newItem: DictionaryItem = {
      label: '',
      value: '',
      description: '',
      enabled: true,
      sortOrder: formData.items.length,
    };
    formData.items.push(newItem);
  };

  // 删除字典项
  const removeItem = (index: number) => {
    formData.items.splice(index, 1);
    // 重新排序
    formData.items.forEach((item, idx) => {
      item.sortOrder = idx;
    });
  };

  // 提交表单
  const handleSubmit = async () => {
    try {
      const valid = await formRef.value?.validate();
      if (!valid) return;

      // 验证字典项
      if (formData.items.length === 0) {
        Message.warning('请至少添加一个字典项');
        return;
      }

      // 检查字典项的值是否重复
      const values = formData.items.map((item) => item.value);
      const uniqueValues = [...new Set(values)];
      if (values.length !== uniqueValues.length) {
        Message.error('字典项的值不能重复');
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
  .create-dictionary-form {
    max-height: 60vh;
    overflow-y: auto;
    padding-right: 8px;
  }

  .form-help {
    font-size: 12px;
    color: #86909c;
    line-height: 1.4;
  }

  /* 字典项配置 */
  .dictionary-items {
    margin: 16px 0;
  }

  .items-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 16px;
  }

  .items-header h4 {
    margin: 0;
    font-size: 14px;
    font-weight: 600;
    color: #1d2129;
  }

  .items-list {
    border: 1px solid #e5e6eb;
    border-radius: 8px;
    overflow: hidden;
  }

  .item-row {
    display: flex;
    align-items: flex-start;
    padding: 12px;
    border-bottom: 1px solid #f2f3f5;
    background: white;
  }

  .item-row:last-child {
    border-bottom: none;
  }

  .item-row:nth-child(even) {
    background: #fafbfc;
  }

  .item-order {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 32px;
    height: 32px;
    background: #f2f3f5;
    border-radius: 50%;
    font-size: 12px;
    font-weight: 600;
    color: #4e5969;
    margin-right: 12px;
    flex-shrink: 0;
  }

  .item-fields {
    flex: 1;
    display: grid;
    grid-template-columns: 1fr 1fr 1.5fr auto;
    gap: 12px;
    align-items: center;
  }

  .item-controls {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .empty-items {
    padding: 40px 20px;
    text-align: center;
  }

  /* 响应式设计 */
  @media (max-width: 768px) {
    .item-fields {
      grid-template-columns: 1fr;
      gap: 8px;
    }

    .item-controls {
      justify-content: space-between;
      width: 100%;
    }

    .item-row {
      flex-direction: column;
      align-items: stretch;
      gap: 12px;
    }

    .item-order {
      align-self: flex-start;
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

  :deep(.arco-form-item-message) {
    font-size: 12px;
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

  /* 开关样式 */
  :deep(.arco-switch-small) {
    min-width: 36px;
  }

  /* 空状态样式 */
  :deep(.arco-empty) {
    padding: 20px;
  }

  :deep(.arco-empty-description) {
    color: #86909c;
    font-size: 13px;
  }

  /* 滚动条样式 */
  .create-dictionary-form::-webkit-scrollbar {
    width: 6px;
  }

  .create-dictionary-form::-webkit-scrollbar-track {
    background: #f2f3f5;
    border-radius: 3px;
  }

  .create-dictionary-form::-webkit-scrollbar-thumb {
    background: #c9cdd4;
    border-radius: 3px;
  }

  .create-dictionary-form::-webkit-scrollbar-thumb:hover {
    background: #a9aeb8;
  }
</style>
