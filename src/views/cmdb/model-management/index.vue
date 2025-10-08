<template>
  <div class="model-management">
    <a-layout>
      <!-- 左侧分类树 -->
      <a-layout-sider :width="300" class="category-sider">
        <div class="category-header">
          <a-input-search
            v-model:value="categorySearchText"
            :placeholder="$t('cmdb.modelManagement.searchCategory')"
            class="category-search"
            allow-clear
            @search="handleCategorySearch"
            @input="handleCategorySearchInput"
            @clear="handleCategorySearchClear"
          />
        </div>

        <div class="category-tree">
          <a-tree
            v-if="categoryTreeData.length > 0"
            :data="categoryTreeData"
            :field-names="{ children: 'children', title: 'name', key: 'id' }"
            :selected-keys="selectedCategoryKeys"
            :show-line="true"
            :block-node="true"
            @select="handleCategorySelect"
          >
            <template #title="nodeData">
              <div
                class="tree-node"
                @mouseenter="showNodeActions = nodeData.id"
                @mouseleave="showNodeActions = null"
              >
                <span class="node-title">{{ nodeData.name }}</span>
                <div
                  v-show="showNodeActions === nodeData.id"
                  class="node-actions"
                  @click.stop
                >
                  <div class="action-menu-container">
                    <a-button
                      type="text"
                      size="small"
                      class="action-button"
                      @click="toggleActionMenu(nodeData.id)"
                    >
                      <template #icon>
                        <icon-more :size="16" />
                      </template>
                    </a-button>
                    <!-- 自定义弹出菜单 -->
                    <div
                      v-if="activeMenuId === nodeData.id"
                      class="custom-dropdown-menu"
                      @click.stop
                    >
                      <div
                        class="menu-item"
                        @click="handleAddSubCategory(nodeData.id)"
                      >
                        <icon-plus :size="14" />
                        <span>{{
                          $t('cmdb.modelManagement.addSubCategory')
                        }}</span>
                      </div>

                      <div
                        class="menu-item"
                        @click="handleEditCategory(nodeData.id)"
                      >
                        <icon-edit :size="14" />
                        <span>{{
                          $t('cmdb.modelManagement.editCategory')
                        }}</span>
                      </div>

                      <div
                        class="menu-item"
                        @click="handleDeleteCategory(nodeData.id)"
                      >
                        <icon-delete :size="14" />
                        <span>{{
                          $t('cmdb.modelManagement.deleteCategory')
                        }}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </template>
          </a-tree>

          <div
            v-else
            style="
              padding: 20px;
              text-align: center;
              color: var(--color-text-3);
            "
          >
            {{ $t('cmdb.modelManagement.noCategoryData') }}
          </div>
        </div>

        <div class="category-footer">
          <a-button type="primary" @click="handleAddCategory">
            <template #icon><icon-plus /></template>
            {{ $t('cmdb.modelManagement.addCategory') }}
          </a-button>
        </div>
      </a-layout-sider>

      <!-- 主内容区域 -->
      <a-layout-content class="main-content">
        <div class="content-header">
          <div class="search-section">
            <a-input-search
              v-model:value="modelSearchText"
              :placeholder="$t('cmdb.modelManagement.searchModel')"
              class="model-search"
              @search="handleModelSearch"
            />
          </div>
          <div class="action-section">
            <a-button type="primary" @click="handleAddModel">
              <template #icon><icon-plus /></template>
              {{ $t('cmdb.modelManagement.addModel') }}
            </a-button>
          </div>
        </div>

        <div class="model-list">
          <!-- 使用优化后的CSS Grid布局 -->
          <OptimizedModelGrid
            :model-list="modelList"
            :loading="modelLoading"
            :selected-category-id="selectedCategoryKeys[0]"
            :has-more="
              modelPagination.current * modelPagination.pageSize <
              modelPagination.total
            "
            :loading-more="false"
            @edit="handleEditModel"
            @delete="handleDeleteModel"
            @view-detail="handleViewModelDetail"
            @card-click="handleModelCardClick"
            @add-model="handleAddModel"
            @load-more="handleLoadMore"
          />

          <!-- 备选方案：Flexbox布局 -->
          <!-- 
          <FlexModelGrid
            :model-list="modelList"
            :loading="modelLoading"
            :selected-category-id="selectedCategoryKeys[0]"
            :has-more="modelPagination.current * modelPagination.pageSize < modelPagination.total"
            :loading-more="false"
            @edit="handleEditModel"
            @delete="handleDeleteModel"
            @viewDetail="handleViewModelDetail"
            @cardClick="handleModelCardClick"
            @addModel="handleAddModel"
            @loadMore="handleLoadMore"
          />
          -->
        </div>

        <div v-if="modelPagination.total > 0" class="pagination-section">
          <a-pagination
            v-model:current="modelPagination.current"
            v-model:page-size="modelPagination.pageSize"
            :total="modelPagination.total"
            :show-size-changer="true"
            show-total
            @change="handlePageChange"
            @show-size-change="handlePageSizeChange"
          />
        </div>
      </a-layout-content>
    </a-layout>

    <!-- 分类表单弹窗 -->
    <a-modal
      v-model:visible="categoryModalVisible"
      :title="categoryModalTitle"
      @ok="handleCategorySubmit"
      @cancel="handleCategoryCancel"
    >
      <a-form
        ref="categoryFormRef"
        :model="categoryForm"
        :rules="categoryRules"
        layout="vertical"
      >
        <a-form-item
          field="name"
          :label="$t('cmdb.modelManagement.categoryName')"
        >
          <a-input v-model="categoryForm.name" />
        </a-form-item>

        <a-form-item
          field="category_id"
          :label="$t('cmdb.modelManagement.categoryId')"
        >
          <a-input v-model="categoryForm.category_id" />
        </a-form-item>

        <a-form-item
          v-if="!isRootCategory"
          field="parent_id"
          :label="$t('cmdb.modelManagement.parentCategory')"
        >
          <a-tree-select
            v-model="categoryForm.parent_id"
            :data="categorySelectData"
            :field-names="{ children: 'children', title: 'name', key: 'id' }"
            :placeholder="$t('cmdb.modelManagement.selectParentCategory')"
            allow-clear
          />
        </a-form-item>
      </a-form>
    </a-modal>

    <!-- 模型表单弹窗 -->
    <a-modal
      v-model:visible="modelModalVisible"
      :title="modelModalTitle"
      @ok="handleModelSubmit"
      @cancel="handleModelCancel"
    >
      <a-form
        ref="modelFormRef"
        :model="modelForm"
        :rules="modelRules"
        layout="vertical"
      >
        <a-form-item field="name" :label="$t('cmdb.modelManagement.modelName')">
          <a-input v-model="modelForm.name" />
        </a-form-item>

        <a-form-item
          field="model_id"
          :label="$t('cmdb.modelManagement.modelId')"
        >
          <a-input v-model="modelForm.model_id" />
        </a-form-item>

        <a-form-item field="icon" :label="$t('cmdb.modelManagement.modelIcon')">
          <a-select
            v-model="modelForm.icon"
            :placeholder="$t('cmdb.modelManagement.selectIcon')"
            allow-clear
          >
            <a-option value="icon-storage">存储</a-option>
            <a-option value="icon-desktop">桌面</a-option>
            <a-option value="icon-mobile">移动设备</a-option>
            <a-option value="icon-wifi">网络</a-option>
            <a-option value="icon-database">数据库</a-option>
            <a-option value="icon-server">服务器</a-option>
          </a-select>
        </a-form-item>

        <a-form-item
          field="category_id"
          :label="$t('cmdb.modelManagement.belongCategory')"
        >
          <a-tree-select
            v-model="modelForm.category_id"
            :data="categorySelectData"
            :field-names="{ children: 'children', title: 'name', key: 'id' }"
            :placeholder="$t('cmdb.modelManagement.selectCategory')"
          />
        </a-form-item>
      </a-form>
    </a-modal>
  </div>
</template>

<script setup lang="ts">
  import { ref, reactive, computed, onMounted, onUnmounted } from 'vue';
  import { Message, Modal } from '@arco-design/web-vue';
  import { useI18n } from 'vue-i18n';
  import {
    getCategoryTree,
    createCategory,
    updateCategory,
    deleteCategory,
    getModelList,
    createModel,
    updateModel,
    deleteModel,
    type ModelCategory,
    type ConfigurationItemModel,
    type ModelCategoryCreate,
    type ConfigurationItemModelCreate,
  } from '@/api/cmdb';
  import OptimizedModelGrid from './components/OptimizedModelGrid.vue';
  // import FlexModelGrid from './components/FlexModelGrid.vue'; // 备选方案

  const { t } = useI18n();

  // 响应式数据
  const categorySearchText = ref('');
  const modelSearchText = ref('');
  const selectedCategoryKeys = ref<number[]>([]);
  const showNodeActions = ref<number | null>(null);
  const activeMenuId = ref<number | null>(null);
  const categoryTreeData = ref<ModelCategory[]>([]);
  const modelList = ref<ConfigurationItemModel[]>([]);
  const modelLoading = ref(false);

  // 分页数据
  const modelPagination = reactive({
    current: 1,
    pageSize: 30,
    total: 0,
  });

  // 分类表单相关
  const categoryModalVisible = ref(false);
  const categoryFormRef = ref();
  const categoryForm = reactive<ModelCategoryCreate & { id?: number }>({
    name: '',
    category_id: '',
    parent_id: undefined,
  });
  const isEditingCategory = ref(false);
  const isRootCategory = ref(true);

  // 模型表单相关
  const modelModalVisible = ref(false);
  const modelFormRef = ref();
  const modelForm = reactive<ConfigurationItemModelCreate & { id?: number }>({
    name: '',
    model_id: '',
    icon: '',
    category_id: 0,
  });
  const isEditingModel = ref(false);

  // 计算属性
  const categoryModalTitle = computed(() => {
    return isEditingCategory.value
      ? t('cmdb.modelManagement.editCategory')
      : t('cmdb.modelManagement.addCategory');
  });

  const modelModalTitle = computed(() => {
    return isEditingModel.value
      ? t('cmdb.modelManagement.editModel')
      : t('cmdb.modelManagement.addModel');
  });

  // 工具函数
  function transformTreeData(data: ModelCategory[]): any[] {
    return data.map((node) => ({
      ...node,
      children: node.children ? transformTreeData(node.children) : undefined,
    }));
  }

  const categorySelectData = computed(() => {
    return transformTreeData(categoryTreeData.value);
  });

  // 表单验证规则
  const categoryRules = {
    name: [
      {
        required: true,
        message: t('cmdb.modelManagement.categoryNameRequired'),
      },
    ],
    category_id: [
      { required: true, message: t('cmdb.modelManagement.categoryIdRequired') },
    ],
  };

  const modelRules = {
    name: [
      { required: true, message: t('cmdb.modelManagement.modelNameRequired') },
    ],
    model_id: [
      { required: true, message: t('cmdb.modelManagement.modelIdRequired') },
    ],
    category_id: [
      { required: true, message: t('cmdb.modelManagement.categoryRequired') },
    ],
  };

  // 模型相关方法
  async function fetchModelList() {
    try {
      modelLoading.value = true;
      const response = await getModelList({
        page: modelPagination.current,
        size: modelPagination.pageSize,
        category_id: selectedCategoryKeys.value[0] || undefined,
        query: modelSearchText.value || undefined,
      });

      // 处理API响应数据
      const responseData = response.data;
      let modelItems = responseData.items || [];

      // 处理数据：如果 name 为空，使用 model_id 作为显示名称
      modelItems = modelItems.map((model: any) => ({
        ...model,
        name: model.name || model.model_id || '未命名模型',
        display_name:
          model.display_name || model.name || model.model_id || '未命名模型',
      }));

      modelList.value = modelItems;
      modelPagination.total = responseData.total || 0;
    } catch (error) {
      console.error('Failed to fetch model list:', error);
      Message.error(t('cmdb.modelManagement.fetchModelListFailed'));
    } finally {
      modelLoading.value = false;
    }
  }

  // 分类相关方法
  async function fetchCategoryTree() {
    try {
      const searchText = categorySearchText.value?.trim();
      const searchParams = searchText ? { name: searchText } : undefined;

      const response = await getCategoryTree(searchParams);
      // 处理API响应数据，可能直接是数组或包装在data字段中
      let treeData = Array.isArray(response.data)
        ? response.data
        : response.data?.data || [];

      // 处理数据：如果 name 为空，使用 category_id 作为显示名称，并去重
      const processTreeData = (nodes: any[]) => {
        // 先去重，基于 id 字段
        const uniqueNodes = nodes.filter(
          (node, index, self) =>
            index === self.findIndex((n) => n.id === node.id)
        );

        return uniqueNodes.map((node) => ({
          ...node,
          name: node.name || node.category_id || '未命名',
          title: node.name || node.category_id || '未命名', // 添加 title 字段
          key: node.id, // 添加 key 字段
          children: node.children ? processTreeData(node.children) : [],
        }));
      };

      treeData = processTreeData(treeData);
      categoryTreeData.value = treeData;
    } catch (error) {
      console.error('Failed to fetch category tree:', error);
      Message.error(t('cmdb.modelManagement.fetchCategoryTreeFailed'));
    }
  }

  // 搜索防抖定时器
  let searchTimer: number | null = null;

  function handleCategorySearch(value: string) {
    categorySearchText.value = value;
    fetchCategoryTree();
  }

  function handleCategorySearchInput(value: string) {
    categorySearchText.value = value;

    // 清除之前的定时器
    if (searchTimer) {
      clearTimeout(searchTimer);
    }

    // 设置新的定时器，500ms 后执行搜索
    searchTimer = window.setTimeout(() => {
      fetchCategoryTree();
    }, 500);
  }

  function handleCategorySearchClear() {
    categorySearchText.value = '';
    fetchCategoryTree();
  }

  // 处理自定义菜单的显示/隐藏
  function toggleActionMenu(nodeId: number) {
    if (activeMenuId.value === nodeId) {
      activeMenuId.value = null;
    } else {
      activeMenuId.value = nodeId;
    }
  }

  // 点击其他地方时关闭菜单
  function closeActionMenu() {
    activeMenuId.value = null;
  }

  function handleCategorySelect(selectedKeys: number[]) {
    selectedCategoryKeys.value = selectedKeys;
    if (selectedKeys.length > 0) {
      modelPagination.current = 1;
      fetchModelList();
    }
  }

  function handleAddCategory() {
    isEditingCategory.value = false;
    isRootCategory.value = true;
    Object.assign(categoryForm, {
      name: '',
      category_id: '',
      parent_id: undefined,
    });
    categoryModalVisible.value = true;
  }

  function handleAddSubCategory(parentId: number) {
    closeActionMenu();
    isEditingCategory.value = false;
    isRootCategory.value = false;
    Object.assign(categoryForm, {
      name: '',
      category_id: '',
      parent_id: parentId,
    });
    categoryModalVisible.value = true;
  }

  function handleEditCategory(categoryId: number) {
    closeActionMenu();
    // 找到对应的分类数据
    const findCategory = (
      categories: ModelCategory[],
      id: number
    ): ModelCategory | null => {
      // eslint-disable-next-line no-restricted-syntax
      for (const category of categories) {
        if (category.id === id) return category;
        if (category.children) {
          const found = findCategory(category.children, id);
          if (found) return found;
        }
      }
      return null;
    };

    const category = findCategory(categoryTreeData.value, categoryId);
    if (category) {
      isEditingCategory.value = true;
      isRootCategory.value = !category.parent_id;
      Object.assign(categoryForm, {
        id: category.id,
        name: category.name,
        category_id: category.category_id,
        parent_id: category.parent_id,
      });
      categoryModalVisible.value = true;
    }
  }

  function handleDeleteCategory(categoryId: number) {
    closeActionMenu();
    Modal.confirm({
      title: t('cmdb.modelManagement.confirmDeleteCategory'),
      content: t('cmdb.modelManagement.deleteConfirmMessage'),
      onOk: async () => {
        try {
          await deleteCategory(categoryId);
          Message.success(t('cmdb.modelManagement.deleteSuccess'));
          await fetchCategoryTree();
        } catch (error) {
          Message.error(t('cmdb.modelManagement.deleteFailed'));
        }
      },
    });
  }

  async function handleCategorySubmit() {
    try {
      await categoryFormRef.value?.validate();

      if (isEditingCategory.value && categoryForm.id) {
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const { id, ...updateData } = categoryForm;
        await updateCategory(categoryForm.id, updateData);
        Message.success(t('cmdb.modelManagement.updateSuccess'));
      } else {
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const { id, ...createData } = categoryForm;
        await createCategory(createData);
        Message.success(t('cmdb.modelManagement.createSuccess'));
      }

      categoryModalVisible.value = false;
      await fetchCategoryTree();
    } catch (error) {
      Message.error(t('cmdb.modelManagement.saveFailed'));
    }
  }

  function handleCategoryCancel() {
    categoryModalVisible.value = false;
  }

  function handleModelSearch() {
    modelPagination.current = 1;
    fetchModelList();
  }

  function handleAddModel() {
    isEditingModel.value = false;
    Object.assign(modelForm, {
      name: '',
      model_id: '',
      icon: '',
      category_id: selectedCategoryKeys.value[0] || 0,
    });
    modelModalVisible.value = true;
  }

  function handleEditModel(model: ConfigurationItemModel) {
    isEditingModel.value = true;
    Object.assign(modelForm, {
      id: model.id,
      name: model.name,
      model_id: model.model_id,
      icon: model.icon,
      category_id: model.category_id,
    });
    modelModalVisible.value = true;
  }

  function handleDeleteModel(model: ConfigurationItemModel) {
    Modal.confirm({
      title: t('cmdb.modelManagement.confirmDeleteModel'),
      content: t('cmdb.modelManagement.deleteModelConfirmMessage', {
        name: model.name,
      }),
      onOk: async () => {
        try {
          await deleteModel(model.id);
          Message.success(t('cmdb.modelManagement.deleteSuccess'));
          await fetchModelList();
        } catch (error) {
          Message.error(t('cmdb.modelManagement.deleteFailed'));
        }
      },
    });
  }

  async function handleModelSubmit() {
    try {
      await modelFormRef.value?.validate();

      if (isEditingModel.value && modelForm.id) {
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const { id, ...updateData } = modelForm;
        await updateModel(modelForm.id, updateData);
        Message.success(t('cmdb.modelManagement.updateSuccess'));
      } else {
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const { id, ...createData } = modelForm;
        await createModel(createData);
        Message.success(t('cmdb.modelManagement.createSuccess'));
      }

      modelModalVisible.value = false;
      await fetchModelList();
    } catch (error) {
      Message.error(t('cmdb.modelManagement.saveFailed'));
    }
  }

  function handleModelCancel() {
    modelModalVisible.value = false;
  }

  function handlePageChange(page: number) {
    modelPagination.current = page;
    fetchModelList();
  }

  function handlePageSizeChange(pageSize: number) {
    modelPagination.pageSize = pageSize;
    modelPagination.current = 1;
    fetchModelList();
  }

  // 新增的事件处理函数
  function handleViewModelDetail(model: ConfigurationItemModel) {
    // 跳转到模型详情页面
    console.log('View model detail:', model);
    // 这里可以添加路由跳转逻辑
    // router.push({ name: 'ModelDetail', params: { id: model.id } });
  }

  function handleModelCardClick(model: ConfigurationItemModel) {
    // 处理卡片点击事件，可以跳转到详情页或其他操作
    console.log('Model card clicked:', model);
    handleViewModelDetail(model);
  }

  function handleLoadMore() {
    // 加载更多数据
    if (
      modelPagination.current * modelPagination.pageSize <
      modelPagination.total
    ) {
      modelPagination.current += 1;
      fetchModelList();
    }
  }

  // 生命周期
  onMounted(() => {
    fetchCategoryTree();
    fetchModelList();
    // 添加全局点击事件来关闭菜单
    document.addEventListener('click', closeActionMenu);
  });

  onUnmounted(() => {
    // 清理全局点击事件
    document.removeEventListener('click', closeActionMenu);
    // 清理搜索定时器
    if (searchTimer) {
      clearTimeout(searchTimer);
    }
  });
</script>

<style scoped>
  .model-management {
    height: 100%;
  }

  .category-sider {
    background: var(--color-bg-2);
    border-right: 1px solid var(--color-border);
  }

  .category-header {
    padding: 16px;
    border-bottom: 1px solid var(--color-border);
  }

  .category-search {
    width: 100%;
  }

  .category-tree {
    padding: 16px;
    height: calc(100vh - 200px);
    overflow-y: auto;
  }

  .tree-node {
    display: flex;
    justify-content: space-between;
    align-items: center;
    width: 100%;
    padding: 4px 8px;
    border-radius: 4px;
    transition: background-color 0.2s ease;
  }

  .tree-node:hover {
    background-color: var(--color-fill-2);
  }

  .node-title {
    flex: 1;
    font-size: 14px;
    color: var(--color-text-1);
  }

  .node-actions {
    display: flex;
    align-items: center;
    margin-left: 8px;
    opacity: 0;
    transition: opacity 0.2s ease;
  }

  .tree-node:hover .node-actions {
    opacity: 1;
  }

  .action-button {
    width: 28px;
    height: 28px;
    border-radius: 4px;
    display: flex;
    align-items: center;
    justify-content: center;
    color: var(--color-text-2);
    transition: all 0.2s ease;
  }

  .action-button:hover {
    background-color: var(--color-fill-3);
    color: var(--color-text-1);
  }

  .dropdown-option {
    display: flex;
    align-items: center;
    padding: 8px 12px;
    font-size: 14px;
    cursor: pointer;
    transition: background-color 0.2s ease;
  }

  .dropdown-option:hover {
    background-color: var(--color-fill-2);
  }

  .dropdown-option .arco-icon {
    margin-right: 8px;
    color: var(--color-text-3);
  }

  /* 自定义菜单样式 */
  .action-menu-container {
    position: relative;
  }

  .custom-dropdown-menu {
    position: absolute;
    top: 100%;
    right: 0;
    z-index: 1000;
    min-width: 160px;
    background: var(--color-bg-popup);
    border: 1px solid var(--color-border);
    border-radius: 6px;
    box-shadow: 0 4px 10px rgba(0, 0, 0, 0.1);
    padding: 4px 0;
    margin-top: 4px;
  }

  .menu-item {
    display: flex;
    align-items: center;
    padding: 8px 12px;
    font-size: 14px;
    color: var(--color-text-1);
    cursor: pointer;
    transition: background-color 0.2s ease;
  }

  .menu-item:hover {
    background-color: var(--color-fill-2);
  }

  .menu-item .arco-icon {
    margin-right: 8px;
    color: var(--color-text-3);
    flex-shrink: 0;
  }

  .menu-item span {
    white-space: nowrap;
  }

  .category-footer {
    position: absolute;
    bottom: 0;
    left: 0;
    right: 0;
    padding: 16px;
    border-top: 1px solid var(--color-border);
    background: var(--color-bg-2);
  }

  .main-content {
    padding: 16px;
  }

  .content-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 16px;
  }

  .search-section {
    flex: 1;
    max-width: 400px;
  }

  .model-search {
    width: 100%;
  }

  .action-section {
    margin-left: 16px;
  }

  .model-list {
    margin-bottom: 16px;
  }

  .model-grid {
    width: 100%;
  }

  .pagination-section {
    display: flex;
    justify-content: center;
    padding: 16px 0;
  }
</style>
