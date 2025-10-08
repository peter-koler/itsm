<template>
  <div class="enhanced-attribute-designer">
    <div class="canvas-area">
      <div class="canvas-header">
        <h4>表单设计器</h4>
        <div class="canvas-actions">
          <a-button size="small" @click="handlePreview">
            <icon-eye />
            预览
          </a-button>
          <a-button size="small" @click="handleClear">
            <icon-delete />
            清空
          </a-button>
          <a-button size="small" @click="handleAddGroup">
            <icon-plus />
            新增分组
          </a-button>
        </div>
      </div>

      <div
        class="design-canvas"
        @drop="handleCanvasDrop"
        @dragover="handleDragOver"
        @dragenter="handleDragEnter"
      >
        <!-- 空状态 -->
        <div
          v-if="
            formSchema.groups.length === 0 && formSchema.ungrouped.length === 0
          "
          class="empty-canvas"
        >
          <icon-drag-arrow :size="48" />
          <p>拖拽控件到此处开始设计表单</p>
        </div>

        <!-- 表单内容 - 真实渲染 -->
        <div v-else class="form-content">
          <a-form :model="previewData" layout="vertical" class="wysiwyg-form">
            <!-- 分组列表 -->
            <draggable
              v-model="formSchema.groups"
              class="groups-container"
              item-key="id"
              :animation="200"
              ghost-class="ghost"
              @end="handleGroupSort"
            >
              <template #item="{ element: group }">
                <div
                  class="group-container"
                  :class="{
                    selected:
                      selectedItem?.id === group.id &&
                      selectedItem?.type === 'group',
                  }"
                >
                  <a-collapse
                    :default-active-key="group.collapsed ? [] : [group.id]"
                    @change="
                      (keys) =>
                        handleGroupToggle(group.id, keys.includes(group.id))
                    "
                  >
                    <a-collapse-item :key="group.id" :header="group.name">
                      <template #header>
                        <div
                          class="group-header"
                          @click.stop="selectGroup(group)"
                        >
                          <span class="group-name">{{ group.name }}</span>
                          <div class="group-actions" @click.stop>
                            <a-button
                              size="mini"
                              type="text"
                              @click="handleDeleteGroup(group.id)"
                            >
                              <icon-delete />
                            </a-button>
                          </div>
                        </div>
                      </template>

                      <!-- 分组内属性 - 栅格布局 -->
                      <div
                        class="group-content"
                        @drop="(e) => handleGroupDrop(e, group.id)"
                        @dragover="handleDragOver"
                      >
                        <a-row :gutter="16" class="attributes-grid">
                          <draggable
                            :model-value="getGroupAttributes(group.id)"
                            item-key="id"
                            :animation="200"
                            ghost-class="ghost"
                            tag="div"
                            class="draggable-container"
                            @update:model-value="
                              (val) => updateGroupAttributes(group.id, val)
                            "
                          >
                            <template #item="{ element: attribute }">
                              <a-col
                                :span="getLayoutSpan(attribute.layout || '1/2')"
                                class="attribute-col"
                              >
                                <div
                                  class="attribute-wrapper"
                                  :class="{
                                    'selected':
                                      selectedItem?.id === attribute.id &&
                                      selectedItem?.type === 'attribute',
                                    'has-error': hasValidationError(attribute),
                                  }"
                                  @click="selectAttribute(attribute)"
                                >
                                  <!-- 属性控制栏 -->
                                  <div class="attribute-controls">
                                    <div class="control-left">
                                      <span class="attribute-label">
                                        {{ attribute.name }}
                                        <span
                                          v-if="attribute.required"
                                          class="required-mark"
                                          >*</span
                                        >
                                      </span>
                                      <span class="attribute-type">{{
                                        getTypeLabel(attribute.type)
                                      }}</span>
                                    </div>
                                    <div class="control-right">
                                      <!-- 宽度调整器 -->
                                      <a-select
                                        :model-value="attribute.layout || '1/2'"
                                        size="mini"
                                        class="width-selector"
                                        @change="
                                          (val) =>
                                            updateAttributeLayout(
                                              attribute.id,
                                              val
                                            )
                                        "
                                        @click.stop
                                      >
                                        <a-option value="1/4">1/4</a-option>
                                        <a-option value="1/3">1/3</a-option>
                                        <a-option value="1/2">1/2</a-option>
                                        <a-option value="1/1">1/1</a-option>
                                      </a-select>
                                      <!-- 操作按钮 -->
                                      <a-button
                                        size="mini"
                                        type="text"
                                        @click.stop="copyAttribute(attribute)"
                                      >
                                        <icon-copy />
                                      </a-button>
                                      <a-button
                                        size="mini"
                                        type="text"
                                        status="danger"
                                        @click.stop="
                                          removeAttribute(attribute.id)
                                        "
                                      >
                                        <icon-delete />
                                      </a-button>
                                    </div>
                                  </div>

                                  <!-- 真实表单控件渲染 -->
                                  <div class="attribute-content">
                                    <WysiwygFormItem
                                      :attribute="attribute"
                                      :model-value="previewData[attribute.code]"
                                      :validation-errors="
                                        validationErrors[attribute.code]
                                      "
                                      @update:model-value="
                                        (val) =>
                                          updatePreviewData(attribute.code, val)
                                      "
                                    />
                                  </div>
                                </div>
                              </a-col>
                            </template>
                          </draggable>
                        </a-row>

                        <!-- 分组内拖拽提示区域 -->
                        <div
                          v-if="getGroupAttributes(group.id).length === 0"
                          class="group-drop-zone"
                        >
                          <icon-plus :size="24" />
                          <p>拖拽控件到此分组</p>
                        </div>
                      </div>
                    </a-collapse-item>
                  </a-collapse>
                </div>
              </template>
            </draggable>

            <!-- 未分组属性 -->
            <div
              v-if="formSchema.ungrouped.length > 0"
              class="ungrouped-section"
            >
              <div class="section-header">
                <h5>未分组属性</h5>
              </div>
              <a-row :gutter="16" class="attributes-grid">
                <draggable
                  v-model="ungroupedAttributes"
                  item-key="id"
                  :animation="200"
                  ghost-class="ghost"
                  tag="div"
                  class="draggable-container"
                >
                  <template #item="{ element: attribute }">
                    <a-col
                      :span="getLayoutSpan(attribute.layout || '1/2')"
                      class="attribute-col"
                    >
                      <div
                        class="attribute-wrapper"
                        :class="{
                          'selected':
                            selectedItem?.id === attribute.id &&
                            selectedItem?.type === 'attribute',
                          'has-error': hasValidationError(attribute),
                        }"
                        @click="selectAttribute(attribute)"
                      >
                        <!-- 属性控制栏 -->
                        <div class="attribute-controls">
                          <div class="control-left">
                            <span class="attribute-label">
                              {{ attribute.name }}
                              <span
                                v-if="attribute.required"
                                class="required-mark"
                                >*</span
                              >
                            </span>
                            <span class="attribute-type">{{
                              getTypeLabel(attribute.type)
                            }}</span>
                          </div>
                          <div class="control-right">
                            <!-- 宽度调整器 -->
                            <a-select
                              :model-value="attribute.layout || '1/2'"
                              size="mini"
                              class="width-selector"
                              @change="
                                (val) =>
                                  updateAttributeLayout(attribute.id, val)
                              "
                              @click.stop
                            >
                              <a-option value="1/4">1/4</a-option>
                              <a-option value="1/3">1/3</a-option>
                              <a-option value="1/2">1/2</a-option>
                              <a-option value="1/1">1/1</a-option>
                            </a-select>
                            <!-- 操作按钮 -->
                            <a-button
                              size="mini"
                              type="text"
                              @click.stop="copyAttribute(attribute)"
                            >
                              <icon-copy />
                            </a-button>
                            <a-button
                              size="mini"
                              type="text"
                              status="danger"
                              @click.stop="removeAttribute(attribute.id)"
                            >
                              <icon-delete />
                            </a-button>
                          </div>
                        </div>

                        <!-- 真实表单控件渲染 -->
                        <div class="attribute-content">
                          <WysiwygFormItem
                            :attribute="attribute"
                            :model-value="previewData[attribute.code]"
                            :validation-errors="
                              validationErrors[attribute.code]
                            "
                            @update:model-value="
                              (val) => updatePreviewData(attribute.code, val)
                            "
                          />
                        </div>
                      </div>
                    </a-col>
                  </template>
                </draggable>
              </a-row>
            </div>
          </a-form>
        </div>
      </div>
    </div>

    <!-- 右侧属性配置面板 -->
    <div v-if="selectedItem" class="config-panel">
      <!-- 分组配置 -->
      <GroupConfigPanel
        v-if="selectedItem.type === 'group'"
        :group="selectedItem"
        @update="updateGroup"
        @close="clearSelection"
      />

      <!-- 属性配置 -->
      <EnhancedAttributeConfigPanel
        v-else-if="selectedItem.type === 'attribute'"
        :attribute="selectedItem"
        @update="updateAttribute"
        @close="clearSelection"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
  import { ref, reactive, computed } from 'vue';
  import { Message } from '@arco-design/web-vue';
  import draggable from 'vuedraggable';
  import WysiwygFormItem from './WysiwygFormItem.vue';
  import GroupConfigPanel from './GroupConfigPanel.vue';
  import EnhancedAttributeConfigPanel from './EnhancedAttributeConfigPanel.vue';

  // Props & Emits
  interface Props {
    modelId?: string;
  }

  defineProps<Props>();

  const emit = defineEmits<{
    attributeSelect: [attribute: any];
    groupSelect: [group: any];
  }>();

  // 响应式数据
  const formSchema = reactive({
    groups: [] as any[],
    ungrouped: [] as any[],
  });

  const selectedItem = ref<any>(null);
  const previewData = reactive({});
  const validationErrors = reactive({});

  // 计算属性
  const ungroupedAttributes = computed({
    get: () => formSchema.ungrouped,
    set: (val) => {
      formSchema.ungrouped = val;
    },
  });

  // 方法
  const addAttribute = (component: any) => {
    const newAttribute = {
      id: `attr_${Date.now()}`,
      name: component.name,
      code: `field_${Date.now()}`,
      type: component.type,
      required: false,
      layout: '1/2',
      config: {},
    };

    formSchema.ungrouped.push(newAttribute);
    selectedItem.value = { ...newAttribute, type: 'attribute' };
  };

  const handlePreview = () => {
    // 预览逻辑
  };

  const handleClear = () => {
    formSchema.groups = [];
    formSchema.ungrouped = [];
    selectedItem.value = null;
    Message.success('画布已清空');
  };

  const handleAddGroup = () => {
    const newGroup = {
      id: `group_${Date.now()}`,
      name: '新分组',
      collapsed: false,
      attributes: [],
    };
    formSchema.groups.push(newGroup);
    selectedItem.value = { ...newGroup, type: 'group' };
  };

  const handleCanvasDrop = (event: DragEvent) => {
    event.preventDefault();
    const data = event.dataTransfer?.getData('application/json');
    if (data) {
      const component = JSON.parse(data);
      addAttribute(component);
    }
  };

  const handleDragOver = (event: DragEvent) => {
    event.preventDefault();
  };

  const handleDragEnter = (event: DragEvent) => {
    event.preventDefault();
  };

  const addAttributeToGroup = (component: any, groupId: string) => {
    const newAttribute = {
      id: `attr_${Date.now()}`,
      name: component.name,
      code: `field_${Date.now()}`,
      type: component.type,
      required: false,
      layout: '1/2',
      config: {},
    };

    const group = formSchema.groups.find((g) => g.id === groupId);
    if (group) {
      group.attributes.push(newAttribute);
      selectedItem.value = { ...newAttribute, type: 'attribute' };
    }
  };

  const findAttribute = (attributeId: string) => {
    // 在分组中查找
    const groupAttribute = formSchema.groups
      .map((group) =>
        group.attributes.find((attr: any) => attr.id === attributeId)
      )
      .find((attr) => attr !== undefined);

    if (groupAttribute) return groupAttribute;

    // 在未分组中查找
    return formSchema.ungrouped.find((attr) => attr.id === attributeId);
  };

  const handleGroupDrop = (event: DragEvent, groupId: string) => {
    event.preventDefault();
    const data = event.dataTransfer?.getData('application/json');
    if (data) {
      const component = JSON.parse(data);
      addAttributeToGroup(component, groupId);
    }
  };

  const handleGroupSort = () => {
    // 分组排序逻辑
  };

  const handleGroupToggle = (groupId: string, expanded: boolean) => {
    const group = formSchema.groups.find((g) => g.id === groupId);
    if (group) {
      group.collapsed = !expanded;
    }
  };

  const selectGroup = (group: any) => {
    selectedItem.value = { ...group, type: 'group' };
    emit('groupSelect', group);
  };

  const selectAttribute = (attribute: any) => {
    selectedItem.value = { ...attribute, type: 'attribute' };
    emit('attributeSelect', attribute);
  };

  const clearSelection = () => {
    selectedItem.value = null;
  };

  const getGroupAttributes = (groupId: string) => {
    const group = formSchema.groups.find((g) => g.id === groupId);
    return group?.attributes || [];
  };

  const updateGroupAttributes = (groupId: string, attributes: any[]) => {
    const group = formSchema.groups.find((g) => g.id === groupId);
    if (group) {
      group.attributes = attributes;
    }
  };

  const getLayoutSpan = (layout: string) => {
    const spanMap: Record<string, number> = {
      '1/4': 6,
      '1/3': 8,
      '1/2': 12,
      '1/1': 24,
    };
    return spanMap[layout] || 12;
  };

  const getTypeLabel = (type: string) => {
    const typeMap: Record<string, string> = {
      text: '单行文本',
      textarea: '多行文本',
      number: '数字',
      select: '下拉选择',
      radio: '单选',
      checkbox: '多选',
      switch: '开关',
      date: '日期',
      datetime: '日期时间',
      upload: '文件上传',
      reference: '关联引用',
    };
    return typeMap[type] || type;
  };

  const hasValidationError = (attribute: any) => {
    return !!validationErrors[attribute.code];
  };

  const updateAttributeLayout = (attributeId: string, layout: string) => {
    // 更新属性布局
    const attribute = findAttribute(attributeId);
    if (attribute) {
      attribute.layout = layout;
    }
  };

  const copyAttribute = (attribute: any) => {
    const newAttribute = {
      ...attribute,
      id: `${attribute.id}_copy_${Date.now()}`,
      code: `${attribute.code}_copy`,
      name: `${attribute.name}_副本`,
    };

    // 添加到同一分组或未分组区域
    const group = formSchema.groups.find((g) =>
      g.attributes.some((attr: any) => attr.id === attribute.id)
    );

    if (group) {
      group.attributes.push(newAttribute);
    } else {
      formSchema.ungrouped.push(newAttribute);
    }
  };

  const removeAttribute = (attributeId: string) => {
    // 从分组中移除
    formSchema.groups.forEach((group) => {
      group.attributes = group.attributes.filter(
        (attr: any) => attr.id !== attributeId
      );
    });

    // 从未分组中移除
    formSchema.ungrouped = formSchema.ungrouped.filter(
      (attr) => attr.id !== attributeId
    );

    // 清除选择
    if (selectedItem.value?.id === attributeId) {
      selectedItem.value = null;
    }
  };

  const handleDeleteGroup = (groupId: string) => {
    const groupIndex = formSchema.groups.findIndex((g) => g.id === groupId);
    if (groupIndex > -1) {
      const group = formSchema.groups[groupIndex];
      // 将分组内的属性移到未分组区域
      formSchema.ungrouped.push(...group.attributes);
      formSchema.groups.splice(groupIndex, 1);

      // 清除选择
      if (selectedItem.value?.id === groupId) {
        selectedItem.value = null;
      }
    }
  };

  const updatePreviewData = (code: string, value: any) => {
    previewData[code] = value;
  };

  const updateAttribute = (updates: any) => {
    if (selectedItem.value?.type === 'attribute') {
      const attribute = findAttribute(selectedItem.value.id);
      if (attribute) {
        Object.assign(attribute, updates);
        Object.assign(selectedItem.value, updates);
      }
    }
  };

  const updateGroup = (updates: any) => {
    if (selectedItem.value?.type === 'group') {
      const group = formSchema.groups.find(
        (g) => g.id === selectedItem.value.id
      );
      if (group) {
        Object.assign(group, updates);
        Object.assign(selectedItem.value, updates);
      }
    }
  };

  // 暴露方法给父组件
  defineExpose({
    applyTemplate: (template: any) => {
      formSchema.groups = template.groups || [];
      formSchema.ungrouped = template.ungrouped || [];
    },
    getSchema: () => formSchema,
    clearAll: () => handleClear(),
  });
</script>

<style scoped>
  .enhanced-attribute-designer {
    display: flex;
    height: 100%;
    background: #f7f8fa;
  }

  /* 左侧控件库 */
  .widget-library {
    width: 240px;
    background: white;
    border-right: 1px solid #e5e6eb;
    overflow-y: auto;
  }

  .library-header {
    padding: 16px;
    border-bottom: 1px solid #e5e6eb;
  }

  .library-header h4 {
    margin: 0;
    font-size: 14px;
    font-weight: 600;
  }

  .widget-category {
    padding: 16px;
  }

  .widget-category h5 {
    margin: 0 0 12px 0;
    font-size: 12px;
    color: #86909c;
    font-weight: 500;
  }

  .widget-list {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .widget-item {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 8px 12px;
    border: 1px solid #e5e6eb;
    border-radius: 6px;
    cursor: grab;
    transition: all 0.2s;
  }

  .widget-item:hover {
    border-color: #1890ff;
    background: #f0f8ff;
  }

  .widget-item:active {
    cursor: grabbing;
  }

  .widget-item span {
    font-size: 12px;
    color: #1d2129;
  }

  /* 中间画布区域 */
  .canvas-area {
    flex: 1;
    display: flex;
    flex-direction: column;
    background: white;
    margin: 0 1px;
  }

  .canvas-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 16px;
    border-bottom: 1px solid #e5e6eb;
  }

  .canvas-header h4 {
    margin: 0;
    font-size: 14px;
    font-weight: 600;
  }

  .canvas-actions {
    display: flex;
    gap: 8px;
  }

  .design-canvas {
    flex: 1;
    padding: 16px;
    overflow-y: auto;
    min-height: 0;
  }

  .empty-canvas {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    height: 300px;
    border: 2px dashed #e5e6eb;
    border-radius: 8px;
    color: #86909c;
  }

  .empty-canvas p {
    margin: 12px 0 0 0;
    font-size: 14px;
  }

  /* 分组容器 */
  .groups-container {
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  .group-container {
    border: 1px solid #e5e6eb;
    border-radius: 8px;
    overflow: hidden;
    transition: all 0.2s;
  }

  .group-container.selected {
    border-color: #1890ff;
    box-shadow: 0 0 0 2px rgba(24, 144, 255, 0.1);
  }

  .group-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    width: 100%;
    cursor: pointer;
  }

  .group-name {
    font-weight: 500;
  }

  .group-actions {
    display: flex;
    gap: 4px;
  }

  .group-content {
    padding: 16px;
    min-height: 60px;
    border-top: 1px solid #f2f3f5;
  }

  .group-drop-hint {
    display: flex;
    align-items: center;
    justify-content: center;
    height: 60px;
    border: 2px dashed #e5e6eb;
    border-radius: 6px;
    color: #86909c;
    font-size: 12px;
  }

  /* 属性网格 */
  .attributes-grid {
    display: grid;
    grid-template-columns: repeat(24, 1fr);
    gap: 16px;
  }

  .attribute-wrapper {
    position: relative;
    transition: all 0.2s;
  }

  .attribute-wrapper.layout-1-4 {
    grid-column: span 6;
  }

  .attribute-wrapper.layout-1-3 {
    grid-column: span 8;
  }

  .attribute-wrapper.layout-1-2 {
    grid-column: span 12;
  }

  .attribute-wrapper.layout-1-1 {
    grid-column: span 24;
  }

  .attribute-wrapper.selected {
    transform: translateY(-2px);
  }

  .attribute-container {
    position: relative;
    border: 1px solid #e5e6eb;
    border-radius: 6px;
    padding: 12px;
    background: white;
    transition: all 0.2s;
  }

  .attribute-wrapper.selected .attribute-container {
    border-color: #1890ff;
    box-shadow: 0 2px 8px rgba(24, 144, 255, 0.15);
  }

  .attribute-actions {
    position: absolute;
    top: 4px;
    right: 4px;
    display: flex;
    gap: 4px;
    opacity: 0;
    transition: opacity 0.2s;
  }

  .attribute-container:hover .attribute-actions {
    opacity: 1;
  }

  /* 未分组区域 */
  .ungrouped-container {
    margin-top: 24px;
    border: 1px solid #e5e6eb;
    border-radius: 8px;
    overflow: hidden;
  }

  .ungrouped-header {
    padding: 12px 16px;
    background: #f7f8fa;
    border-bottom: 1px solid #e5e6eb;
  }

  .ungrouped-header h5 {
    margin: 0;
    font-size: 14px;
    font-weight: 500;
    color: #1d2129;
  }

  .ungrouped-content {
    padding: 16px;
    min-height: 80px;
  }

  /* 右侧配置面板 */
  .config-panel {
    width: 320px;
    background: white;
    border-left: 1px solid #e5e6eb;
    overflow-y: auto;
  }

  /* 拖拽样式 */
  .ghost {
    opacity: 0.5;
  }

  .chosen {
    transform: rotate(5deg);
  }

  .drag {
    opacity: 0.5;
  }
</style>
