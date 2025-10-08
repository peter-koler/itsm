<template>
  <div class="real-time-attribute-renderer">
    <!-- 属性标签 -->
    <div class="attribute-label">
      <span
        class="label-text"
        :class="{ editable: editable }"
        @click="handleLabelClick"
      >
        {{ attribute.name }}
      </span>
      <span v-if="attribute.required" class="required-mark">*</span>

      <!-- 布局调整器 -->
      <div v-if="editable" class="layout-resizer">
        <a-select
          :model-value="attribute.layout || '1/2'"
          size="mini"
          @change="handleLayoutChange"
          @click.stop
        >
          <a-option value="1/4">1/4</a-option>
          <a-option value="1/3">1/3</a-option>
          <a-option value="1/2">1/2</a-option>
          <a-option value="1/1">1/1</a-option>
        </a-select>
      </div>
    </div>

    <!-- 真实组件渲染 -->
    <div class="attribute-control">
      <!-- 单行文本 -->
      <a-input
        v-if="attribute.type === 'text'"
        :model-value="attribute.config?.defaultValue || ''"
        :placeholder="attribute.config?.placeholder || '请输入'"
        :disabled="!editable"
        @input="handleValueChange"
        @focus="handleFocus"
      />

      <!-- 多行文本 -->
      <a-textarea
        v-else-if="attribute.type === 'textarea'"
        :model-value="attribute.config?.defaultValue || ''"
        :placeholder="attribute.config?.placeholder || '请输入'"
        :rows="attribute.config?.rows || 3"
        :disabled="!editable"
        @input="handleValueChange"
        @focus="handleFocus"
      />

      <!-- 下拉选择 -->
      <a-select
        v-else-if="attribute.type === 'select'"
        :model-value="attribute.config?.defaultValue"
        :placeholder="attribute.config?.placeholder || '请选择'"
        :multiple="attribute.config?.multiple || false"
        :disabled="!editable"
        @change="handleValueChange"
        @focus="handleFocus"
      >
        <a-option
          v-for="option in attribute.config?.options || []"
          :key="option.value"
          :value="option.value"
        >
          {{ option.label }}
        </a-option>
      </a-select>

      <!-- 单选框 -->
      <a-radio-group
        v-else-if="attribute.type === 'radio'"
        :model-value="attribute.config?.defaultValue"
        :disabled="!editable"
        @change="handleValueChange"
        @focus="handleFocus"
      >
        <a-radio
          v-for="option in attribute.config?.options || []"
          :key="option.value"
          :value="option.value"
        >
          {{ option.label }}
        </a-radio>
      </a-radio-group>

      <!-- 复选框 -->
      <a-checkbox-group
        v-else-if="attribute.type === 'checkbox'"
        :model-value="attribute.config?.defaultValue || []"
        :disabled="!editable"
        @change="handleValueChange"
        @focus="handleFocus"
      >
        <a-checkbox
          v-for="option in attribute.config?.options || []"
          :key="option.value"
          :value="option.value"
        >
          {{ option.label }}
        </a-checkbox>
      </a-checkbox-group>

      <!-- 开关 -->
      <a-switch
        v-else-if="attribute.type === 'switch'"
        :model-value="attribute.config?.defaultValue || false"
        :disabled="!editable"
        @change="handleValueChange"
        @focus="handleFocus"
      />

      <!-- 数字输入 -->
      <a-input-number
        v-else-if="attribute.type === 'number'"
        :model-value="attribute.config?.defaultValue"
        :placeholder="attribute.config?.placeholder || '请输入数字'"
        :min="attribute.config?.min"
        :max="attribute.config?.max"
        :disabled="!editable"
        @input="handleValueChange"
        @focus="handleFocus"
      />

      <!-- 日期选择 -->
      <a-date-picker
        v-else-if="attribute.type === 'date'"
        :model-value="attribute.config?.defaultValue"
        :placeholder="attribute.config?.placeholder || '请选择日期'"
        :format="attribute.config?.format || 'YYYY-MM-DD'"
        :disabled="!editable"
        @change="handleValueChange"
        @focus="handleFocus"
      />

      <!-- 用户选择 -->
      <a-select
        v-else-if="attribute.type === 'user'"
        :model-value="attribute.config?.defaultValue"
        :placeholder="attribute.config?.placeholder || '请选择用户'"
        :multiple="attribute.config?.multiple || false"
        :disabled="!editable"
        @change="handleValueChange"
        @focus="handleFocus"
      >
        <a-option value="user1">用户1</a-option>
        <a-option value="user2">用户2</a-option>
      </a-select>

      <!-- 引用选择 -->
      <a-select
        v-else-if="attribute.type === 'reference'"
        :model-value="attribute.config?.defaultValue"
        :placeholder="attribute.config?.placeholder || '请选择引用'"
        :disabled="!editable"
        @change="handleValueChange"
        @focus="handleFocus"
      >
        <a-option value="ref1">引用1</a-option>
        <a-option value="ref2">引用2</a-option>
      </a-select>

      <!-- 图片上传 -->
      <a-upload
        v-else-if="attribute.type === 'image'"
        :disabled="!editable"
        list-type="picture-card"
        :show-file-list="true"
        :limit="attribute.config?.limit || 1"
        @change="handleValueChange"
      >
        <div class="upload-placeholder">
          <icon-plus />
          <div>上传图片</div>
        </div>
      </a-upload>

      <!-- 文件上传 -->
      <a-upload
        v-else-if="attribute.type === 'file'"
        :disabled="!editable"
        :show-file-list="true"
        :limit="attribute.config?.limit || 1"
        @change="handleValueChange"
      >
        <template #upload-button>
          <a-button>
            <icon-upload />
            上传文件
          </a-button>
        </template>
      </a-upload>

      <!-- 未知类型 -->
      <div v-else class="unknown-type">
        未知控件类型: {{ attribute.type }}
      </div>
    </div>

    <!-- 校验错误提示 -->
    <div v-if="validationError" class="validation-error">
      {{ validationError }}
    </div>

    <!-- 属性描述 -->
    <div v-if="attribute.description" class="attribute-description">
      {{ attribute.description }}
    </div>

    <!-- 编辑模式下的快速编辑 -->
    <div
      v-if="editable && showQuickEdit"
      class="quick-edit-overlay"
      @click.stop
    >
      <div class="quick-edit-panel">
        <div class="quick-edit-header">
          <span>快速编辑</span>
          <a-button size="mini" type="text" @click="hideQuickEdit">
            <icon-close />
          </a-button>
        </div>
        <div class="quick-edit-content">
          <a-form :model="quickEditForm" size="small" layout="vertical">
            <a-form-item label="属性名称">
              <a-input v-model="quickEditForm.name" />
            </a-form-item>
            <a-form-item v-if="hasPlaceholder" label="占位符">
              <a-input v-model="quickEditForm.placeholder" />
            </a-form-item>
            <a-form-item label="是否必填">
              <a-switch v-model="quickEditForm.required" />
            </a-form-item>
            <a-form-item label="布局比例">
              <a-select v-model="quickEditForm.layout">
                <a-option value="1/4">1/4</a-option>
                <a-option value="1/3">1/3</a-option>
                <a-option value="1/2">1/2</a-option>
                <a-option value="1/1">1/1</a-option>
              </a-select>
            </a-form-item>
          </a-form>
          <div class="quick-edit-actions">
            <a-button size="small" @click="hideQuickEdit">取消</a-button>
            <a-button size="small" type="primary" @click="applyQuickEdit"
              >确定</a-button
            >
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { ref, computed, reactive, watch } from 'vue';

  interface AttributeConfig {
    placeholder?: string;
    defaultValue?: any;
    options?: Array<{ label: string; value: any }>;
    multiple?: boolean;
    rows?: number;
    min?: number;
    max?: number;
    format?: string;
    limit?: number;
    validationRule?: string;
    dictionaryId?: string;
  }

  interface Attribute {
    id: string;
    name: string;
    type: string;
    required?: boolean;
    layout?: string;
    description?: string;
    config?: AttributeConfig;
  }

  const props = defineProps<{
    attribute: Attribute;
    editable?: boolean;
  }>();

  const emit = defineEmits<{
    update: [attribute: Partial<Attribute>];
    resize: [attributeId: string, layout: string];
    focus: [attribute: Attribute];
  }>();

  // 校验错误
  const validationError = ref('');

  // 快速编辑
  const showQuickEdit = ref(false);
  const quickEditForm = reactive({
    name: '',
    placeholder: '',
    required: false,
    layout: '1/2',
  });

  // 计算属性
  const hasPlaceholder = computed(() => {
    return [
      'text',
      'textarea',
      'select',
      'number',
      'date',
      'user',
      'reference',
    ].includes(props.attribute.type);
  });

  // 监听属性变化
  watch(
    () => props.attribute,
    (newAttr) => {
      Object.assign(quickEditForm, {
        name: newAttr.name,
        placeholder: newAttr.config?.placeholder || '',
        required: newAttr.required || false,
        layout: newAttr.layout || '1/2',
      });
    },
    { immediate: true }
  );

  // 事件处理
  const handleLabelClick = () => {
    if (props.editable) {
      showQuickEdit.value = true;
    }
  };

  // 校验逻辑
  const validateValue = (value: any) => {
    validationError.value = '';

    // 必填校验
    if (
      props.attribute.required &&
      (!value || (Array.isArray(value) && value.length === 0))
    ) {
      validationError.value = '此字段为必填项';
      return;
    }

    // 类型特定校验
    if (
      props.attribute.type === 'text' &&
      props.attribute.config?.validationRule
    ) {
      const regex = new RegExp(props.attribute.config.validationRule);
      if (value && !regex.test(value)) {
        validationError.value = '输入格式不正确';
        return;
      }
    }

    // 数字范围校验
    if (props.attribute.type === 'number' && value !== undefined) {
      const { min, max } = props.attribute.config || {};
      if (min !== undefined && value < min) {
        validationError.value = `最小值为 ${min}`;
        return;
      }
      if (max !== undefined && value > max) {
        validationError.value = `最大值为 ${max}`;
      }
    }
  };

  const handleValueChange = (value: any) => {
    // 实时校验（文本类带正则）
    validateValue(value);

    // 触发更新，保持所见即所得
    emit('update', {
      id: props.attribute.id,
      config: {
        ...props.attribute.config,
        defaultValue: value,
      },
    });
  };

  const handleLayoutChange = (layout: string) => {
    emit('resize', props.attribute.id, layout);
    emit('update', {
      id: props.attribute.id,
      layout,
    });
  };

  const handleFocus = () => {
    // 聚焦时同步右侧面板选中
    emit('focus', props.attribute);
  };

  // 快速编辑
  const hideQuickEdit = () => {
    showQuickEdit.value = false;
  };

  const applyQuickEdit = () => {
    emit('update', {
      id: props.attribute.id,
      name: quickEditForm.name,
      required: quickEditForm.required,
      layout: quickEditForm.layout,
      config: {
        ...props.attribute.config,
        placeholder: quickEditForm.placeholder,
      },
    });
    hideQuickEdit();
  };
</script>

<style scoped>
  .real-time-attribute-renderer {
    position: relative;
    width: 100%;
  }

  .attribute-label {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 8px;
    gap: 8px;
  }

  .label-text {
    font-size: 14px;
    color: #1d2129;
    font-weight: 500;
    flex: 1;
  }

  .label-text.editable {
    cursor: pointer;
    padding: 2px 4px;
    border-radius: 4px;
    transition: background-color 0.2s;
  }

  .label-text.editable:hover {
    background-color: #f2f3f5;
  }

  .required-mark {
    color: #f53f3f;
    font-size: 14px;
  }

  .layout-resizer {
    flex-shrink: 0;
  }

  .attribute-control {
    width: 100%;
  }

  .validation-error {
    margin-top: 4px;
    font-size: 12px;
    color: #f53f3f;
    line-height: 1.4;
  }

  .attribute-description {
    margin-top: 4px;
    font-size: 12px;
    color: #86909c;
    line-height: 1.4;
  }

  .unknown-type {
    padding: 12px;
    background: #f7f8fa;
    border: 1px dashed #e5e6eb;
    border-radius: 4px;
    text-align: center;
    color: #86909c;
    font-size: 12px;
  }

  .upload-placeholder {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    width: 100px;
    height: 100px;
    color: #86909c;
    font-size: 12px;
  }

  /* 快速编辑覆盖层 */
  .quick-edit-overlay {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(0, 0, 0, 0.5);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 1000;
  }

  .quick-edit-panel {
    background: white;
    border-radius: 8px;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
    width: 300px;
    max-width: 90vw;
  }

  .quick-edit-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 12px 16px;
    border-bottom: 1px solid #e5e6eb;
    font-weight: 500;
  }

  .quick-edit-content {
    padding: 16px;
  }

  .quick-edit-actions {
    display: flex;
    justify-content: flex-end;
    gap: 8px;
    margin-top: 16px;
    padding-top: 16px;
    border-top: 1px solid #f2f3f5;
  }

  /* 响应式 */
  @media (max-width: 768px) {
    .quick-edit-panel {
      width: 280px;
    }

    .attribute-label {
      flex-direction: column;
      align-items: flex-start;
      gap: 4px;
    }

    .layout-resizer {
      align-self: flex-end;
    }
  }
</style>
