import { defineStore } from 'pinia';
import { ref, reactive, computed } from 'vue';

export interface AttributeConfig {
  placeholder?: string;
  defaultValue?: any;
  options?: Array<{ label: string; value: any }>;
  multiple?: boolean;
  rows?: number;
  maxLength?: number;
  min?: number;
  max?: number;
  step?: number;
  precision?: number;
  format?: string;
  showTime?: boolean;
  limit?: number;
  maxSize?: number;
  accept?: string;
  dictionaryId?: string;
  validationRuleId?: string;
  unique?: boolean;
  conditional?: boolean;
  conditionRule?: string;
}

export interface Attribute {
  id: string;
  name: string;
  code: string;
  type: string;
  required: boolean;
  layout: string;
  description?: string;
  order: number;
  hidden: boolean;
  config: AttributeConfig;
  groupId?: string;
}

export interface Group {
  id: string;
  name: string;
  code: string;
  description?: string;
  style: 'collapse' | 'card' | 'border';
  collapsed: boolean;
  layout: 'grid' | 'flex';
  columns: number;
  gap: number;
  permissions: string[];
  roles: string[];
  conditional: boolean;
  conditionRule?: string;
  sortable: boolean;
  order: number;
  attributes: string[];
}

export interface UniqueConstraint {
  id: string;
  name: string;
  description?: string;
  fields: string[];
  isSystem: boolean;
  enabled: boolean;
}

export interface AttributeTemplate {
  id: string;
  name: string;
  category: string;
  description?: string;
  attributes: Partial<Attribute>[];
}

export interface ModelSchema {
  modelId: string;
  modelName: string;
  groups: Group[];
  ungrouped: string[];
  attributes: Record<string, Attribute>;
  uniqueConstraints: UniqueConstraint[];
  templates: AttributeTemplate[];
}

export const useModelDesignerStore = defineStore('modelDesigner', () => {
  // 状态
  const currentModelId = ref<string>('');
  const modelSchema = reactive<ModelSchema>({
    modelId: '',
    modelName: '',
    groups: [],
    ungrouped: [],
    attributes: {},
    uniqueConstraints: [],
    templates: [],
  });

  const selectedItem = ref<{ type: 'group' | 'attribute'; id: string } | null>(
    null
  );
  const isEditMode = ref(false);
  const isDirty = ref(false);

  // 计算属性
  const allAttributes = computed(() => Object.values(modelSchema.attributes));

  const groupedAttributes = computed(() => {
    const result: Record<string, Attribute[]> = {};

    modelSchema.groups.forEach((group) => {
      result[group.id] = group.attributes
        .map((attrId) => modelSchema.attributes[attrId])
        .filter(Boolean)
        .sort((a, b) => a.order - b.order);
    });

    return result;
  });

  const ungroupedAttributes = computed(() => {
    return modelSchema.ungrouped
      .map((attrId) => modelSchema.attributes[attrId])
      .filter(Boolean)
      .sort((a, b) => a.order - b.order);
  });

  const sortedGroups = computed(() => {
    return [...modelSchema.groups].sort((a, b) => a.order - b.order);
  });

  // 工具方法（前置，避免 no-use-before-define）
  const generateGroupCode = (): string => {
    const timestamp = Date.now().toString(36);
    const random = Math.random().toString(36).substr(2, 5);
    return `${timestamp}${random}`.substr(0, 16);
  };

  const generateAttributeCode = (name: string): string => {
    const cleanName = (name || '').toLowerCase().replace(/[^a-z0-9]/g, '_');
    const timestamp = Date.now().toString().slice(-4);
    return `${cleanName || 'field'}_${timestamp}`;
  };

  const getDefaultConfig = (type: string): AttributeConfig => {
    const configs: Record<string, AttributeConfig> = {
      text: { placeholder: '请输入', defaultValue: '', maxLength: 255 },
      textarea: {
        placeholder: '请输入',
        defaultValue: '',
        rows: 3,
        maxLength: 1000,
      },
      select: {
        placeholder: '请选择',
        options: [{ label: '选项1', value: '1' }],
        multiple: false,
      },
      radio: { options: [{ label: '选项1', value: '1' }] },
      checkbox: { options: [{ label: '选项1', value: '1' }] },
      switch: { defaultValue: false },
      number: {
        placeholder: '请输入数字',
        min: 0,
        max: 999999,
        step: 1,
        precision: 0,
      },
      date: {
        placeholder: '请选择日期',
        format: 'YYYY-MM-DD',
        showTime: false,
      },
      user: { placeholder: '请选择用户', multiple: false },
      reference: { placeholder: '请选择引用' },
      image: { limit: 1, maxSize: 10 },
      file: { limit: 1, maxSize: 10, accept: '' },
    };
    return configs[type] || {};
  };

  const markDirty = () => {
    isDirty.value = true;
  };

  const markClean = () => {
    isDirty.value = false;
  };

  // 操作方法
  const initializeModel = (modelId: string, modelName: string) => {
    currentModelId.value = modelId;
    modelSchema.modelId = modelId;
    modelSchema.modelName = modelName;
    isDirty.value = false;
  };

  const loadModelSchema = (schema: Partial<ModelSchema>) => {
    Object.assign(modelSchema, {
      groups: [],
      ungrouped: [],
      attributes: {},
      uniqueConstraints: [],
      templates: [],
      ...schema,
    });
    isDirty.value = false;
  };

  // 分组操作
  const addGroup = (groupData?: Partial<Group>): Group => {
    const newGroup: Group = {
      id: `group_${Date.now()}`,
      name: `分组${modelSchema.groups.length + 1}`,
      code: generateGroupCode(),
      description: '',
      style: 'collapse',
      collapsed: false,
      layout: 'grid',
      columns: 2,
      gap: 16,
      permissions: ['read', 'write'],
      roles: [],
      conditional: false,
      conditionRule: '',
      sortable: true,
      order: modelSchema.groups.length,
      attributes: [],
      ...groupData,
    };

    modelSchema.groups.push(newGroup);
    markDirty();
    return newGroup;
  };

  const updateGroup = (groupId: string, updates: Partial<Group>) => {
    const group = modelSchema.groups.find((g) => g.id === groupId);
    if (group) {
      Object.assign(group, updates);
      markDirty();
    }
  };

  const deleteGroup = (groupId: string) => {
    const groupIndex = modelSchema.groups.findIndex((g) => g.id === groupId);
    if (groupIndex === -1) return;

    const group = modelSchema.groups[groupIndex];

    // 将分组内属性移到未分组
    group.attributes.forEach((attrId) => {
      if (!modelSchema.ungrouped.includes(attrId)) {
        modelSchema.ungrouped.push(attrId);
      }
    });

    // 删除分组
    modelSchema.groups.splice(groupIndex, 1);

    // 清除选中状态
    if (
      selectedItem.value?.type === 'group' &&
      selectedItem.value.id === groupId
    ) {
      selectedItem.value = null;
    }

    markDirty();
  };

  const moveGroup = (fromIndex: number, toIndex: number) => {
    const { groups } = modelSchema;
    const [movedGroup] = groups.splice(fromIndex, 1);
    groups.splice(toIndex, 0, movedGroup);

    // 更新排序
    groups.forEach((group, index) => {
      group.order = index;
    });

    markDirty();
  };

  // 属性操作
  const addAttribute = (
    attributeData: Partial<Attribute>,
    groupId?: string
  ): Attribute => {
    const newAttribute: Attribute = {
      id: `attr_${Date.now()}`,
      name: `属性${Object.keys(modelSchema.attributes).length + 1}`,
      code: generateAttributeCode(attributeData.name || ''),
      type: 'text',
      required: false,
      layout: '1/2',
      description: '',
      order: Object.keys(modelSchema.attributes).length,
      hidden: false,
      config: getDefaultConfig(attributeData.type || 'text'),
      ...attributeData,
    };

    // 添加到属性字典
    modelSchema.attributes[newAttribute.id] = newAttribute;

    // 添加到分组或未分组
    if (groupId) {
      const group = modelSchema.groups.find((g) => g.id === groupId);
      if (group) {
        group.attributes.push(newAttribute.id);
      }
    } else {
      modelSchema.ungrouped.push(newAttribute.id);
    }

    markDirty();
    return newAttribute;
  };

  const updateAttribute = (
    attributeId: string,
    updates: Partial<Attribute>
  ) => {
    const attribute = modelSchema.attributes[attributeId];
    if (attribute) {
      Object.assign(attribute, updates);
      markDirty();
    }
  };

  const deleteAttribute = (attributeId: string) => {
    // 从属性字典中删除
    delete modelSchema.attributes[attributeId];

    // 从分组中删除
    modelSchema.groups.forEach((group) => {
      const index = group.attributes.indexOf(attributeId);
      if (index > -1) {
        group.attributes.splice(index, 1);
      }
    });

    // 从未分组中删除
    const ungroupedIndex = modelSchema.ungrouped.indexOf(attributeId);
    if (ungroupedIndex > -1) {
      modelSchema.ungrouped.splice(ungroupedIndex, 1);
    }

    // 清除选中状态
    if (
      selectedItem.value?.type === 'attribute' &&
      selectedItem.value.id === attributeId
    ) {
      selectedItem.value = null;
    }

    markDirty();
  };

  const moveAttributeToGroup = (
    attributeId: string,
    targetGroupId: string | null
  ) => {
    // 从当前位置移除
    modelSchema.groups.forEach((group) => {
      const index = group.attributes.indexOf(attributeId);
      if (index > -1) {
        group.attributes.splice(index, 1);
      }
    });

    const ungroupedIndex = modelSchema.ungrouped.indexOf(attributeId);
    if (ungroupedIndex > -1) {
      modelSchema.ungrouped.splice(ungroupedIndex, 1);
    }

    // 添加到目标位置
    if (targetGroupId) {
      const targetGroup = modelSchema.groups.find(
        (g) => g.id === targetGroupId
      );
      if (targetGroup) {
        targetGroup.attributes.push(attributeId);
      }
    } else {
      modelSchema.ungrouped.push(attributeId);
    }

    markDirty();
  };

  const moveAttributeInGroup = (
    groupId: string | null,
    fromIndex: number,
    toIndex: number
  ) => {
    let attributes: string[];

    if (groupId) {
      const group = modelSchema.groups.find((g) => g.id === groupId);
      if (!group) return;
      attributes = group.attributes;
    } else {
      attributes = modelSchema.ungrouped;
    }

    const [movedAttribute] = attributes.splice(fromIndex, 1);
    attributes.splice(toIndex, 0, movedAttribute);

    markDirty();
  };

  const copyAttribute = (attributeId: string): Attribute | null => {
    const originalAttribute = modelSchema.attributes[attributeId];
    if (!originalAttribute) return null;

    const copiedAttribute = addAttribute({
      ...originalAttribute,
      name: `${originalAttribute.name}_副本`,
      code: generateAttributeCode(`${originalAttribute.name}_副本`),
    });

    return copiedAttribute;
  };

  // 唯一性约束操作
  const addUniqueConstraint = (
    constraintData: Partial<UniqueConstraint>
  ): UniqueConstraint => {
    const newConstraint: UniqueConstraint = {
      id: `constraint_${Date.now()}`,
      name: `约束${modelSchema.uniqueConstraints.length + 1}`,
      description: '',
      fields: [],
      isSystem: false,
      enabled: true,
      ...constraintData,
    };

    modelSchema.uniqueConstraints.push(newConstraint);
    markDirty();
    return newConstraint;
  };

  const updateUniqueConstraint = (
    constraintId: string,
    updates: Partial<UniqueConstraint>
  ) => {
    const constraint = modelSchema.uniqueConstraints.find(
      (c) => c.id === constraintId
    );
    if (constraint && !constraint.isSystem) {
      Object.assign(constraint, updates);
      markDirty();
    }
  };

  const deleteUniqueConstraint = (constraintId: string) => {
    const index = modelSchema.uniqueConstraints.findIndex(
      (c) => c.id === constraintId
    );
    if (index > -1 && !modelSchema.uniqueConstraints[index].isSystem) {
      modelSchema.uniqueConstraints.splice(index, 1);
      markDirty();
    }
  };

  // 模板操作
  const saveAsTemplate = (
    templateData: Partial<AttributeTemplate>
  ): AttributeTemplate => {
    const selectedAttributes =
      selectedItem.value?.type === 'group'
        ? groupedAttributes.value[selectedItem.value.id] || []
        : allAttributes.value;

    const newTemplate: AttributeTemplate = {
      id: `template_${Date.now()}`,
      name: `模板${modelSchema.templates.length + 1}`,
      category: 'custom',
      description: '',
      attributes: selectedAttributes.map((attr) => ({
        name: attr.name,
        type: attr.type,
        required: attr.required,
        layout: attr.layout,
        config: { ...attr.config },
      })),
      ...templateData,
    };

    modelSchema.templates.push(newTemplate);
    markDirty();
    return newTemplate;
  };

  const applyTemplate = (templateId: string, targetGroupId?: string) => {
    const template = modelSchema.templates.find((t) => t.id === templateId);
    if (!template) return;

    template.attributes.forEach((attrData) => {
      addAttribute(attrData, targetGroupId);
    });
  };

  // 选择操作
  const selectGroup = (groupId: string) => {
    selectedItem.value = { type: 'group', id: groupId };
  };

  const selectAttribute = (attributeId: string) => {
    selectedItem.value = { type: 'attribute', id: attributeId };
  };

  const clearSelection = () => {
    selectedItem.value = null;
  };

  // 工具方法
  // （已前置到文件上方，避免重复定义）

  // 验证方法
  const validateSchema = (): { valid: boolean; errors: string[] } => {
    const errors: string[] = [];

    // 验证属性
    Object.values(modelSchema.attributes).forEach((attr) => {
      if (!attr.name.trim()) {
        errors.push(`属性 ${attr.id} 缺少名称`);
      }
      if (!attr.code.trim()) {
        errors.push(`属性 ${attr.name} 缺少标识符`);
      }
    });

    // 验证分组
    modelSchema.groups.forEach((group) => {
      if (!group.name.trim()) {
        errors.push(`分组 ${group.id} 缺少名称`);
      }
    });

    // 验证唯一性约束
    modelSchema.uniqueConstraints.forEach((constraint) => {
      if (constraint.fields.length === 0) {
        errors.push(`约束 ${constraint.name} 没有指定字段`);
      }
    });

    return {
      valid: errors.length === 0,
      errors,
    };
  };

  // 导出方法
  const exportSchema = () => {
    return JSON.parse(JSON.stringify(modelSchema));
  };

  const importSchema = (schema: ModelSchema) => {
    loadModelSchema(schema);
  };

  // 重置方法
  const reset = () => {
    currentModelId.value = '';
    Object.assign(modelSchema, {
      modelId: '',
      modelName: '',
      groups: [],
      ungrouped: [],
      attributes: {},
      uniqueConstraints: [],
      templates: [],
    });
    selectedItem.value = null;
    isEditMode.value = false;
    isDirty.value = false;
  };

  return {
    // 状态
    currentModelId,
    modelSchema,
    selectedItem,
    isEditMode,
    isDirty,

    // 计算属性
    allAttributes,
    groupedAttributes,
    ungroupedAttributes,
    sortedGroups,

    // 方法
    initializeModel,
    loadModelSchema,

    // 分组操作
    addGroup,
    updateGroup,
    deleteGroup,
    moveGroup,

    // 属性操作
    addAttribute,
    updateAttribute,
    deleteAttribute,
    moveAttributeToGroup,
    moveAttributeInGroup,
    copyAttribute,

    // 约束操作
    addUniqueConstraint,
    updateUniqueConstraint,
    deleteUniqueConstraint,

    // 模板操作
    saveAsTemplate,
    applyTemplate,

    // 选择操作
    selectGroup,
    selectAttribute,
    clearSelection,

    // 工具方法
    markDirty,
    markClean,
    validateSchema,
    exportSchema,
    importSchema,
    reset,
  };
});
