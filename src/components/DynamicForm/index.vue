<template>
  <div class="dynamic-form">
    <a-form
      ref="formRef"
      :model="formData"
      :rules="formRules"
      layout="vertical"
    >
      <template v-for="group in groupedAttributes" :key="group.id || 'ungrouped'">
        <!-- 分组标题 -->
        <div v-if="group.name" class="form-group">
          <div class="group-header">
            <h4 class="group-title">{{ group.name }}</h4>
            <span v-if="group.description" class="group-description">
              {{ group.description }}
            </span>
          </div>
          
          <!-- 分组内属性 -->
          <a-row :gutter="16">
            <a-col
              v-for="attr in group.attributes"
              :key="attr.id"
              :span="getColSpan(attr.layout_width)"
            >
              <DynamicFormItem
                :attribute="attr"
                :value="formData[attr.id]"
                :readonly="readonly"
                @change="handleAttributeChange"
              />
            </a-col>
          </a-row>
        </div>
        
        <!-- 未分组属性 -->
        <div v-else class="ungrouped-attributes">
          <a-row :gutter="16">
            <a-col
              v-for="attr in group.attributes"
              :key="attr.id"
              :span="getColSpan(attr.layout_width)"
            >
              <DynamicFormItem
                :attribute="attr"
                :value="formData[attr.id]"
                :readonly="readonly"
                @change="handleAttributeChange"
              />
            </a-col>
          </a-row>
        </div>
      </template>
    </a-form>
  </div>
</template>

<script lang="ts" setup>
  import { ref, reactive, computed, watch, onMounted } from 'vue';
  import { useI18n } from 'vue-i18n';
  import type { ModelAttribute, AttributeGroup } from '@/api/cmdb/enhanced-model';
  import DynamicFormItem from './DynamicFormItem.vue';

  interface Props {
    attributes: ModelAttribute[];
    values?: Record<string, any>;
    readonly?: boolean;
    groups?: AttributeGroup[];
  }

  interface Emits {
    (e: 'change', values: Record<string, any>): void;
  }

  const props = withDefaults(defineProps<Props>(), {
    values: () => ({}),
    readonly: false,
    groups: () => [],
  });

  const emit = defineEmits<Emits>();

  const { t } = useI18n();
  const formRef = ref();
  const formData = reactive<Record<string, any>>({});
  const formRules = reactive<Record<string, any>>({});

  // 分组后的属性
  const groupedAttributes = computed(() => {
    const groups: Array<{ id?: string; name?: string; description?: string; attributes: ModelAttribute[] }> = [];
    
    if (props.groups && props.groups.length > 0) {
      // 有分组定义
      props.groups.forEach(group => {
        const groupAttrs = props.attributes.filter(attr => 
          group.attribute_ids.includes(attr.id)
        );
        if (groupAttrs.length > 0) {
          groups.push({
            id: group.id,
            name: group.name,
            description: group.description,
            attributes: groupAttrs,
          });
        }
      });
      
      // 未分组的属性
      const groupedAttrIds = props.groups.flatMap(g => g.attribute_ids);
      const ungroupedAttrs = props.attributes.filter(attr => 
        !groupedAttrIds.includes(attr.id)
      );
      
      if (ungroupedAttrs.length > 0) {
        groups.push({
          name: t('dynamicForm.ungrouped'),
          attributes: ungroupedAttrs,
        });
      }
    } else {
      // 无分组，所有属性放在一起
      groups.push({
        attributes: props.attributes,
      });
    }
    
    return groups;
  });

  // 获取栅格宽度
  const getColSpan = (layoutWidth?: string) => {
    const widthMap: Record<string, number> = {
      '1/4': 6,
      '1/3': 8,
      '1/2': 12,
      '2/3': 16,
      '3/4': 18,
      '1/1': 24,
    };
    return widthMap[layoutWidth || '1/2'] || 12;
  };

  // 初始化表单数据和验证规则
  const initializeForm = () => {
    // 清空现有数据
    Object.keys(formData).forEach(key => {
      delete formData[key];
    });
    Object.keys(formRules).forEach(key => {
      delete formRules[key];
    });

    // 初始化表单数据
    props.attributes.forEach(attr => {
      // 设置初始值
      if (props.values && props.values[attr.id] !== undefined) {
        formData[attr.id] = props.values[attr.id];
      } else if (attr.default_value !== undefined) {
        formData[attr.id] = attr.default_value;
      } else {
        formData[attr.id] = getDefaultValue(attr.type);
      }

      // 设置验证规则
      const rules: any[] = [];
      
      if (attr.is_required) {
        rules.push({
          required: true,
          message: t('dynamicForm.validation.required', { field: attr.name }),
        });
      }

      if (attr.validation_rule) {
        rules.push({
          pattern: new RegExp(attr.validation_rule.pattern),
          message: attr.validation_rule.error_message || t('dynamicForm.validation.pattern'),
        });
      }

      if (rules.length > 0) {
        formRules[attr.id] = rules;
      }
    });
  };

  // 获取默认值
  const getDefaultValue = (type: string) => {
    switch (type) {
      case 'boolean':
        return false;
      case 'number':
      case 'integer':
        return null;
      case 'array':
        return [];
      case 'object':
        return {};
      default:
        return '';
    }
  };

  // 属性值变化处理
  const handleAttributeChange = (attributeId: string, value: any) => {
    formData[attributeId] = value;
    emit('change', { ...formData });
  };

  // 表单验证
  const validate = async () => {
    try {
      await formRef.value?.validate();
      return true;
    } catch (err) {
      return false;
    }
  };

  // 重置表单
  const resetFields = () => {
    formRef.value?.resetFields();
    initializeForm();
  };

  // 暴露方法给父组件
  defineExpose({
    validate,
    resetFields,
  });

  // 监听属性变化
  watch(() => props.attributes, () => {
    initializeForm();
  }, { immediate: true });

  // 监听值变化
  watch(() => props.values, (newValues) => {
    if (newValues) {
      Object.keys(newValues).forEach(key => {
        if (formData[key] !== newValues[key]) {
          formData[key] = newValues[key];
        }
      });
    }
  }, { deep: true });

  onMounted(() => {
    initializeForm();
  });
</script>

<style scoped lang="less">
  .dynamic-form {
    .form-group {
      margin-bottom: 24px;
      
      .group-header {
        margin-bottom: 16px;
        padding-bottom: 8px;
        border-bottom: 1px solid #e8e8e8;
        
        .group-title {
          margin: 0 0 4px 0;
          font-size: 16px;
          font-weight: 600;
          color: #1d2129;
        }
        
        .group-description {
          font-size: 12px;
          color: #86909c;
        }
      }
    }
    
    .ungrouped-attributes {
      margin-bottom: 16px;
    }
  }
</style>