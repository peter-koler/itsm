<template>
  <a-modal
    v-model:visible="modalVisible"
    title="选择属性模板"
    width="1000px"
    @ok="handleApplyTemplate"
    @cancel="handleCancel"
  >
    <div class="template-container">
      <!-- 模板分类 -->
      <div class="template-categories">
        <div class="category-header">
          <h4>模板分类</h4>
        </div>
        <div class="category-list">
          <div
            v-for="category in templateCategories"
            :key="category.id"
            class="category-item"
            :class="{ active: selectedCategoryId === category.id }"
            @click="selectCategory(category.id)"
          >
            <component :is="category.icon" :size="16" />
            <span>{{ category.name }}</span>
            <a-badge :count="category.templateCount" />
          </div>
        </div>
      </div>

      <!-- 模板列表 -->
      <div class="template-list">
        <div class="list-header">
          <h4>{{ selectedCategory?.name || '全部模板' }}</h4>
          <a-input-search
            v-model="searchKeyword"
            placeholder="搜索模板"
            style="width: 200px"
            @search="handleSearch"
          />
        </div>

        <div v-if="loading" class="loading-state">
          <a-spin size="large" />
        </div>

        <div v-else-if="filteredTemplates.length === 0" class="empty-state">
          <icon-empty :size="48" />
          <p>暂无模板</p>
        </div>

        <div v-else class="template-grid">
          <div
            v-for="template in filteredTemplates"
            :key="template.id"
            class="template-card"
            :class="{ selected: selectedTemplateId === template.id }"
            @click="selectTemplate(template.id)"
          >
            <div class="card-header">
              <div class="template-info">
                <h5>{{ template.name }}</h5>
                <p class="template-description">{{ template.description }}</p>
              </div>
              <div class="template-meta">
                <a-tag size="small" color="blue">{{
                  template.category_name
                }}</a-tag>
                <span class="attribute-count"
                  >{{ template.attributes?.length || 0 }}个属性</span
                >
              </div>
            </div>

            <div class="card-content">
              <div class="attribute-preview">
                <div
                  v-for="(attr, index) in template.attributes?.slice(0, 6)"
                  :key="attr.id || index"
                  class="attribute-tag"
                >
                  <component :is="getAttributeIcon(attr.type)" :size="12" />
                  <span>{{ attr.name }}</span>
                  <a-tag v-if="attr.required" color="red" size="mini"
                    >必填</a-tag
                  >
                </div>
                <div
                  v-if="template.attributes?.length > 6"
                  class="more-attributes"
                >
                  +{{ template.attributes.length - 6 }}个属性
                </div>
              </div>
            </div>

            <div class="card-footer">
              <div class="template-stats">
                <span class="stat-item">
                  <icon-user :size="12" />
                  {{ template.created_by || '系统' }}
                </span>
                <span class="stat-item">
                  <icon-clock-circle :size="12" />
                  {{ formatDate(template.created_at) }}
                </span>
              </div>
              <a-button size="mini" @click.stop="previewTemplate(template)">
                预览
              </a-button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 模板预览对话框 -->
    <a-modal
      v-model:visible="previewVisible"
      :title="`预览模板：${currentPreviewTemplate?.name}`"
      width="600px"
      :footer="false"
    >
      <div v-if="currentPreviewTemplate" class="template-preview">
        <div class="preview-header">
          <h4>{{ currentPreviewTemplate.name }}</h4>
          <p>{{ currentPreviewTemplate.description }}</p>
        </div>

        <div class="preview-attributes">
          <h5
            >包含属性 ({{
              currentPreviewTemplate.attributes?.length || 0
            }}个)</h5
          >
          <div class="attribute-list">
            <div
              v-for="attr in currentPreviewTemplate.attributes"
              :key="attr.id"
              class="attribute-item"
            >
              <div class="attr-header">
                <component :is="getAttributeIcon(attr.type)" :size="16" />
                <span class="attr-name">{{ attr.name }}</span>
                <a-tag v-if="attr.required" color="red" size="small"
                  >必填</a-tag
                >
                <a-tag size="small">{{ getTypeLabel(attr.type) }}</a-tag>
              </div>
              <div v-if="attr.description" class="attr-description">
                {{ attr.description }}
              </div>
            </div>
          </div>
        </div>
      </div>
    </a-modal>
  </a-modal>
</template>

<script setup lang="ts">
  import { ref, computed, onMounted } from 'vue';
  import { Message } from '@arco-design/web-vue';
  import { queryModels, queryModelCategories } from '@/api/cmdb';

  interface Props {
    visible: boolean;
  }

  interface Emits {
    (e: 'update:visible', visible: boolean): void;
    (e: 'select', template: any): void;
  }

  const props = defineProps<Props>();
  const emit = defineEmits<Emits>();

  const loading = ref(false);
  const searchKeyword = ref('');
  const selectedCategoryId = ref<number | null>(null);
  const selectedTemplateId = ref<number | null>(null);
  const previewVisible = ref(false);
  const currentPreviewTemplate = ref<any>(null);

  const templateCategories = ref<any[]>([]);
  const templates = ref<any[]>([]);

  const modalVisible = computed({
    get: () => props.visible,
    set: (value) => emit('update:visible', value),
  });

  const selectedCategory = computed(() => {
    return templateCategories.value.find(
      (cat) => cat.id === selectedCategoryId.value
    );
  });

  const filteredTemplates = computed(() => {
    let result = templates.value;

    // 按分类过滤
    if (selectedCategoryId.value) {
      result = result.filter(
        (template) => template.category_id === selectedCategoryId.value
      );
    }

    // 按关键词搜索
    if (searchKeyword.value) {
      const keyword = searchKeyword.value.toLowerCase();
      result = result.filter(
        (template) =>
          template.name.toLowerCase().includes(keyword) ||
          template.description?.toLowerCase().includes(keyword)
      );
    }

    return result;
  });

  const selectedTemplate = computed(() => {
    return templates.value.find(
      (template) => template.id === selectedTemplateId.value
    );
  });

  // 获取模板分类
  const fetchTemplateCategories = async () => {
    try {
      const response = await queryModelCategories();
      templateCategories.value = [
        { id: null, name: '全部模板', icon: 'icon-apps', templateCount: 0 },
        ...response.data.map((cat) => ({
          ...cat,
          icon: 'icon-folder',
          templateCount: 0,
        })),
      ];
    } catch (error) {
      Message.error('获取模板分类失败');
    }
  };

  // 获取模板列表（使用模型数据作为模板）
  const fetchTemplates = async () => {
    try {
      loading.value = true;
      const response = await queryModels({
        is_active: true,
        page: 1,
        size: 100,
      });

      // 将模型数据转换为模板格式
      templates.value = response.data.items.map((model) => ({
        id: model.id,
        name: model.name,
        description: model.description,
        category_id: model.category_id,
        category_name: model.category?.name || '未分类',
        attributes: model.attributes || [],
        created_by: '系统',
        created_at: model.created_at,
      }));

      // 更新分类中的模板数量
      templateCategories.value.forEach((category) => {
        if (category.id === null) {
          category.templateCount = templates.value.length;
        } else {
          category.templateCount = templates.value.filter(
            (t) => t.category_id === category.id
          ).length;
        }
      });
    } catch (error) {
      Message.error('获取模板列表失败');
    } finally {
      loading.value = false;
    }
  };

  const selectCategory = (categoryId: number | null) => {
    selectedCategoryId.value = categoryId;
  };

  const selectTemplate = (templateId: number) => {
    selectedTemplateId.value = templateId;
  };

  const handleSearch = () => {
    // 搜索逻辑已在计算属性中处理
  };

  const previewTemplate = (template: any) => {
    currentPreviewTemplate.value = template;
    previewVisible.value = true;
  };

  const handleApplyTemplate = () => {
    if (!selectedTemplate.value) {
      Message.warning('请选择一个模板');
      return;
    }

    emit('select', selectedTemplate.value);
    emit('update:visible', false);
    Message.success(`已应用模板：${selectedTemplate.value.name}`);
  };

  const handleCancel = () => {
    selectedTemplateId.value = null;
    selectedCategoryId.value = null;
    searchKeyword.value = '';
    emit('update:visible', false);
  };

  const getAttributeIcon = (type: string) => {
    const iconMap: Record<string, string> = {
      text: 'icon-edit',
      textarea: 'icon-file-text',
      select: 'icon-down',
      radio: 'icon-record',
      checkbox: 'icon-check-square',
      switch: 'icon-toggle-right',
      number: 'icon-number',
      date: 'icon-calendar',
      user: 'icon-user',
      reference: 'icon-link',
      image: 'icon-image',
      file: 'icon-attachment',
    };

    return iconMap[type] || 'icon-question';
  };

  const getTypeLabel = (type: string) => {
    const typeMap: Record<string, string> = {
      text: '文本',
      textarea: '多行文本',
      select: '下拉选择',
      radio: '单选',
      checkbox: '多选',
      switch: '开关',
      number: '数字',
      date: '日期',
      user: '用户',
      reference: '引用',
      image: '图片',
      file: '文件',
    };

    return typeMap[type] || type;
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('zh-CN');
  };

  onMounted(() => {
    fetchTemplateCategories();
    fetchTemplates();
  });
</script>

<style scoped>
  .template-container {
    display: flex;
    height: 600px;
  }

  .template-categories {
    width: 200px;
    border-right: 1px solid var(--color-border-2);
    padding-right: 16px;
  }

  .category-header h4 {
    margin: 0 0 12px 0;
    font-size: 14px;
    font-weight: 600;
  }

  .category-list {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  .category-item {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 8px 12px;
    border-radius: 6px;
    cursor: pointer;
    transition: all 0.2s;
  }

  .category-item:hover {
    background: var(--color-fill-2);
  }

  .category-item.active {
    background: var(--color-primary-light-1);
    color: var(--color-primary);
  }

  .template-list {
    flex: 1;
    padding-left: 16px;
    display: flex;
    flex-direction: column;
  }

  .list-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 16px;
  }

  .list-header h4 {
    margin: 0;
    font-size: 16px;
    font-weight: 600;
  }

  .loading-state,
  .empty-state {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    height: 300px;
    color: var(--color-text-3);
  }

  .empty-state p {
    margin: 12px 0 0 0;
  }

  .template-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
    gap: 16px;
    overflow-y: auto;
  }

  .template-card {
    border: 1px solid var(--color-border-2);
    border-radius: 8px;
    padding: 16px;
    cursor: pointer;
    transition: all 0.2s;
  }

  .template-card:hover {
    border-color: var(--color-primary);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  }

  .template-card.selected {
    border-color: var(--color-primary);
    background: var(--color-primary-light-1);
  }

  .card-header {
    margin-bottom: 12px;
  }

  .template-info h5 {
    margin: 0 0 4px 0;
    font-size: 14px;
    font-weight: 600;
  }

  .template-description {
    margin: 0 0 8px 0;
    font-size: 12px;
    color: var(--color-text-3);
    line-height: 1.4;
  }

  .template-meta {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .attribute-count {
    font-size: 12px;
    color: var(--color-text-3);
  }

  .card-content {
    margin-bottom: 12px;
  }

  .attribute-preview {
    display: flex;
    flex-wrap: wrap;
    gap: 4px;
  }

  .attribute-tag {
    display: flex;
    align-items: center;
    gap: 4px;
    padding: 2px 6px;
    background: var(--color-fill-2);
    border-radius: 4px;
    font-size: 11px;
  }

  .more-attributes {
    padding: 2px 6px;
    background: var(--color-fill-3);
    border-radius: 4px;
    font-size: 11px;
    color: var(--color-text-3);
  }

  .card-footer {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  .template-stats {
    display: flex;
    gap: 12px;
  }

  .stat-item {
    display: flex;
    align-items: center;
    gap: 4px;
    font-size: 11px;
    color: var(--color-text-3);
  }

  .template-preview {
    max-height: 500px;
    overflow-y: auto;
  }

  .preview-header {
    margin-bottom: 16px;
    padding-bottom: 12px;
    border-bottom: 1px solid var(--color-border-2);
  }

  .preview-header h4 {
    margin: 0 0 4px 0;
    font-size: 16px;
    font-weight: 600;
  }

  .preview-header p {
    margin: 0;
    color: var(--color-text-3);
  }

  .preview-attributes h5 {
    margin: 0 0 12px 0;
    font-size: 14px;
    font-weight: 600;
  }

  .attribute-list {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .attribute-item {
    padding: 8px;
    border: 1px solid var(--color-border-2);
    border-radius: 6px;
  }

  .attr-header {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-bottom: 4px;
  }

  .attr-name {
    font-weight: 500;
  }

  .attr-description {
    font-size: 12px;
    color: var(--color-text-3);
    margin-left: 24px;
  }
</style>
