<template>
  <div class="model-designer">
    <!-- 顶部操作栏 -->
    <div class="designer-header">
      <div class="header-left">
        <a-breadcrumb>
          <a-breadcrumb-item>
            <router-link to="/cmdb">配置管理</router-link>
          </a-breadcrumb-item>
          <a-breadcrumb-item>
            <router-link to="/cmdb/models">模型管理</router-link>
          </a-breadcrumb-item>
          <a-breadcrumb-item>{{
            modelInfo.name || '模型设计'
          }}</a-breadcrumb-item>
        </a-breadcrumb>

        <div class="model-title">
          <div class="model-icon">
            <component :is="modelInfo.icon || 'icon-desktop'" :size="24" />
          </div>
          <div class="title-info">
            <h1>{{ modelInfo.name || '新建模型' }}</h1>
            <p>{{ modelInfo.description || '请设计模型属性结构' }}</p>
          </div>
        </div>
      </div>

      <div class="header-actions">
        <a-button-group>
          <a-button @click="handleEditBasicInfo">
            <icon-edit />
            编辑基本信息
          </a-button>
          <a-button @click="handleCopyModel">
            <icon-copy />
            复制
          </a-button>
          <a-button @click="handleExportModel">
            <icon-download />
            导出
          </a-button>
          <a-button @click="handlePreviewModel">
            <icon-eye />
            预览模型
          </a-button>
          <a-button @click="handleViewRelations">
            <icon-relation />
            查看关系
          </a-button>
          <a-button type="primary" :loading="saving" @click="handleSaveModel">
            <icon-save />
            保存模型
          </a-button>
        </a-button-group>
      </div>
    </div>

    <!-- 主要内容区域 -->
    <div class="designer-content">
      <!-- 左侧控件库 -->
      <div class="widget-panel">
        <div class="panel-header">
          <h3>控件库</h3>
          <a-input-search
            v-model="searchKeyword"
            placeholder="搜索控件"
            size="small"
          />
        </div>

        <div class="widget-categories">
          <!-- 基本控件 -->
          <div class="widget-category">
            <div class="category-title">
              <icon-apps />
              基本控件
            </div>
            <div class="widget-list">
              <div
                v-for="widget in basicWidgets"
                :key="widget.type"
                class="widget-item"
                :class="{ hidden: !isWidgetVisible(widget) }"
                draggable="true"
                @dragstart="handleWidgetDragStart($event, widget)"
              >
                <div class="widget-icon">
                  <component :is="widget.icon" :size="16" />
                </div>
                <span class="widget-name">{{ widget.name }}</span>
              </div>
            </div>
          </div>

          <!-- 布局控件 -->
          <div class="widget-category">
            <div class="category-title">
              <icon-layout />
              布局控件
            </div>
            <div class="widget-list">
              <div
                v-for="widget in layoutWidgets"
                :key="widget.type"
                class="widget-item"
                :class="{ hidden: !isWidgetVisible(widget) }"
                draggable="true"
                @dragstart="handleWidgetDragStart($event, widget)"
              >
                <div class="widget-icon">
                  <component :is="widget.icon" :size="16" />
                </div>
                <span class="widget-name">{{ widget.name }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 中间画布区域 -->
      <div class="canvas-panel">
        <div class="canvas-header">
          <div class="canvas-title">
            <h3>表单设计器</h3>
            <div class="canvas-stats">
              <span>{{ formSchema.groups.length }} 个分组</span>
              <span>{{ getTotalAttributes() }} 个属性</span>
            </div>
          </div>

          <div class="canvas-actions">
            <a-button-group size="small">
              <a-button @click="handleUseTemplate">
                <icon-file />
                使用模板
              </a-button>
              <a-button @click="handlePreviewForm">
                <icon-eye />
                预览
              </a-button>
              <a-button @click="handleClearCanvas">
                <icon-delete />
                清空画布
              </a-button>
            </a-button-group>
          </div>
        </div>

        <div
          class="design-canvas"
          @drop="handleCanvasDrop"
          @dragover="handleDragOver"
          @dragenter="handleDragEnter"
        >
          <div v-if="loading" class="loading">
            <a-spin class="spinner" />
            <p>加载模型数据中...</p>
          </div>
          <!-- 空状态 -->
          <div v-else-if="isEmpty" class="empty-canvas">
            <div class="empty-content">
              <icon-drag-arrow :size="64" />
              <h4>开始设计您的模型</h4>
              <p>从左侧拖拽控件到此处，或者使用模板快速开始</p>
              <a-button type="primary" @click="handleUseTemplate">
                <icon-file />
                选择模板
              </a-button>
            </div>
          </div>

          <!-- 表单内容 -->
          <div v-else class="form-content">
            <!-- 分组列表 -->
            <draggable
              v-model="formSchema.groups"
              class="groups-container"
              item-key="id"
              :animation="200"
              ghost-class="ghost-item"
              @end="handleGroupSort"
            >
              <template #item="{ element: group }">
                <div
                  class="form-group"
                  :class="{
                    selected:
                      selectedItem?.id === group.id &&
                      selectedItem?.type === 'group',
                    collapsed: group.collapsed,
                  }"
                >
                  <div class="group-header" @click="selectGroup(group)">
                    <div class="group-title">
                      <a-button
                        size="mini"
                        type="text"
                        @click.stop="toggleGroup(group)"
                      >
                        <icon-down v-if="!group.collapsed" />
                        <icon-right v-else />
                      </a-button>
                      <span class="group-name">{{ group.name }}</span>
                      <span class="group-count"
                        >({{ group.attributes.length }})</span
                      >
                    </div>

                    <div class="group-actions" @click.stop>
                      <a-button
                        size="mini"
                        type="text"
                        @click="duplicateGroup(group)"
                      >
                        <icon-copy />
                      </a-button>
                      <a-button
                        size="mini"
                        type="text"
                        status="danger"
                        @click="deleteGroup(group.id)"
                      >
                        <icon-delete />
                      </a-button>
                    </div>
                  </div>

                  <div
                    v-show="!group.collapsed"
                    class="group-content"
                    @drop="(e) => handleGroupDrop(e, group.id)"
                    @dragover="handleDragOver"
                  >
                    <!-- 属性网格 -->
                    <div class="attributes-grid">
                      <draggable
                        :model-value="group.attributes"
                        item-key="id"
                        :animation="200"
                        ghost-class="ghost-item"
                        tag="div"
                        class="grid-container"
                        @update:model-value="
                          (val) => updateGroupAttributes(group.id, val)
                        "
                      >
                        <template #item="{ element: attribute }">
                          <div
                            class="attribute-item"
                            :class="{
                              selected:
                                selectedItem?.id === attribute.id &&
                                selectedItem?.type === 'attribute',
                              [`layout-${attribute.layout || '1-2'}`]: true,
                            }"
                            @click="selectAttribute(attribute)"
                          >
                            <div class="attribute-header">
                              <div class="attribute-info">
                                <span class="attribute-name">
                                  {{ attribute.name }}
                                  <span
                                    v-if="attribute.required"
                                    class="required"
                                    >*</span
                                  >
                                </span>
                                <span class="attribute-type">{{
                                  getTypeLabel(attribute.type)
                                }}</span>
                              </div>

                              <div class="attribute-controls">
                                <a-select
                                  :model-value="attribute.layout || '1-2'"
                                  size="mini"
                                  class="layout-selector"
                                  @change="
                                    (val) =>
                                      updateAttributeLayout(attribute.id, val)
                                  "
                                  @click.stop
                                >
                                  <a-option value="1-4">1/4</a-option>
                                  <a-option value="1-3">1/3</a-option>
                                  <a-option value="1-2">1/2</a-option>
                                  <a-option value="1-1">1/1</a-option>
                                </a-select>

                                <a-button
                                  size="mini"
                                  type="text"
                                  @click.stop="duplicateAttribute(attribute)"
                                >
                                  <icon-copy />
                                </a-button>

                                <a-button
                                  size="mini"
                                  type="text"
                                  status="danger"
                                  @click.stop="deleteAttribute(attribute.id)"
                                >
                                  <icon-delete />
                                </a-button>
                              </div>
                            </div>

                            <!-- 属性预览 -->
                            <div class="attribute-preview">
                              <AttributePreview
                                :attribute="attribute"
                                :model-value="previewData[attribute.code]"
                                @update:model-value="
                                  (val) =>
                                    updatePreviewData(attribute.code, val)
                                "
                              />
                            </div>
                          </div>
                        </template>
                      </draggable>
                    </div>

                    <!-- 分组拖拽提示 -->
                    <div
                      v-if="group.attributes.length === 0"
                      class="group-drop-zone"
                    >
                      <icon-plus :size="24" />
                      <p>拖拽控件到此分组</p>
                    </div>
                  </div>
                </div>
              </template>
            </draggable>

            <!-- 未分组属性 -->
            <div
              v-if="formSchema.ungrouped.length > 0"
              class="ungrouped-section"
            >
              <div class="section-header">
                <h4>未分组属性</h4>
                <a-button size="small" @click="createGroupFromUngrouped">
                  <icon-folder-add />
                  创建分组
                </a-button>
              </div>

              <div class="attributes-grid">
                <draggable
                  v-model="formSchema.ungrouped"
                  item-key="id"
                  :animation="200"
                  ghost-class="ghost-item"
                  tag="div"
                  class="grid-container"
                >
                  <template #item="{ element: attribute }">
                    <div
                      class="attribute-item"
                      :class="{
                        selected:
                          selectedItem?.id === attribute.id &&
                          selectedItem?.type === 'attribute',
                        [`layout-${attribute.layout || '1-2'}`]: true,
                      }"
                      @click="selectAttribute(attribute)"
                    >
                      <div class="attribute-header">
                        <div class="attribute-info">
                          <span class="attribute-name">
                            {{ attribute.name }}
                            <span v-if="attribute.required" class="required"
                              >*</span
                            >
                          </span>
                          <span class="attribute-type">{{
                            getTypeLabel(attribute.type)
                          }}</span>
                        </div>

                        <div class="attribute-controls">
                          <a-select
                            :model-value="attribute.layout || '1-2'"
                            size="mini"
                            class="layout-selector"
                            @change="
                              (val) => updateAttributeLayout(attribute.id, val)
                            "
                            @click.stop
                          >
                            <a-option value="1-4">1/4</a-option>
                            <a-option value="1-3">1/3</a-option>
                            <a-option value="1-2">1/2</a-option>
                            <a-option value="1-1">1/1</a-option>
                          </a-select>

                          <a-button
                            size="mini"
                            type="text"
                            @click.stop="duplicateAttribute(attribute)"
                          >
                            <icon-copy />
                          </a-button>

                          <a-button
                            size="mini"
                            type="text"
                            status="danger"
                            @click.stop="deleteAttribute(attribute.id)"
                          >
                            <icon-delete />
                          </a-button>
                        </div>
                      </div>

                      <!-- 属性预览 -->
                      <div class="attribute-preview">
                        <AttributePreview
                          :attribute="attribute"
                          :model-value="previewData[attribute.code]"
                          @update:model-value="
                            (val) => updatePreviewData(attribute.code, val)
                          "
                        />
                      </div>
                    </div>
                  </template>
                </draggable>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 右侧配置面板 -->
      <div class="config-panel">
        <div class="panel-header">
          <h3>属性配置</h3>
          <a-button
            v-if="selectedItem"
            size="small"
            type="text"
            @click="clearSelection"
          >
            <icon-close />
          </a-button>
        </div>

        <div class="panel-content">
          <!-- 分组配置 -->
          <GroupConfigPanel
            v-if="selectedItem?.type === 'group'"
            :group="selectedItem"
            @update="handleGroupUpdate"
          />

          <!-- 属性配置 -->
          <AttributeConfigPanel
            v-else-if="selectedItem?.type === 'attribute'"
            :attribute="selectedItem"
            :available-fields="getAllAttributes()"
            @update="handleAttributeUpdate"
          />

          <!-- 空状态 -->
          <div v-else class="empty-config">
            <a-empty description="请选择一个属性或分组进行配置">
              <template #image>
                <icon-settings :size="64" />
              </template>
            </a-empty>
          </div>
        </div>
      </div>
    </div>

    <!-- 模型基本信息编辑对话框 -->
    <ModelBasicInfoDialog
      v-model:visible="showBasicInfoDialog"
      :model-info="modelInfo"
      @save="handleSaveBasicInfo"
    />

    <!-- 模板选择对话框 -->
    <TemplateSelectDialog
      v-model:visible="showTemplateDialog"
      @select="handleTemplateSelect"
    />

    <!-- 预览对话框 -->
    <ModelPreviewDialog
      v-model:visible="showPreviewDialog"
      :schema="formSchema"
      :model-info="modelInfo"
    />

    <!-- 关系查看对话框 -->
    <ModelRelationsDialog
      v-model:visible="showRelationsDialog"
      :model-id="modelId"
    />
  </div>
</template>

<script setup lang="ts">
  import { ref, reactive, computed, onMounted } from 'vue';
  import { useRoute, useRouter } from 'vue-router';
  import { Message, Modal } from '@arco-design/web-vue';
  import draggable from 'vuedraggable';

  // 组件导入
  import {
    getModelDetail,
    saveModelSchema,
    updateModelBasicInfo,
    exportModelSchema,
    copyModel,
  } from '@/api/cmdb/enhanced-model';
  import AttributePreview from './components/AttributePreview.vue';
  import GroupConfigPanel from './components/GroupConfigPanel.vue';
  import AttributeConfigPanel from './components/AttributeConfigPanel.vue';
  import ModelBasicInfoDialog from './components/ModelBasicInfoDialog.vue';
  import TemplateSelectDialog from './components/TemplateSelectDialog.vue';
  import ModelPreviewDialog from './components/ModelPreviewDialog.vue';
  import ModelRelationsDialog from './components/ModelRelationsDialog.vue';

  // API 导入

  const route = useRoute();
  const router = useRouter();

  // 响应式数据
  const modelId = ref(route.params.id as string);
  const saving = ref(false);
  const searchKeyword = ref('');
  const loading = ref(true);

  const modelInfo = reactive({
    id: '',
    name: '',
    description: '',
    icon: 'icon-desktop',
    category: '',
    status: 'active',
  });

  const formSchema = reactive({
    groups: [] as any[],
    ungrouped: [] as any[],
  });

  const selectedItem = ref<any>(null);
  const previewData = reactive<Record<string, any>>({});

  // 对话框状态
  const showBasicInfoDialog = ref(false);
  const showTemplateDialog = ref(false);
  const showPreviewDialog = ref(false);
  const showRelationsDialog = ref(false);

  // 控件定义
  const basicWidgets = [
    { type: 'text', name: '单行文本', icon: 'icon-edit' },
    { type: 'textarea', name: '多行文本', icon: 'icon-file-text' },
    { type: 'select', name: '下拉选择', icon: 'icon-down' },
    { type: 'radio', name: '单选', icon: 'icon-record' },
    { type: 'checkbox', name: '多选', icon: 'icon-check-square' },
    { type: 'switch', name: '开关', icon: 'icon-toggle-on' },
    { type: 'number', name: '数字', icon: 'icon-calculator' },
    { type: 'number-range', name: '数字范围', icon: 'icon-swap' },
    { type: 'date', name: '日期', icon: 'icon-calendar' },
    { type: 'user', name: '人员', icon: 'icon-user' },
    { type: 'reference', name: '引用', icon: 'icon-link' },
    { type: 'image', name: '图片', icon: 'icon-image' },
    { type: 'file', name: '附件', icon: 'icon-attachment' },
  ];

  const layoutWidgets = [
    { type: 'group', name: '属性分组', icon: 'icon-folder' },
    { type: 'table', name: '表格', icon: 'icon-table' },
  ];

  // 计算属性
  const isEmpty = computed(() => {
    return formSchema.groups.length === 0 && formSchema.ungrouped.length === 0;
  });

  // 方法
  const isWidgetVisible = (widget: any) => {
    if (!searchKeyword.value) return true;
    return widget.name
      .toLowerCase()
      .includes(searchKeyword.value.toLowerCase());
  };

  const getTotalAttributes = () => {
    const groupedCount = formSchema.groups.reduce((total, group) => {
      return total + (group.attributes?.length || 0);
    }, 0);
    return groupedCount + formSchema.ungrouped.length;
  };

  const getAllAttributes = () => {
    const attributes: any[] = [];

    // 收集分组中的属性
    formSchema.groups.forEach((group) => {
      if (group.attributes) {
        attributes.push(...group.attributes);
      }
    });

    // 收集未分组的属性
    attributes.push(...formSchema.ungrouped);

    return attributes;
  };

  const getTypeLabel = (type: string) => {
    const typeMap: Record<string, string> = {
      'text': '单行文本',
      'textarea': '多行文本',
      'select': '下拉选择',
      'radio': '单选',
      'checkbox': '多选',
      'switch': '开关',
      'number': '数字',
      'number-range': '数字范围',
      'date': '日期',
      'user': '人员',
      'reference': '引用',
      'image': '图片',
      'file': '附件',
      'group': '分组',
      'table': '表格',
    };
    return typeMap[type] || type;
  };

  // 拖拽处理
  const handleWidgetDragStart = (event: DragEvent, widget: any) => {
    event.dataTransfer?.setData('application/json', JSON.stringify(widget));
  };

  const handleDragOver = (event: DragEvent) => {
    event.preventDefault();
  };

  const handleDragEnter = (event: DragEvent) => {
    event.preventDefault();
  };

  const getDefaultConfig = (type: string) => {
    const configs: Record<string, any> = {
      'text': { placeholder: '请输入', maxLength: 255 },
      'textarea': { placeholder: '请输入', rows: 3, maxLength: 1000 },
      'select': { placeholder: '请选择', options: [], multiple: false },
      'radio': { options: [] },
      'checkbox': { options: [] },
      'switch': { checkedText: '是', uncheckedText: '否' },
      'number': {
        placeholder: '请输入数字',
        min: null,
        max: null,
        precision: 0,
      },
      'number-range': { placeholder: '请输入范围', min: null, max: null },
      'date': { placeholder: '请选择日期', format: 'YYYY-MM-DD' },
      'user': { placeholder: '请选择人员', multiple: false },
      'reference': { placeholder: '请选择', targetModel: '', multiple: false },
      'image': { limit: 1, maxSize: 5 },
      'file': { limit: 5, maxSize: 10, accept: [] },
    };
    return configs[type] || {};
  };

  const createAttribute = (widget: any) => {
    const timestamp = Date.now();
    return {
      id: `attr_${timestamp}`,
      name: widget.name,
      code: `field_${timestamp}`,
      type: widget.type,
      required: false,
      layout: '1-2',
      description: '',
      config: getDefaultConfig(widget.type),
    };
  };

  const addGroup = () => {
    const newGroup = {
      id: `group_${Date.now()}`,
      name: '新分组',
      description: '',
      collapsed: false,
      attributes: [],
    };
    formSchema.groups.push(newGroup);
    selectedItem.value = { ...newGroup, type: 'group' };
  };

  const addWidget = (widget: any) => {
    if (widget.type === 'group') {
      addGroup();
    } else {
      const newAttribute = createAttribute(widget);
      formSchema.ungrouped.push(newAttribute);
      selectedItem.value = { ...newAttribute, type: 'attribute' };
    }
  };

  const addWidgetToGroup = (widget: any, groupId: string) => {
    if (widget.type === 'group') {
      addGroup();
      return;
    }

    const group = formSchema.groups.find((g) => g.id === groupId);
    if (group) {
      const newAttribute = createAttribute(widget);
      if (!group.attributes) {
        group.attributes = [];
      }
      group.attributes.push(newAttribute);
      selectedItem.value = { ...newAttribute, type: 'attribute' };
    }
  };

  const handleCanvasDrop = (event: DragEvent) => {
    event.preventDefault();
    const data = event.dataTransfer?.getData('application/json');
    if (data) {
      const widget = JSON.parse(data);
      addWidget(widget);
    }
  };

  const handleGroupDrop = (event: DragEvent, groupId: string) => {
    event.preventDefault();
    const data = event.dataTransfer?.getData('application/json');
    if (data) {
      const widget = JSON.parse(data);
      addWidgetToGroup(widget, groupId);
    }
  };

  // 选择处理
  const selectGroup = (group: any) => {
    selectedItem.value = { ...group, type: 'group' };
  };

  const selectAttribute = (attribute: any) => {
    selectedItem.value = { ...attribute, type: 'attribute' };
  };

  const clearSelection = () => {
    selectedItem.value = null;
  };

  // 分组操作
  const toggleGroup = (group: any) => {
    group.collapsed = !group.collapsed;
  };

  const duplicateGroup = (group: any) => {
    const newGroup = {
      ...group,
      id: `group_${Date.now()}`,
      name: `${group.name}_副本`,
      attributes: group.attributes.map((attr: any) => ({
        ...attr,
        id: `attr_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
        code: `${attr.code}_copy`,
      })),
    };
    formSchema.groups.push(newGroup);
    Message.success('分组复制成功');
  };

  const deleteGroup = (groupId: string) => {
    Modal.confirm({
      title: '确认删除',
      content: '删除分组后，其中的属性将移动到未分组区域。确定要删除吗？',
      onOk: () => {
        const groupIndex = formSchema.groups.findIndex((g) => g.id === groupId);
        if (groupIndex > -1) {
          const group = formSchema.groups[groupIndex];
          if (group.attributes && group.attributes.length > 0) {
            formSchema.ungrouped.push(...group.attributes);
          }
          formSchema.groups.splice(groupIndex, 1);

          if (selectedItem.value?.id === groupId) {
            clearSelection();
          }

          Message.success('分组删除成功');
        }
      },
    });
  };

  const updateGroupAttributes = (groupId: string, attributes: any[]) => {
    const group = formSchema.groups.find((g) => g.id === groupId);
    if (group) {
      group.attributes = attributes;
    }
  };

  // 属性操作
  const duplicateAttribute = (attribute: any) => {
    const newAttribute = {
      ...attribute,
      id: `attr_${Date.now()}`,
      code: `${attribute.code}_copy`,
      name: `${attribute.name}_副本`,
    };

    // 找到属性所在的分组
    const group = formSchema.groups.find(
      (g) =>
        g.attributes &&
        g.attributes.some((attr: any) => attr.id === attribute.id)
    );

    if (group) {
      group.attributes.push(newAttribute);
    } else {
      formSchema.ungrouped.push(newAttribute);
    }

    Message.success('属性复制成功');
  };

  const deleteAttribute = (attributeId: string) => {
    Modal.confirm({
      title: '确认删除',
      content: '确定要删除这个属性吗？',
      onOk: () => {
        // 从分组中删除
        formSchema.groups.forEach((group) => {
          if (group.attributes) {
            group.attributes = group.attributes.filter(
              (attr: any) => attr.id !== attributeId
            );
          }
        });

        // 从未分组中删除
        formSchema.ungrouped = formSchema.ungrouped.filter(
          (attr) => attr.id !== attributeId
        );

        if (selectedItem.value?.id === attributeId) {
          clearSelection();
        }

        Message.success('属性删除成功');
      },
    });
  };

  const findAttribute = (attributeId: string) => {
    // 在分组中查找
    const groupWithAttribute = formSchema.groups.find((group) => {
      if (group.attributes) {
        return group.attributes.find((attr: any) => attr.id === attributeId);
      }
      return false;
    });

    if (groupWithAttribute && groupWithAttribute.attributes) {
      const attribute = groupWithAttribute.attributes.find(
        (attr: any) => attr.id === attributeId
      );
      if (attribute) return attribute;
    }

    // 在未分组中查找
    return formSchema.ungrouped.find((attr) => attr.id === attributeId);
  };

  const updateAttributeLayout = (attributeId: string, layout: string) => {
    const attribute = findAttribute(attributeId);
    if (attribute) {
      attribute.layout = layout;
    }
  };

  // 更新处理
  const handleGroupUpdate = (updates: any) => {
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

  const handleAttributeUpdate = (updates: any) => {
    if (selectedItem.value?.type === 'attribute') {
      const attribute = findAttribute(selectedItem.value.id);
      if (attribute) {
        Object.assign(attribute, updates);
        Object.assign(selectedItem.value, updates);
      }
    }
  };

  const updatePreviewData = (code: string, value: any) => {
    previewData[code] = value;
  };

  // 顶部操作
  const handleEditBasicInfo = () => {
    showBasicInfoDialog.value = true;
  };

  const handleSaveBasicInfo = async (info: any) => {
    try {
      await updateModelBasicInfo(modelId.value, info);
      Object.assign(modelInfo, info);
      Message.success('基本信息保存成功');
    } catch (error) {
      Message.error('基本信息保存失败');
    }
  };

  const handleCopyModel = async () => {
    try {
      const newModel = await copyModel(modelId.value);
      Message.success('模型复制成功');
      router.push(`/cmdb/models/${newModel.id}`);
    } catch (error) {
      Message.error('模型复制失败');
    }
  };

  const handleExportModel = async () => {
    try {
      const schema = await exportModelSchema(modelId.value);
      const dataStr = JSON.stringify(schema, null, 2);
      const dataBlob = new Blob([dataStr], { type: 'application/json' });

      const link = document.createElement('a');
      link.href = URL.createObjectURL(dataBlob);
      link.download = `${modelInfo.name}_model.json`;
      link.click();

      Message.success('模型导出成功');
    } catch (error) {
      Message.error('模型导出失败');
    }
  };

  const handlePreviewModel = () => {
    showPreviewDialog.value = true;
  };

  const handleViewRelations = () => {
    showRelationsDialog.value = true;
  };

  const handleSaveModel = async () => {
    try {
      saving.value = true;
      await saveModelSchema(modelId.value, formSchema);
      Message.success('模型保存成功');
    } catch (error) {
      Message.error('模型保存失败');
    } finally {
      saving.value = false;
    }
  };

  // 画布操作
  const handleUseTemplate = () => {
    showTemplateDialog.value = true;
  };

  const handleTemplateSelect = (template: any) => {
    formSchema.groups = template.groups || [];
    formSchema.ungrouped = template.ungrouped || [];
    clearSelection();
    Message.success(`已应用模板：${template.name}`);
  };

  const handlePreviewForm = () => {
    showPreviewDialog.value = true;
  };

  const handleClearCanvas = () => {
    Modal.confirm({
      title: '确认清空',
      content: '确定要清空画布吗？此操作不可恢复。',
      onOk: () => {
        formSchema.groups = [];
        formSchema.ungrouped = [];
        clearSelection();
        Message.success('画布已清空');
      },
    });
  };

  const handleGroupSort = () => {
    // 分组排序后的处理
  };

  const createGroupFromUngrouped = () => {
    if (formSchema.ungrouped.length === 0) return;

    const newGroup = {
      id: `group_${Date.now()}`,
      name: '新分组',
      description: '',
      collapsed: false,
      attributes: [...formSchema.ungrouped],
    };

    formSchema.groups.push(newGroup);
    formSchema.ungrouped = [];
    selectedItem.value = { ...newGroup, type: 'group' };

    Message.success('分组创建成功');
  };

  // 数据加载
  const loadModelData = async () => {
    console.log('Starting to load model data for modelId:', modelId.value);
    try {
      const data = await getModelDetail(modelId.value);
      console.log('Received model data:', data);
      Object.assign(modelInfo, data.basicInfo);

      if (data.schema) {
        formSchema.groups = data.schema.groups || [];
        formSchema.ungrouped = data.schema.ungrouped || [];
        console.log('Schema loaded:', formSchema);
      }
    } catch (error) {
      console.error('Error loading model data:', error);
      Message.error('模型数据加载失败');
    } finally {
      loading.value = false;
      console.log('Loading complete, loading.value set to false');
    }
  };

  // 生命周期
  onMounted(() => {
    console.log('onMounted: modelId =', modelId.value);
    if (modelId.value && modelId.value !== 'new') {
      loadModelData();
    } else {
      loading.value = false;
      console.log('No modelId, setting loading to false directly');
    }
  });
</script>

<style lang="less" scoped>
  .model-designer {
    height: 100vh;
    display: flex;
    flex-direction: column;
    background: #f5f6fa;
  }

  // 顶部操作栏
  .designer-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 16px 24px;
    background: white;
    border-bottom: 1px solid #e5e6eb;
  }

  .header-left {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .model-title {
    display: flex;
    align-items: center;
    gap: 12px;
  }

  .model-icon {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 40px;
    height: 40px;
    background: #f0f8ff;
    border: 1px solid #bae7ff;
    border-radius: 8px;
    color: #1890ff;
  }

  .title-info h1 {
    margin: 0;
    font-size: 20px;
    font-weight: 600;
    color: #1d2129;
  }

  .title-info p {
    margin: 4px 0 0 0;
    font-size: 14px;
    color: #86909c;
  }

  // 主要内容区域
  .designer-content {
    flex: 1;
    display: flex;
    overflow: hidden;
  }

  // 左侧控件库
  .widget-panel {
    width: 280px;
    background: white;
    border-right: 1px solid #e5e6eb;
    display: flex;
    flex-direction: column;
  }

  .panel-header {
    padding: 16px;
    border-bottom: 1px solid #f2f3f5;
  }

  .panel-header h3 {
    margin: 0 0 12px 0;
    font-size: 16px;
    font-weight: 600;
    color: #1d2129;
  }

  .widget-categories {
    flex: 1;
    overflow-y: auto;
    padding: 16px;
  }

  .widget-category {
    margin-bottom: 24px;
  }

  .category-title {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-bottom: 12px;
    font-size: 13px;
    font-weight: 600;
    color: #4e5969;
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }

  .widget-list {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .widget-item {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 12px;
    border: 1px solid #e5e6eb;
    border-radius: 6px;
    cursor: grab;
    transition: all 0.2s;
    background: white;

    &:hover {
      border-color: #1890ff;
      box-shadow: 0 2px 8px rgba(24, 144, 255, 0.1);
    }

    &:active {
      cursor: grabbing;
    }

    &.hidden {
      display: none;
    }
  }

  .widget-icon {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 32px;
    height: 32px;
    background: #f2f3f5;
    border-radius: 4px;
    color: #4e5969;
  }

  .widget-name {
    font-size: 14px;
    color: #1d2129;
  }

  // 中间画布区域
  .canvas-panel {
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
    padding: 16px 24px;
    border-bottom: 1px solid #f2f3f5;
  }

  .canvas-title h3 {
    margin: 0;
    font-size: 16px;
    font-weight: 600;
    color: #1d2129;
  }

  .canvas-stats {
    display: flex;
    gap: 16px;
    margin-top: 4px;
  }

  .canvas-stats span {
    font-size: 12px;
    color: #86909c;
  }

  .design-canvas {
    flex: 1;
    padding: 24px;
    overflow-y: auto;
    min-height: 0;
  }

  // 加载状态
  .loading {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    height: 100%;
    color: #86909c;
    font-size: 16px;

    .spinner {
      margin-bottom: 16px;
    }
  }

  // 空状态
  .empty-canvas {
    display: flex;
    align-items: center;
    justify-content: center;
    height: 100%;
    min-height: 400px;
  }

  .empty-content {
    text-align: center;
    color: #86909c;
  }

  .empty-content h4 {
    margin: 16px 0 8px 0;
    font-size: 18px;
    color: #4e5969;
  }

  .empty-content p {
    margin: 0 0 24px 0;
    font-size: 14px;
  }

  // 表单内容
  .form-content {
    display: flex;
    flex-direction: column;
    gap: 24px;
  }

  .groups-container {
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  // 分组样式
  .form-group {
    border: 1px solid #e5e6eb;
    border-radius: 8px;
    overflow: hidden;
    transition: all 0.2s;

    &.selected {
      border-color: #1890ff;
      box-shadow: 0 0 0 2px rgba(24, 144, 255, 0.1);
    }
  }

  .group-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 12px 16px;
    background: #fafbfc;
    border-bottom: 1px solid #f2f3f5;
    cursor: pointer;

    &:hover {
      background: #f2f3f5;
    }
  }

  .group-title {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .group-name {
    font-size: 14px;
    font-weight: 500;
    color: #1d2129;
  }

  .group-count {
    font-size: 12px;
    color: #86909c;
  }

  .group-actions {
    display: flex;
    gap: 4px;
  }

  .group-content {
    padding: 16px;
    min-height: 80px;
  }

  // 属性网格
  .attributes-grid {
    display: grid;
    grid-template-columns: repeat(24, 1fr);
    gap: 16px;
  }

  .grid-container {
    display: contents;
  }

  .attribute-item {
    border: 1px solid #e5e6eb;
    border-radius: 6px;
    padding: 12px;
    background: white;
    transition: all 0.2s;
    cursor: pointer;

    &:hover {
      border-color: #1890ff;
      box-shadow: 0 2px 8px rgba(24, 144, 255, 0.1);
    }

    &.selected {
      border-color: #1890ff;
      box-shadow: 0 0 0 2px rgba(24, 144, 255, 0.1);
    }

    &.layout-1-4 {
      grid-column: span 6;
    }

    &.layout-1-3 {
      grid-column: span 8;
    }

    &.layout-1-2 {
      grid-column: span 12;
    }

    &.layout-1-1 {
      grid-column: span 24;
    }
  }

  .attribute-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    margin-bottom: 12px;
  }

  .attribute-info {
    flex: 1;
  }

  .attribute-name {
    display: block;
    font-size: 14px;
    font-weight: 500;
    color: #1d2129;
    margin-bottom: 4px;
  }

  .required {
    color: #f53f3f;
    margin-left: 2px;
  }

  .attribute-type {
    font-size: 12px;
    color: #86909c;
  }

  .attribute-controls {
    display: flex;
    align-items: center;
    gap: 4px;
  }

  .layout-selector {
    width: 60px;
  }

  .attribute-preview {
    min-height: 32px;
  }

  // 分组拖拽提示
  .group-drop-zone {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    height: 80px;
    border: 2px dashed #e5e6eb;
    border-radius: 6px;
    color: #86909c;
  }

  .group-drop-zone p {
    margin: 8px 0 0 0;
    font-size: 12px;
  }

  // 未分组区域
  .ungrouped-section {
    border: 1px solid #e5e6eb;
    border-radius: 8px;
    overflow: hidden;
  }

  .section-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 12px 16px;
    background: #fafbfc;
    border-bottom: 1px solid #f2f3f5;
  }

  .section-header h4 {
    margin: 0;
    font-size: 14px;
    font-weight: 500;
    color: #1d2129;
  }

  // 右侧配置面板
  .config-panel {
    width: 360px;
    background: white;
    border-left: 1px solid #e5e6eb;
    display: flex;
    flex-direction: column;
  }

  .config-panel .panel-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 16px 20px;
    border-bottom: 1px solid #f2f3f5;
  }

  .config-panel .panel-header h3 {
    margin: 0;
    font-size: 16px;
    font-weight: 600;
    color: #1d2129;
  }

  .panel-content {
    flex: 1;
    overflow-y: auto;
  }

  .empty-config {
    display: flex;
    align-items: center;
    justify-content: center;
    height: 300px;
    padding: 20px;
  }

  // 拖拽样式
  .ghost-item {
    opacity: 0.5;
  }

  // 响应式设计
  @media (max-width: 1200px) {
    .widget-panel {
      width: 240px;
    }

    .config-panel {
      width: 320px;
    }
  }

  @media (max-width: 768px) {
    .designer-content {
      flex-direction: column;
    }

    .widget-panel,
    .config-panel {
      width: 100%;
      height: 200px;
    }

    .designer-header {
      flex-direction: column;
      align-items: stretch;
      gap: 16px;
    }
  }

  // 滚动条样式
  .widget-categories::-webkit-scrollbar,
  .design-canvas::-webkit-scrollbar,
  .panel-content::-webkit-scrollbar {
    width: 6px;
  }

  .widget-categories::-webkit-scrollbar-track,
  .design-canvas::-webkit-scrollbar-track,
  .panel-content::-webkit-scrollbar-track {
    background: #f2f3f5;
    border-radius: 3px;
  }

  .widget-categories::-webkit-scrollbar-thumb,
  .design-canvas::-webkit-scrollbar-thumb,
  .panel-content::-webkit-scrollbar-thumb {
    background: #c9cdd4;
    border-radius: 3px;
  }

  .widget-categories::-webkit-scrollbar-thumb:hover,
  .design-canvas::-webkit-scrollbar-thumb:hover,
  .panel-content::-webkit-scrollbar-thumb:hover {
    background: #a9aeb8;
  }
</style>
