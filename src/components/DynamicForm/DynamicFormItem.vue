<template>
  <a-form-item
    :field="attribute.id"
    :label="attribute.name"
    :required="attribute.is_required"
    :help="attribute.description"
  >
    <!-- 单行文本 -->
    <a-input
      v-if="attribute.type === 'string' && attribute.widget_type === 'input'"
      :model-value="value"
      :placeholder="attribute.placeholder"
      :readonly="readonly"
      @update:model-value="handleChange"
    />
    
    <!-- 多行文本 -->
    <a-textarea
      v-else-if="attribute.type === 'string' && attribute.widget_type === 'textarea'"
      :model-value="value"
      :placeholder="attribute.placeholder"
      :readonly="readonly"
      :rows="3"
      @update:model-value="handleChange"
    />
    
    <!-- 数字输入 -->
    <a-input-number
      v-else-if="attribute.type === 'number' || attribute.type === 'integer'"
      :model-value="value"
      :placeholder="attribute.placeholder"
      :readonly="readonly"
      :precision="attribute.type === 'integer' ? 0 : 2"
      @update:model-value="handleChange"
    />
    
    <!-- 布尔值 -->
    <a-switch
      v-else-if="attribute.type === 'boolean'"
      :model-value="value"
      :disabled="readonly"
      @update:model-value="handleChange"
    />
    
    <!-- 日期选择 -->
    <a-date-picker
      v-else-if="attribute.type === 'date'"
      :model-value="value"
      :placeholder="attribute.placeholder"
      :readonly="readonly"
      @update:model-value="handleChange"
    />
    
    <!-- 日期时间选择 -->
    <a-date-picker
      v-else-if="attribute.type === 'datetime'"
      :model-value="value"
      :placeholder="attribute.placeholder"
      :readonly="readonly"
      show-time
      @update:model-value="handleChange"
    />
    
    <!-- 下拉选择 -->
    <a-select
      v-else-if="attribute.widget_type === 'select'"
      :model-value="value"
      :placeholder="attribute.placeholder"
      :disabled="readonly"
      allow-clear
      @update:model-value="handleChange"
    >
      <a-option
        v-for="option in getSelectOptions()"
        :key="option.value"
        :value="option.value"
      >
        {{ option.label }}
      </a-option>
    </a-select>
    
    <!-- 单选框组 -->
    <a-radio-group
      v-else-if="attribute.widget_type === 'radio'"
      :model-value="value"
      :disabled="readonly"
      @update:model-value="handleChange"
    >
      <a-radio
        v-for="option in getSelectOptions()"
        :key="option.value"
        :value="option.value"
      >
        {{ option.label }}
      </a-radio>
    </a-radio-group>
    
    <!-- 多选框组 -->
    <a-checkbox-group
      v-else-if="attribute.widget_type === 'checkbox'"
      :model-value="value"
      :disabled="readonly"
      @update:model-value="handleChange"
    >
      <a-checkbox
        v-for="option in getSelectOptions()"
        :key="option.value"
        :value="option.value"
      >
        {{ option.label }}
      </a-checkbox>
    </a-checkbox-group>
    
    <!-- 文件上传 -->
    <a-upload
      v-else-if="attribute.widget_type === 'upload'"
      :model-value="value"
      :disabled="readonly"
      @update:model-value="handleChange"
    />
    
    <!-- 默认文本输入 -->
    <a-input
      v-else
      :model-value="value"
      :placeholder="attribute.placeholder"
      :readonly="readonly"
      @update:model-value="handleChange"
    />
    
    <!-- 验证错误提示 -->
    <div v-if="validationError" class="validation-error">
      {{ validationError }}
    </div>
  </a-form-item>
</template>

<script lang="ts" setup>
  import { ref, computed, watch } from 'vue';
  import { useI18n } from 'vue-i18n';
  import type { ModelAttribute } from '@/api/cmdb/enhanced-model';

  interface Props {
    attribute: ModelAttribute;
    value: any;
    readonly?: boolean;
  }

  interface Emits {
    (e: 'change', attributeId: string, value: any): void;
  }

  const props = withDefaults(defineProps<Props>(), {
    readonly: false,
  });

  const emit = defineEmits<Emits>();

  const { t } = useI18n();
  const validationError = ref('');

  // 获取选择项选项
  const getSelectOptions = () => {
    if (props.attribute.dictionary_data) {
      return props.attribute.dictionary_data.items.map(item => ({
        value: item.value,
        label: item.label,
      }));
    }
    return [];
  };

  // 值变化处理
  const handleChange = (newValue: any) => {
    // 清除验证错误
    validationError.value = '';
    
    // 执行验证
    if (props.attribute.validation_rule && newValue) {
      const pattern = new RegExp(props.attribute.validation_rule.pattern);
      if (!pattern.test(String(newValue))) {
        validationError.value = props.attribute.validation_rule.error_message || 
          t('dynamicForm.validation.pattern');
      }
    }
    
    emit('change', props.attribute.id, newValue);
  };

  // 监听值变化进行验证
  watch(() => props.value, (newValue) => {
    if (props.attribute.validation_rule && newValue) {
      const pattern = new RegExp(props.attribute.validation_rule.pattern);
      if (!pattern.test(String(newValue))) {
        validationError.value = props.attribute.validation_rule.error_message || 
          t('dynamicForm.validation.pattern');
      } else {
        validationError.value = '';
      }
    }
  });
</script>

<style scoped lang="less">
  .validation-error {
    margin-top: 4px;
    font-size: 12px;
    color: #f53f3f;
  }
</style>