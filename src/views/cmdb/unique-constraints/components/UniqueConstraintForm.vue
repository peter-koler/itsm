<template>
  <div class="unique-constraint-form">
    <a-form
      ref="formRef"
      :model="formData"
      :rules="formRules"
      layout="vertical"
      @submit="handleSubmit"
    >
      <!-- 基本信息 -->
      <div class="form-section">
        <h4>基本信息</h4>

        <a-form-item field="name" label="约束名称" required>
          <a-input
            v-model="formData.name"
            placeholder="请输入约束名称"
            :max-length="50"
            show-word-limit
          />
        </a-form-item>

        <a-form-item field="modelId" label="所属模型" required>
          <a-select
            v-model="formData.modelId"
            placeholder="请选择模型"
            @change="handleModelChange"
          >
            <a-option
              v-for="model in modelList"
              :key="model.id"
              :value="model.id"
            >
              {{ model.name }}
            </a-option>
          </a-select>
        </a-form-item>

        <a-form-item field="description" label="约束描述">
          <a-textarea
            v-model="formData.description"
            placeholder="请输入约束描述"
            :rows="3"
            :max-length="200"
            show-word-limit
          />
        </a-form-item>
      </div>

      <!-- 约束字段 -->
      <div class="form-section">
        <h4>约束字段</h4>

        <a-form-item field="fields" label="选择字段" required>
          <div class="fields-selection">
            <div class="available-fields">
              <h5>可用字段</h5>
              <div class="fields-list">
                <div
                  v-for="field in availableFields"
                  :key="field.id"
                  class="field-item"
                  :class="{ selected: selectedFields.includes(field.id) }"
                  @click="toggleField(field.id)"
                >
                  <div class="field-info">
                    <span class="field-name">{{ field.name }}</span>
                    <span class="field-code">{{ field.code }}</span>
                  </div>
                  <div class="field-actions">
                    <icon-check v-if="selectedFields.includes(field.id)" />
                  </div>
                </div>
              </div>
            </div>

            <div class="selected-fields">
              <h5>已选字段 ({{ selectedFields.length }})</h5>
              <div class="fields-list">
                <draggable
                  v-model="selectedFieldsData"
                  class="draggable-list"
                  item-key="id"
                  :animation="200"
                  ghost-class="ghost"
                >
                  <template #item="{ element: field }">
                    <div class="field-item selected">
                      <div class="field-info">
                        <span class="field-name">{{ field.name }}</span>
                        <span class="field-code">{{ field.code }}</span>
                      </div>
                      <div class="field-actions">
                        <a-button
                          size="mini"
                          type="text"
                          @click="removeField(field.id)"
                        >
                          <icon-close />
                        </a-button>
                      </div>
                    </div>
                  </template>
                </draggable>

                <div v-if="selectedFields.length === 0" class="empty-fields">
                  请从左侧选择字段
                </div>
              </div>
            </div>
          </div>
        </a-form-item>

        <!-- 约束类型说明 -->
        <a-alert type="info" :show-icon="false" class="constraint-info">
          <template #title> 约束说明 </template>
          <div class="info-content">
            <p
              ><strong>单字段约束：</strong
              >选择一个字段，确保该字段值在模型中唯一。</p
            >
            <p
              ><strong>组合约束：</strong
              >选择多个字段，确保这些字段的组合值在模型中唯一。</p
            >
            <p
              ><strong>注意：</strong
              >字段顺序会影响约束的执行效率，建议将选择性高的字段放在前面。</p
            >
          </div>
        </a-alert>
      </div>

      <!-- 约束设置 -->
      <div class="form-section">
        <h4>约束设置</h4>

        <a-form-item field="enabled" label="启用状态">
          <a-switch v-model="formData.enabled">
            <template #checked>启用</template>
            <template #unchecked>禁用</template>
          </a-switch>
          <template #extra>
            <div class="form-extra"> 禁用后约束不会生效，但配置会保留 </div>
          </template>
        </a-form-item>

        <a-form-item field="errorMessage" label="错误提示">
          <a-input
            v-model="formData.errorMessage"
            placeholder="请输入违反约束时的错误提示"
            :max-length="100"
            show-word-limit
          />
          <template #extra>
            <div class="form-extra"> 留空将使用默认提示信息 </div>
          </template>
        </a-form-item>
      </div>

      <!-- 预览区域 -->
      <div class="form-section">
        <h4>约束预览</h4>

        <div class="constraint-preview">
          <div class="preview-header">
            <span class="constraint-name">{{
              formData.name || '约束名称'
            }}</span>
            <a-tag :color="formData.enabled ? 'green' : 'red'">
              {{ formData.enabled ? '启用' : '禁用' }}
            </a-tag>
          </div>

          <div class="preview-content">
            <div class="preview-item">
              <span class="label">所属模型：</span>
              <span class="value">{{ getModelName(formData.modelId) }}</span>
            </div>

            <div class="preview-item">
              <span class="label">约束字段：</span>
              <div class="fields-preview">
                <a-tag
                  v-for="field in selectedFieldsData"
                  :key="field.id"
                  size="small"
                >
                  {{ field.name }}
                </a-tag>
                <span v-if="selectedFields.length === 0" class="empty-text">
                  未选择字段
                </span>
              </div>
            </div>

            <div v-if="formData.description" class="preview-item">
              <span class="label">约束描述：</span>
              <span class="value">{{ formData.description }}</span>
            </div>

            <div class="preview-item">
              <span class="label">约束类型：</span>
              <span class="value">
                {{ selectedFields.length <= 1 ? '单字段约束' : '组合字段约束' }}
              </span>
            </div>
          </div>
        </div>
      </div>
    </a-form>
  </div>
</template>

<script setup lang="ts">
  import { ref, reactive, computed, watch } from 'vue';
  import draggable from 'vuedraggable';

  // 接口定义
  interface UniqueConstraint {
    id?: string;
    name: string;
    description?: string;
    modelId: string;
    fields: string[];
    enabled: boolean;
    errorMessage?: string;
  }

  interface Model {
    id: string;
    name: string;
    attributes: Array<{
      id: string;
      name: string;
      code: string;
      type: string;
    }>;
  }

  interface Field {
    id: string;
    name: string;
    code: string;
    type: string;
  }

  const props = defineProps<{
    constraint?: UniqueConstraint | null;
    modelList: Model[];
  }>();

  const emit = defineEmits<{
    change: [data: UniqueConstraint];
  }>();

  // 表单引用
  const formRef = ref();

  // 表单数据
  const formData = reactive<UniqueConstraint>({
    name: '',
    description: '',
    modelId: '',
    fields: [],
    enabled: true,
    errorMessage: '',
  });

  // 选中的字段
  const selectedFields = ref<string[]>([]);

  // 表单验证规则
  const formRules = {
    name: [
      { required: true, message: '请输入约束名称' },
      { min: 2, max: 50, message: '约束名称长度为2-50个字符' },
    ],
    modelId: [{ required: true, message: '请选择所属模型' }],
    fields: [
      {
        required: true,
        validator: (value: any, callback: (error?: string) => void) => {
          if (selectedFields.value.length === 0) {
            callback('请至少选择一个字段');
          } else {
            callback();
          }
        },
      },
    ],
  };

  // 计算属性
  const availableFields = computed(() => {
    const model = props.modelList.find((m) => m.id === formData.modelId);
    return model?.attributes || [];
  });

  const selectedFieldsData = computed({
    get: () => {
      return selectedFields.value
        .map((fieldId) => availableFields.value.find((f) => f.id === fieldId))
        .filter(Boolean) as Field[];
    },
    set: (fields: Field[]) => {
      selectedFields.value = fields.map((f) => f.id);
      formData.fields = [...selectedFields.value];
    },
  });

  // 获取模型名称
  const getModelName = (modelId: string) => {
    const model = props.modelList.find((m) => m.id === modelId);
    return model?.name || '未选择';
  };

  // 监听约束数据变化
  watch(
    () => props.constraint,
    (newConstraint) => {
      if (newConstraint) {
        Object.assign(formData, {
          ...newConstraint,
          errorMessage: newConstraint.errorMessage || '',
        });
        selectedFields.value = [...newConstraint.fields];
      } else {
        // 重置表单
        Object.assign(formData, {
          name: '',
          description: '',
          modelId: '',
          fields: [],
          enabled: true,
          errorMessage: '',
        });
        selectedFields.value = [];
      }
    },
    { immediate: true }
  );

  // 监听表单数据变化
  watch(
    formData,
    () => {
      emit('change', { ...formData });
    },
    { deep: true }
  );

  watch(
    selectedFields,
    (newFields) => {
      formData.fields = [...newFields];
    },
    { deep: true }
  );

  // 事件处理
  const handleModelChange = () => {
    // 清空已选字段
    selectedFields.value = [];
    formData.fields = [];
  };

  const toggleField = (fieldId: string) => {
    const index = selectedFields.value.indexOf(fieldId);
    if (index > -1) {
      selectedFields.value.splice(index, 1);
    } else {
      selectedFields.value.push(fieldId);
    }
  };

  const removeField = (fieldId: string) => {
    const index = selectedFields.value.indexOf(fieldId);
    if (index > -1) {
      selectedFields.value.splice(index, 1);
    }
  };

  const handleSubmit = () => {
    // 表单提交由父组件处理
  };

  // 验证表单
  const validate = async () => {
    try {
      const valid = await formRef.value?.validate();
      if (valid) {
        return { ...formData };
      }
      return null;
    } catch (error) {
      return null;
    }
  };

  // 重置表单
  const reset = () => {
    formRef.value?.resetFields();
    selectedFields.value = [];
  };

  // 暴露方法给父组件
  defineExpose({
    validate,
    reset,
  });
</script>

<style scoped>
  .unique-constraint-form {
    max-height: 70vh;
    overflow-y: auto;
  }

  .form-section {
    margin-bottom: 32px;
    padding-bottom: 24px;
    border-bottom: 1px solid #f2f3f5;
  }

  .form-section:last-child {
    border-bottom: none;
    margin-bottom: 0;
  }

  .form-section h4 {
    margin: 0 0 20px 0;
    font-size: 16px;
    font-weight: 600;
    color: #1d2129;
  }

  .form-extra {
    font-size: 12px;
    color: #86909c;
    margin-top: 4px;
  }

  /* 字段选择区域 */
  .fields-selection {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 24px;
    border: 1px solid #e5e6eb;
    border-radius: 8px;
    padding: 16px;
    background: #fafbfc;
  }

  .available-fields,
  .selected-fields {
    display: flex;
    flex-direction: column;
  }

  .available-fields h5,
  .selected-fields h5 {
    margin: 0 0 12px 0;
    font-size: 14px;
    font-weight: 600;
    color: #4e5969;
  }

  .fields-list {
    flex: 1;
    min-height: 200px;
    max-height: 300px;
    overflow-y: auto;
    border: 1px solid #e5e6eb;
    border-radius: 6px;
    background: white;
  }

  .field-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 12px;
    border-bottom: 1px solid #f2f3f5;
    cursor: pointer;
    transition: all 0.2s;
  }

  .field-item:last-child {
    border-bottom: none;
  }

  .field-item:hover {
    background: #f7f8fa;
  }

  .field-item.selected {
    background: #e6f7ff;
    border-color: #1890ff;
  }

  .field-info {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  .field-name {
    font-size: 14px;
    font-weight: 500;
    color: #1d2129;
  }

  .field-code {
    font-size: 12px;
    color: #86909c;
    font-family: 'Monaco', 'Menlo', monospace;
  }

  .field-actions {
    display: flex;
    align-items: center;
    color: #1890ff;
  }

  .draggable-list {
    min-height: 100px;
  }

  .empty-fields {
    display: flex;
    align-items: center;
    justify-content: center;
    height: 100px;
    color: #86909c;
    font-size: 14px;
  }

  .ghost {
    opacity: 0.5;
    background: #f0f8ff;
  }

  /* 约束信息 */
  .constraint-info {
    margin-top: 16px;
  }

  .info-content p {
    margin: 8px 0;
    font-size: 13px;
    line-height: 1.5;
  }

  /* 约束预览 */
  .constraint-preview {
    border: 1px solid #e5e6eb;
    border-radius: 8px;
    overflow: hidden;
    background: white;
  }

  .preview-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 16px;
    background: #fafbfc;
    border-bottom: 1px solid #e5e6eb;
  }

  .constraint-name {
    font-size: 16px;
    font-weight: 600;
    color: #1d2129;
  }

  .preview-content {
    padding: 16px;
  }

  .preview-item {
    display: flex;
    align-items: flex-start;
    margin-bottom: 12px;
    gap: 8px;
  }

  .preview-item:last-child {
    margin-bottom: 0;
  }

  .preview-item .label {
    min-width: 80px;
    font-size: 14px;
    color: #4e5969;
    font-weight: 500;
  }

  .preview-item .value {
    flex: 1;
    font-size: 14px;
    color: #1d2129;
  }

  .fields-preview {
    display: flex;
    flex-wrap: wrap;
    gap: 4px;
    align-items: center;
  }

  .empty-text {
    color: #86909c;
    font-style: italic;
  }

  /* 响应式设计 */
  @media (max-width: 768px) {
    .fields-selection {
      grid-template-columns: 1fr;
      gap: 16px;
    }

    .preview-header {
      flex-direction: column;
      align-items: flex-start;
      gap: 8px;
    }

    .preview-item {
      flex-direction: column;
      align-items: flex-start;
      gap: 4px;
    }

    .preview-item .label {
      min-width: auto;
    }
  }

  /* 表单项样式优化 */
  :deep(.arco-form-item) {
    margin-bottom: 20px;
  }

  :deep(.arco-form-item-label) {
    font-weight: 500;
    color: #1d2129;
  }

  :deep(.arco-alert) {
    border-radius: 6px;
  }

  :deep(.arco-alert-title) {
    font-weight: 600;
  }
</style>
