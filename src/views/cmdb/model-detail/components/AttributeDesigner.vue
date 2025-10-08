<template>
  <div class="attribute-designer">
    <!-- 控件库 -->
    <div class="widget-library">
      <div class="library-header">
        <h4>{{ $t('cmdb.modelDetail.widgetLibrary') }}</h4>
      </div>
      <div class="library-content">
        <div
          v-for="widget in widgetTypes"
          :key="widget.type"
          class="widget-item"
          draggable="true"
          @dragstart="handleDragStart($event, widget)"
        >
          <div class="widget-icon">
            <component :is="widget.icon" />
          </div>
          <div class="widget-info">
            <div class="widget-name">{{ widget.name }}</div>
            <div class="widget-desc">{{ widget.description }}</div>
          </div>
        </div>
      </div>
    </div>

    <!-- 设计区域 -->
    <div class="design-area">
      <div class="design-header">
        <h4>{{ $t('cmdb.modelDetail.formDesign') }}</h4>
        <div class="design-actions">
          <a-button size="small" @click="handlePreview">
            <icon-eye />
            {{ $t('cmdb.modelDetail.preview') }}
          </a-button>
          <a-button size="small" @click="handleClear">
            <icon-delete />
            {{ $t('cmdb.modelDetail.clear') }}
          </a-button>
        </div>
      </div>

      <div
        class="design-canvas"
        @drop="handleDrop"
        @dragover="handleDragOver"
        @dragenter="handleDragEnter"
      >
        <div v-if="attributes.length === 0" class="empty-canvas">
          <icon-drag-arrow />
          <p>{{ $t('cmdb.modelDetail.dragWidgetHere') }}</p>
        </div>

        <draggable
          v-else
          v-model="attributes"
          class="attribute-list"
          item-key="id"
          :animation="200"
          ghost-class="ghost"
          chosen-class="chosen"
          drag-class="drag"
          @end="handleSortEnd"
        >
          <template #item="{ element: attribute, index }">
            <div
              class="attribute-item"
              :class="{ active: selectedAttribute?.id === attribute.id }"
              @click="selectAttribute(attribute)"
            >
              <div class="attribute-header">
                <div class="attribute-info">
                  <span class="attribute-name">{{ attribute.name }}</span>
                  <span class="attribute-type">{{
                    getTypeLabel(attribute.type)
                  }}</span>
                  <span v-if="attribute.required" class="required-mark">*</span>
                </div>
                <div class="attribute-actions">
                  <a-button size="mini" @click.stop="copyAttribute(attribute)">
                    <icon-copy />
                  </a-button>
                  <a-button
                    size="mini"
                    status="danger"
                    @click.stop="removeAttribute(index)"
                  >
                    <icon-delete />
                  </a-button>
                </div>
              </div>

              <div class="attribute-preview">
                <AttributePreview :attribute="attribute" :readonly="true" />
              </div>
            </div>
          </template>
        </draggable>
      </div>
    </div>

    <!-- 属性配置面板 -->
    <div v-if="selectedAttribute" class="config-panel">
      <AttributeConfigPanel
        :attribute="selectedAttribute"
        @update="handleAttributeUpdate"
        @close="selectedAttribute = null"
      />
    </div>
  </div>

  <!-- 预览模态框 -->
  <a-modal
    v-model:visible="previewVisible"
    :title="$t('cmdb.modelDetail.formPreview')"
    width="800px"
    :footer="false"
  >
    <div class="form-preview">
      <a-form layout="vertical">
        <div
          v-for="attribute in attributes"
          :key="attribute.id"
          class="preview-item"
          :class="`layout-${attribute.layout || '1/1'}`"
        >
          <a-form-item :label="attribute.name" :required="attribute.required">
            <AttributePreview :attribute="attribute" :readonly="false" />
          </a-form-item>
        </div>
      </a-form>
    </div>
  </a-modal>
</template>

<script setup lang="ts">
  import { ref, computed } from 'vue';
  import { useI18n } from 'vue-i18n';
  import { Message, Modal } from '@arco-design/web-vue';
  import draggable from 'vuedraggable';
  import AttributePreview from './AttributePreview.vue';
  import AttributeConfigPanel from './AttributeConfigPanel.vue';

  interface Attribute {
    id: number;
    name: string;
    type: string;
    config?: Record<string, any>;
    layout?: string;
    required?: boolean;
    order?: number;
  }

  interface Props {
    modelValue: Attribute[];
  }

  interface Emits {
    (e: 'update:modelValue', attributes: Attribute[]): void;
  }

  const props = defineProps<Props>();
  const emit = defineEmits<Emits>();
  const { t } = useI18n();

  // 响应式数据
  const attributes = computed({
    get: () => props.modelValue,
    set: (value) => emit('update:modelValue', value),
  });

  const selectedAttribute = ref<Attribute | null>(null);
  const previewVisible = ref(false);
  const draggedWidget = ref<any>(null);

  // 控件类型定义
  const widgetTypes = [
    {
      type: 'text',
      name: '单行文本',
      description: '输入单行文本内容',
      icon: 'icon-edit',
    },
    {
      type: 'textarea',
      name: '多行文本',
      description: '输入多行文本内容',
      icon: 'icon-file-text',
    },
    {
      type: 'select',
      name: '下拉选择',
      description: '从预设选项中选择',
      icon: 'icon-down',
    },
    {
      type: 'radio',
      name: '单选',
      description: '从多个选项中选择一个',
      icon: 'icon-record',
    },
    {
      type: 'checkbox',
      name: '多选',
      description: '从多个选项中选择多个',
      icon: 'icon-check-square',
    },
    {
      type: 'switch',
      name: '开关',
      description: '开关切换控件',
      icon: 'icon-toggle-right',
    },
    {
      type: 'number',
      name: '数字',
      description: '输入数字',
      icon: 'icon-number',
    },
    {
      type: 'number_range',
      name: '数字范围',
      description: '输入数字范围',
      icon: 'icon-swap',
    },
    {
      type: 'date',
      name: '日期',
      description: '选择日期',
      icon: 'icon-calendar',
    },
    {
      type: 'user',
      name: '人员',
      description: '选择人员',
      icon: 'icon-user',
    },
    {
      type: 'reference',
      name: '引用',
      description: '引用其他配置项',
      icon: 'icon-link',
    },
    {
      type: 'image',
      name: '图片',
      description: '上传图片文件',
      icon: 'icon-image',
    },
    {
      type: 'file',
      name: '附件',
      description: '上传文件附件',
      icon: 'icon-attachment',
    },
    {
      type: 'group',
      name: '属性分组',
      description: '属性分组容器',
      icon: 'icon-folder',
    },
    {
      type: 'table',
      name: '表格',
      description: '表格数据录入',
      icon: 'icon-table',
    },
  ];

  // 获取类型标签
  const getTypeLabel = (type: string) => {
    const widget = widgetTypes.find((w) => w.type === type);
    return widget?.name || type;
  };

  // 生成唯一ID
  const generateId = () => {
    return Date.now() + Math.random();
  };

  // 获取默认配置
  const getDefaultConfig = (type: string) => {
    const defaultConfigs: Record<string, any> = {
      text: { placeholder: '请输入' },
      textarea: { placeholder: '请输入', rows: 3 },
      select: {
        placeholder: '请选择',
        options: [{ label: '选项1', value: 'option1' }],
      },
      radio: {
        options: [{ label: '选项1', value: 'option1' }],
      },
      checkbox: {
        options: [{ label: '选项1', value: 'option1' }],
      },
      switch: { checkedText: '是', uncheckedText: '否' },
      number: { placeholder: '请输入数字', min: 0, max: 100, precision: 0 },
      date: { format: 'YYYY-MM-DD', placeholder: '请选择日期' },
      user: { placeholder: '请选择人员', multiple: false },
      reference: { placeholder: '请选择引用对象' },
      image: { limit: 1, maxSize: 10 },
      file: { limit: 5, maxSize: 50 },
    };

    return defaultConfigs[type] || {};
  };

  // 拖拽开始
  const handleDragStart = (event: DragEvent, widget: any) => {
    draggedWidget.value = widget;
    if (event.dataTransfer) {
      event.dataTransfer.effectAllowed = 'copy';
      event.dataTransfer.setData('text/plain', JSON.stringify(widget));
    }
  };

  // 拖拽进入
  const handleDragEnter = (event: DragEvent) => {
    event.preventDefault();
  };

  // 拖拽悬停
  const handleDragOver = (event: DragEvent) => {
    event.preventDefault();
    if (event.dataTransfer) {
      event.dataTransfer.dropEffect = 'copy';
    }
  };

  // 拖拽放置
  const handleDrop = (event: DragEvent) => {
    event.preventDefault();

    if (!draggedWidget.value) return;

    const newAttribute: Attribute = {
      id: generateId(),
      name: `${draggedWidget.value.name}${attributes.value.length + 1}`,
      type: draggedWidget.value.type,
      config: getDefaultConfig(draggedWidget.value.type),
      layout: '1/1',
      required: false,
      order: attributes.value.length,
    };

    attributes.value = [...attributes.value, newAttribute];
    selectedAttribute.value = newAttribute;
    draggedWidget.value = null;
  };

  // 选择属性
  const selectAttribute = (attribute: Attribute) => {
    selectedAttribute.value = attribute;
  };

  // 更新属性
  const handleAttributeUpdate = (updatedAttribute: Attribute) => {
    const index = attributes.value.findIndex(
      (attr) => attr.id === updatedAttribute.id
    );
    if (index !== -1) {
      attributes.value = [
        ...attributes.value.slice(0, index),
        updatedAttribute,
        ...attributes.value.slice(index + 1),
      ];
    }
    Message.success(t('cmdb.modelDetail.attributeUpdated'));
  };

  // 复制属性
  const copyAttribute = (attribute: Attribute) => {
    const newAttribute: Attribute = {
      ...attribute,
      id: generateId(),
      name: `${attribute.name}_copy`,
      order: attributes.value.length,
    };

    attributes.value = [...attributes.value, newAttribute];
    Message.success(t('cmdb.modelDetail.attributeCopied'));
  };

  // 删除属性
  const removeAttribute = (index: number) => {
    Modal.confirm({
      title: t('cmdb.modelDetail.confirmDelete'),
      content: t('cmdb.modelDetail.confirmDeleteAttribute'),
      onOk: () => {
        const removedAttribute = attributes.value[index];
        attributes.value = attributes.value.filter((_, i) => i !== index);

        if (selectedAttribute.value?.id === removedAttribute.id) {
          selectedAttribute.value = null;
        }

        Message.success(t('cmdb.modelDetail.attributeDeleted'));
      },
    });
  };

  // 排序结束
  const handleSortEnd = () => {
    // 更新order字段
    attributes.value = attributes.value.map((attr, index) => ({
      ...attr,
      order: index,
    }));
  };

  // 预览表单
  const handlePreview = () => {
    if (attributes.value.length === 0) {
      Message.warning(t('cmdb.modelDetail.noAttributesToPreview'));
      return;
    }
    previewVisible.value = true;
  };

  // 清空设计区
  const handleClear = () => {
    if (attributes.value.length === 0) {
      Message.warning(t('cmdb.modelDetail.designAreaEmpty'));
      return;
    }

    Modal.confirm({
      title: t('cmdb.modelDetail.confirmClear'),
      content: t('cmdb.modelDetail.confirmClearDesign'),
      onOk: () => {
        attributes.value = [];
        selectedAttribute.value = null;
        Message.success(t('cmdb.modelDetail.designCleared'));
      },
    });
  };
</script>

<style scoped>
  .attribute-designer {
    display: flex;
    height: 600px;
    border: 1px solid var(--color-border-2);
    border-radius: 6px;
    overflow: hidden;
  }

  /* 控件库样式 */
  .widget-library {
    width: 240px;
    border-right: 1px solid var(--color-border-2);
    background: var(--color-bg-1);
  }

  .library-header {
    padding: 16px;
    border-bottom: 1px solid var(--color-border-2);
    background: var(--color-bg-2);
  }

  .library-header h4 {
    margin: 0;
    font-size: 14px;
    font-weight: 500;
  }

  .library-content {
    padding: 8px;
    height: calc(100% - 57px);
    overflow-y: auto;
  }

  .widget-item {
    display: flex;
    align-items: center;
    padding: 8px;
    margin-bottom: 4px;
    border-radius: 4px;
    cursor: grab;
    transition: all 0.2s;
  }

  .widget-item:hover {
    background: var(--color-fill-2);
  }

  .widget-item:active {
    cursor: grabbing;
  }

  .widget-icon {
    width: 24px;
    height: 24px;
    display: flex;
    align-items: center;
    justify-content: center;
    margin-right: 8px;
    color: var(--color-text-3);
  }

  .widget-info {
    flex: 1;
    min-width: 0;
  }

  .widget-name {
    font-size: 12px;
    font-weight: 500;
    color: var(--color-text-1);
    line-height: 1.2;
  }

  .widget-desc {
    font-size: 11px;
    color: var(--color-text-3);
    line-height: 1.2;
    margin-top: 2px;
  }

  /* 设计区域样式 */
  .design-area {
    flex: 1;
    display: flex;
    flex-direction: column;
  }

  .design-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 16px;
    border-bottom: 1px solid var(--color-border-2);
    background: var(--color-bg-2);
  }

  .design-header h4 {
    margin: 0;
    font-size: 14px;
    font-weight: 500;
  }

  .design-actions {
    display: flex;
    gap: 8px;
  }

  .design-canvas {
    flex: 1;
    padding: 16px;
    overflow-y: auto;
    background: var(--color-bg-1);
  }

  .empty-canvas {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    height: 100%;
    color: var(--color-text-3);
    font-size: 14px;
  }

  .empty-canvas .arco-icon {
    font-size: 48px;
    margin-bottom: 16px;
  }

  .attribute-list {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .attribute-item {
    border: 1px solid var(--color-border-2);
    border-radius: 6px;
    background: var(--color-bg-2);
    cursor: pointer;
    transition: all 0.2s;
  }

  .attribute-item:hover {
    border-color: var(--color-border-3);
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  }

  .attribute-item.active {
    border-color: var(--color-primary-6);
    box-shadow: 0 0 0 2px var(--color-primary-1);
  }

  .attribute-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 12px;
    border-bottom: 1px solid var(--color-border-2);
  }

  .attribute-info {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .attribute-name {
    font-weight: 500;
    color: var(--color-text-1);
  }

  .attribute-type {
    font-size: 12px;
    color: var(--color-text-3);
    background: var(--color-fill-2);
    padding: 2px 6px;
    border-radius: 3px;
  }

  .required-mark {
    color: var(--color-danger-6);
    font-weight: bold;
  }

  .attribute-actions {
    display: flex;
    gap: 4px;
  }

  .attribute-preview {
    padding: 12px;
  }

  /* 配置面板样式 */
  .config-panel {
    width: 320px;
    border-left: 1px solid var(--color-border-2);
    background: var(--color-bg-1);
  }

  /* 拖拽样式 */
  .ghost {
    opacity: 0.5;
  }

  .chosen {
    border-color: var(--color-primary-6);
  }

  .drag {
    transform: rotate(5deg);
  }

  /* 预览样式 */
  .form-preview {
    max-height: 500px;
    overflow-y: auto;
  }

  .preview-item {
    margin-bottom: 16px;
  }

  .preview-item.layout-1\/4 {
    width: 25%;
    display: inline-block;
    vertical-align: top;
    padding-right: 8px;
  }

  .preview-item.layout-1\/2 {
    width: 50%;
    display: inline-block;
    vertical-align: top;
    padding-right: 8px;
  }

  .preview-item.layout-1\/1 {
    width: 100%;
  }
</style>
