<template>
  <div class="wysiwyg-form-item">
    <a-form-item
      :label="attribute.name"
      :required="attribute.required"
      :help="validationErrors?.join(', ')"
      :validate-status="validationErrors?.length > 0 ? 'error' : ''"
      :extra="attribute.description"
    >
      <!-- 单行文本 -->
      <a-input
        v-if="attribute.type === 'text'"
        :model-value="modelValue"
        :placeholder="attribute.config?.placeholder || '请输入'"
        :max-length="attribute.config?.maxLength"
        :disabled="attribute.config?.disabled"
        :readonly="attribute.config?.readonly"
        @update:model-value="handleUpdate"
        @blur="handleValidation"
      />

      <!-- 多行文本 -->
      <a-textarea
        v-else-if="attribute.type === 'textarea'"
        :model-value="modelValue"
        :placeholder="attribute.config?.placeholder || '请输入'"
        :rows="attribute.config?.rows || 3"
        :max-length="attribute.config?.maxLength"
        :disabled="attribute.config?.disabled"
        :readonly="attribute.config?.readonly"
        @update:model-value="handleUpdate"
        @blur="handleValidation"
      />

      <!-- 数字输入 -->
      <a-input-number
        v-else-if="attribute.type === 'number'"
        :model-value="modelValue"
        :placeholder="attribute.config?.placeholder || '请输入数字'"
        :min="attribute.config?.min"
        :max="attribute.config?.max"
        :precision="attribute.config?.precision"
        :step="attribute.config?.step || 1"
        :disabled="attribute.config?.disabled"
        :readonly="attribute.config?.readonly"
        @update:model-value="handleUpdate"
        @blur="handleValidation"
      />

      <!-- 下拉选择 -->
      <a-select
        v-else-if="attribute.type === 'select'"
        :model-value="modelValue"
        :placeholder="attribute.config?.placeholder || '请选择'"
        :multiple="attribute.config?.multiple"
        :disabled="attribute.config?.disabled"
        :allow-clear="true"
        :allow-search="true"
        @update:model-value="handleUpdate"
        @change="handleValidation"
      >
        <a-option
          v-for="option in getSelectOptions()"
          :key="option.value"
          :value="option.value"
          :disabled="option.disabled"
        >
          {{ option.label }}
        </a-option>
      </a-select>

      <!-- 单选按钮 -->
      <a-radio-group
        v-else-if="attribute.type === 'radio'"
        :model-value="modelValue"
        :disabled="attribute.config?.disabled"
        @update:model-value="handleUpdate"
        @change="handleValidation"
      >
        <a-radio
          v-for="option in getSelectOptions()"
          :key="option.value"
          :value="option.value"
          :disabled="option.disabled"
        >
          {{ option.label }}
        </a-radio>
      </a-radio-group>

      <!-- 多选框 -->
      <a-checkbox-group
        v-else-if="attribute.type === 'checkbox'"
        :model-value="modelValue || []"
        :disabled="attribute.config?.disabled"
        @update:model-value="handleUpdate"
        @change="handleValidation"
      >
        <a-checkbox
          v-for="option in getSelectOptions()"
          :key="option.value"
          :value="option.value"
          :disabled="option.disabled"
        >
          {{ option.label }}
        </a-checkbox>
      </a-checkbox-group>

      <!-- 开关 -->
      <a-switch
        v-else-if="attribute.type === 'switch'"
        :model-value="modelValue"
        :disabled="attribute.config?.disabled"
        :checked-text="attribute.config?.checkedText || '是'"
        :unchecked-text="attribute.config?.uncheckedText || '否'"
        @update:model-value="handleUpdate"
        @change="handleValidation"
      />

      <!-- 日期选择 -->
      <a-date-picker
        v-else-if="attribute.type === 'date'"
        :model-value="modelValue"
        :placeholder="attribute.config?.placeholder || '请选择日期'"
        :format="attribute.config?.format || 'YYYY-MM-DD'"
        :disabled="attribute.config?.disabled"
        :readonly="attribute.config?.readonly"
        :allow-clear="true"
        @update:model-value="handleUpdate"
        @change="handleValidation"
      />

      <!-- 日期时间选择 -->
      <a-date-picker
        v-else-if="attribute.type === 'datetime'"
        :model-value="modelValue"
        :placeholder="attribute.config?.placeholder || '请选择日期时间'"
        :format="attribute.config?.format || 'YYYY-MM-DD HH:mm:ss'"
        :show-time="attribute.config?.showTime !== false"
        :disabled="attribute.config?.disabled"
        :readonly="attribute.config?.readonly"
        :allow-clear="true"
        @update:model-value="handleUpdate"
        @change="handleValidation"
      />

      <!-- 时间选择 -->
      <a-time-picker
        v-else-if="attribute.type === 'time'"
        :model-value="modelValue"
        :placeholder="attribute.config?.placeholder || '请选择时间'"
        :format="attribute.config?.format || 'HH:mm:ss'"
        :disabled="attribute.config?.disabled"
        :readonly="attribute.config?.readonly"
        :allow-clear="true"
        @update:model-value="handleUpdate"
        @change="handleValidation"
      />

      <!-- 文件上传 -->
      <a-upload
        v-else-if="attribute.type === 'upload'"
        :model-value="modelValue"
        :limit="attribute.config?.limit || 1"
        :max-size="attribute.config?.maxSize || 10"
        :accept="attribute.config?.accept || '*'"
        :disabled="attribute.config?.disabled"
        :directory="attribute.config?.directory"
        :multiple="attribute.config?.multiple"
        :show-file-list="true"
        :auto-upload="false"
        @update:model-value="handleUpdate"
        @change="handleValidation"
      >
        <template #upload-button>
          <div class="upload-button">
            <icon-upload />
            <div class="upload-text">点击上传文件</div>
          </div>
        </template>
      </a-upload>

      <!-- 关联引用 -->
      <a-select
        v-else-if="attribute.type === 'reference'"
        :model-value="modelValue"
        :placeholder="attribute.config?.placeholder || '请选择关联对象'"
        :multiple="attribute.config?.multiple"
        :disabled="attribute.config?.disabled"
        :allow-clear="true"
        :allow-search="true"
        :loading="referenceLoading"
        @update:model-value="handleUpdate"
        @change="handleValidation"
        @search="handleReferenceSearch"
      >
        <a-option
          v-for="option in referenceOptions"
          :key="option.value"
          :value="option.value"
        >
          {{ option.label }}
        </a-option>
      </a-select>

      <!-- 数字范围 -->
      <div v-else-if="attribute.type === 'number_range'" class="number-range">
        <a-input-number
          :model-value="modelValue?.min"
          :placeholder="'最小值'"
          :disabled="attribute.config?.disabled"
          @update:model-value="(val) => handleRangeUpdate('min', val)"
        />
        <span class="range-separator">-</span>
        <a-input-number
          :model-value="modelValue?.max"
          :placeholder="'最大值'"
          :disabled="attribute.config?.disabled"
          @update:model-value="(val) => handleRangeUpdate('max', val)"
        />
      </div>

      <!-- 日期范围 -->
      <a-range-picker
        v-else-if="attribute.type === 'date_range'"
        :model-value="modelValue"
        :placeholder="['开始日期', '结束日期']"
        :format="attribute.config?.format || 'YYYY-MM-DD'"
        :disabled="attribute.config?.disabled"
        :readonly="attribute.config?.readonly"
        @update:model-value="handleUpdate"
        @change="handleValidation"
      />

      <!-- 颜色选择 -->
      <a-color-picker
        v-else-if="attribute.type === 'color'"
        :model-value="modelValue"
        :disabled="attribute.config?.disabled"
        :show-text="true"
        :show-history="true"
        @update:model-value="handleUpdate"
        @change="handleValidation"
      />

      <!-- 评分 -->
      <a-rate
        v-else-if="attribute.type === 'rate'"
        :model-value="modelValue"
        :count="attribute.config?.count || 5"
        :allow-half="attribute.config?.allowHalf"
        :allow-clear="attribute.config?.allowClear"
        :disabled="attribute.config?.disabled"
        :readonly="attribute.config?.readonly"
        @update:model-value="handleUpdate"
        @change="handleValidation"
      />

      <!-- 滑块 -->
      <a-slider
        v-else-if="attribute.type === 'slider'"
        :model-value="modelValue"
        :min="attribute.config?.min || 0"
        :max="attribute.config?.max || 100"
        :step="attribute.config?.step || 1"
        :disabled="attribute.config?.disabled"
        :show-tooltip="true"
        :range="attribute.config?.range"
        @update:model-value="handleUpdate"
        @change="handleValidation"
      />

      <!-- 级联选择 -->
      <a-cascader
        v-else-if="attribute.type === 'cascader'"
        :model-value="modelValue"
        :options="getCascaderOptions()"
        :placeholder="attribute.config?.placeholder || '请选择'"
        :disabled="attribute.config?.disabled"
        :allow-clear="true"
        :allow-search="true"
        :multiple="attribute.config?.multiple"
        @update:model-value="handleUpdate"
        @change="handleValidation"
      />

      <!-- 树选择 -->
      <a-tree-select
        v-else-if="attribute.type === 'tree_select'"
        :model-value="modelValue"
        :data="getTreeSelectData()"
        :placeholder="attribute.config?.placeholder || '请选择'"
        :disabled="attribute.config?.disabled"
        :allow-clear="true"
        :allow-search="true"
        :multiple="attribute.config?.multiple"
        :tree-checkable="attribute.config?.checkable"
        @update:model-value="handleUpdate"
        @change="handleValidation"
      />

      <!-- 默认文本显示 -->
      <a-input
        v-else
        :model-value="modelValue"
        :placeholder="`未知控件类型: ${attribute.type}`"
        disabled
      />

      <!-- 实时校验提示 -->
      <div
        v-if="realtimeValidationMessage"
        class="realtime-validation"
        :class="{ error: !realtimeValidationPassed }"
      >
        <icon-info-circle v-if="realtimeValidationPassed" />
        <icon-close-circle v-else />
        {{ realtimeValidationMessage }}
      </div>
    </a-form-item>
  </div>
</template>

<script setup lang="ts">
  import { ref, computed, watch, onMounted } from 'vue';
  import { useDictionaryStore } from '@/store/modules/dictionary';
  import { useValidationRuleStore } from '@/store/modules/validation-rule';

  // Props & Emits
  interface Props {
    attribute: any;
    modelValue: any;
    validationErrors?: string[];
  }

  const props = defineProps<Props>();

  const emit = defineEmits<{
    'update:model-value': [value: any];
  }>();

  // Stores
  const dictionaryStore = useDictionaryStore();
  const validationRuleStore = useValidationRuleStore();

  // 响应式数据
  const referenceOptions = ref<Array<{ label: string; value: any }>>([]);
  const referenceLoading = ref(false);

  // 计算属性
  const dictionaryOptions = computed(() => {
    if (!props.attribute.config?.dictionaryId) return [];
    return dictionaryStore.getDictionaryOptions(
      props.attribute.config.dictionaryId
    );
  });

  const validationRule = computed(() => {
    if (!props.attribute.config?.validationRuleId) return null;
    return validationRuleStore.getValidationRule(
      props.attribute.config.validationRuleId
    );
  });

  const realtimeValidationPassed = ref(false);
  const realtimeValidationMessage = ref('');

  // 方法
  const handleUpdate = (value: any) => {
    emit('update:model-value', value);

    // 执行实时校验
    if (validationRule.value && typeof value === 'string') {
      try {
        const regex = new RegExp(validationRule.value.pattern);
        const isValid = regex.test(value);

        realtimeValidationPassed.value = isValid;
        realtimeValidationMessage.value = isValid
          ? validationRule.value.successMessage || '格式正确'
          : validationRule.value.errorMessage || '格式不正确';
      } catch (error) {
        realtimeValidationPassed.value = false;
        realtimeValidationMessage.value = '校验规则格式错误';
      }
    } else {
      realtimeValidationMessage.value = '';
    }
  };

  const handleRangeUpdate = (type: 'min' | 'max', value: any) => {
    const currentValue = props.modelValue || {};
    const newValue = { ...currentValue, [type]: value };
    emit('update:model-value', newValue);
  };

  const handleValidation = () => {
    // 触发表单级别的校验
    // 这里可以添加更复杂的校验逻辑
  };

  const getSelectOptions = () => {
    // 优先使用数据字典选项
    if (dictionaryOptions.value.length > 0) {
      return dictionaryOptions.value;
    }
    // 否则使用配置的选项
    return props.attribute.config?.options || [];
  };

  const getCascaderOptions = () => {
    // 级联选择的选项处理
    return props.attribute.config?.options || [];
  };

  const getTreeSelectData = () => {
    // 树选择的数据处理
    return props.attribute.config?.treeData || [];
  };

  const handleReferenceSearch = async (searchValue: string) => {
    if (!props.attribute.config?.targetModel) return;

    referenceLoading.value = true;
    try {
      // 这里应该调用实际的API来搜索关联对象
      // const results = await searchReferenceObjects(
      //   props.attribute.config.targetModel,
      //   searchValue
      // );
      // referenceOptions.value = results.map(item => ({
      //   label: item[props.attribute.config.displayField],
      //   value: item.id
      // }));

      // 模拟数据
      referenceOptions.value = [
        { label: `搜索结果1: ${searchValue}`, value: '1' },
        { label: `搜索结果2: ${searchValue}`, value: '2' },
      ];
    } catch (error) {
      console.error('关联对象搜索失败:', error);
    } finally {
      referenceLoading.value = false;
    }
  };

  // 生命周期
  onMounted(() => {
    // 加载数据字典选项
    if (props.attribute.config?.dictionaryId) {
      dictionaryStore.loadDictionaryOptions(
        props.attribute.config.dictionaryId
      );
    }

    // 加载校验规则
    if (props.attribute.config?.validationRuleId) {
      validationRuleStore.loadValidationRule(
        props.attribute.config.validationRuleId
      );
    }

    // 加载关联对象选项
    if (props.attribute.type === 'reference' && props.modelValue) {
      handleReferenceSearch('');
    }
  });

  // 监听属性变化
  watch(
    () => props.attribute.config?.dictionaryId,
    (newDictionaryId) => {
      if (newDictionaryId) {
        dictionaryStore.loadDictionaryOptions(newDictionaryId);
      }
    }
  );

  watch(
    () => props.attribute.config?.validationRuleId,
    (newRuleId) => {
      if (newRuleId) {
        validationRuleStore.loadValidationRule(newRuleId);
      }
    }
  );
</script>

<style lang="less" scoped>
  .wysiwyg-form-item {
    .number-range {
      display: flex;
      align-items: center;
      gap: 8px;

      .range-separator {
        color: #86909c;
        font-weight: 500;
      }
    }

    .upload-button {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 20px;
      border: 1px dashed #d9d9d9;
      border-radius: 6px;
      cursor: pointer;
      transition: all 0.2s;

      &:hover {
        border-color: #165dff;
        color: #165dff;
      }

      .upload-text {
        margin-top: 8px;
        font-size: 14px;
      }
    }

    .realtime-validation {
      display: flex;
      align-items: center;
      gap: 4px;
      margin-top: 4px;
      font-size: 12px;
      color: #00b42a;

      &.error {
        color: #f53f3f;
      }
    }
  }
</style>
