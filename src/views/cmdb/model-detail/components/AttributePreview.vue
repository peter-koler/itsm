<template>
  <div class="attribute-preview">
    <a-form-item
      :label="attribute.name"
      :required="attribute.required"
      :help="validationMessage"
      :validate-status="validationStatus"
    >
      <!-- 单行文本 -->
      <a-input
        v-if="attribute.type === 'text'"
        :model-value="modelValue"
        :placeholder="attribute.config?.placeholder || '请输入'"
        :max-length="attribute.config?.maxLength"
        :disabled="true"
        @update:model-value="handleUpdate"
      />

      <!-- 多行文本 -->
      <a-textarea
        v-else-if="attribute.type === 'textarea'"
        :model-value="modelValue"
        :placeholder="attribute.config?.placeholder || '请输入'"
        :rows="attribute.config?.rows || 3"
        :max-length="attribute.config?.maxLength"
        :disabled="true"
        @update:model-value="handleUpdate"
      />

      <!-- 下拉选择 -->
      <a-select
        v-else-if="attribute.type === 'select'"
        :model-value="modelValue"
        :placeholder="attribute.config?.placeholder || '请选择'"
        :multiple="attribute.config?.multiple"
        :disabled="true"
        @update:model-value="handleUpdate"
      >
        <a-option
          v-for="option in attribute.config?.options || []"
          :key="option.value"
          :value="option.value"
        >
          {{ option.label }}
        </a-option>
      </a-select>

      <!-- 单选 -->
      <a-radio-group
        v-else-if="attribute.type === 'radio'"
        :model-value="modelValue"
        :disabled="true"
        @update:model-value="handleUpdate"
      >
        <a-radio
          v-for="option in attribute.config?.options || []"
          :key="option.value"
          :value="option.value"
        >
          {{ option.label }}
        </a-radio>
      </a-radio-group>

      <!-- 多选 -->
      <a-checkbox-group
        v-else-if="attribute.type === 'checkbox'"
        :model-value="modelValue"
        :disabled="true"
        @update:model-value="handleUpdate"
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
        :model-value="modelValue"
        :checked-text="attribute.config?.checkedText || '是'"
        :unchecked-text="attribute.config?.uncheckedText || '否'"
        :disabled="true"
        @update:model-value="handleUpdate"
      />

      <!-- 数字 -->
      <a-input-number
        v-else-if="attribute.type === 'number'"
        :model-value="modelValue"
        :placeholder="attribute.config?.placeholder || '请输入数字'"
        :min="attribute.config?.min"
        :max="attribute.config?.max"
        :precision="attribute.config?.precision"
        :disabled="true"
        @update:model-value="handleUpdate"
      />

      <!-- 数字范围 -->
      <div v-else-if="attribute.type === 'number-range'" class="number-range">
        <a-input-number
          :model-value="modelValue?.[0]"
          :placeholder="'最小值'"
          :min="attribute.config?.min"
          :max="attribute.config?.max"
          :disabled="true"
          @update:model-value="(val) => handleRangeUpdate(val, 0)"
        />
        <span class="range-separator">-</span>
        <a-input-number
          :model-value="modelValue?.[1]"
          :placeholder="'最大值'"
          :min="attribute.config?.min"
          :max="attribute.config?.max"
          :disabled="true"
          @update:model-value="(val) => handleRangeUpdate(val, 1)"
        />
      </div>

      <!-- 日期 -->
      <a-date-picker
        v-else-if="attribute.type === 'date'"
        :model-value="modelValue"
        :placeholder="attribute.config?.placeholder || '请选择日期'"
        :format="attribute.config?.format || 'YYYY-MM-DD'"
        :disabled="true"
        @update:model-value="handleUpdate"
      />

      <!-- 人员 -->
      <a-select
        v-else-if="attribute.type === 'user'"
        :model-value="modelValue"
        :placeholder="attribute.config?.placeholder || '请选择人员'"
        :multiple="attribute.config?.multiple"
        :disabled="true"
        @update:model-value="handleUpdate"
      >
        <a-option value="user1">用户1</a-option>
        <a-option value="user2">用户2</a-option>
      </a-select>

      <!-- 引用 -->
      <a-select
        v-else-if="attribute.type === 'reference'"
        :model-value="modelValue"
        :placeholder="attribute.config?.placeholder || '请选择'"
        :multiple="attribute.config?.multiple"
        :disabled="true"
        @update:model-value="handleUpdate"
      >
        <a-option value="ref1">引用项1</a-option>
        <a-option value="ref2">引用项2</a-option>
      </a-select>

      <!-- 图片 -->
      <a-upload
        v-else-if="attribute.type === 'image'"
        :file-list="[]"
        :limit="attribute.config?.limit || 1"
        :disabled="true"
        list-type="picture-card"
      >
        <div class="upload-placeholder">
          <icon-plus />
          <div>上传图片</div>
        </div>
      </a-upload>

      <!-- 附件 -->
      <a-upload
        v-else-if="attribute.type === 'file'"
        :file-list="[]"
        :limit="attribute.config?.limit || 5"
        :disabled="true"
      >
        <template #upload-button>
          <a-button>
            <icon-upload />
            上传附件
          </a-button>
        </template>
      </a-upload>

      <!-- 表格 -->
      <div v-else-if="attribute.type === 'table'" class="table-preview">
        <a-table
          :columns="getTableColumns()"
          :data="[]"
          :pagination="false"
          size="small"
        />
      </div>

      <!-- 未知类型 -->
      <div v-else class="unknown-type">
        <a-alert type="warning" :message="`未知控件类型: ${attribute.type}`" />
      </div>
    </a-form-item>
  </div>
</template>

<script setup lang="ts">
  import { computed } from 'vue';

  interface Props {
    attribute: any;
    modelValue?: any;
  }

  const props = defineProps<Props>();

  const emit = defineEmits<{
    'update:model-value': [value: any];
  }>();

  const validationMessage = computed(() => {
    // 这里可以添加实时校验逻辑
    return '';
  });

  const validationStatus = computed(() => {
    return validationMessage.value ? 'error' : '';
  });

  const handleUpdate = (value: any) => {
    emit('update:model-value', value);
  };

  const handleRangeUpdate = (value: any, index: number) => {
    const range = Array.isArray(props.modelValue)
      ? [...props.modelValue]
      : [null, null];
    range[index] = value;
    emit('update:model-value', range);
  };

  const getTableColumns = () => {
    return [
      { title: '列1', dataIndex: 'col1', width: 100 },
      { title: '列2', dataIndex: 'col2', width: 100 },
      { title: '列3', dataIndex: 'col3', width: 100 },
    ];
  };
</script>

<style lang="less" scoped>
  .attribute-preview {
    .number-range {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .range-separator {
      color: #86909c;
      font-size: 14px;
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

    .table-preview {
      border: 1px solid #e5e6eb;
      border-radius: 4px;
      overflow: hidden;
    }

    .unknown-type {
      padding: 8px 0;
    }
  }

  :deep(.arco-form-item) {
    margin-bottom: 0;
  }

  :deep(.arco-form-item-label) {
    font-size: 13px;
    color: #4e5969;
  }
</style>
