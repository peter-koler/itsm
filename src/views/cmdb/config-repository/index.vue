<template>
  <div class="config-repository-final">
    <a-layout>
      <!-- 左侧分类树 -->
      <a-layout-sider :width="300" class="category-sider">
        <div class="category-header">
          <a-input-search
            v-model:value="categorySearchText"
            :placeholder="$t('cmdb.configRepository.searchCategory')"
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
              <div class="tree-node">
                <icon-folder class="node-icon" />
                <span class="node-title">{{ nodeData.name }}</span>
                <span v-if="nodeData.model_count" class="node-count">
                  ({{ nodeData.model_count }})
                </span>
              </div>
            </template>
          </a-tree>

          <div v-else class="empty-category">
            <a-empty
              :description="$t('cmdb.configRepository.noCategoryData')"
            />
          </div>
        </div>
      </a-layout-sider>

      <!-- 主内容区域 -->
      <a-layout-content class="main-content">
        <Breadcrumb :items="breadcrumbItems" />

        <!-- 视图1：模型卡片列表 -->
        <div v-if="currentView === 'models'" class="models-view">
          <a-card class="general-card" :title="getPageTitle()">
            <!-- 搜索和筛选区域 -->
            <div class="search-container">
              <a-row :gutter="16">
                <a-col :span="8">
                  <a-input
                    v-model="searchForm.query"
                    :placeholder="$t('cmdb.configRepository.modelPlaceholder')"
                    allow-clear
                    @press-enter="handleSearch"
                  >
                    <template #prefix>
                      <icon-search />
                    </template>
                  </a-input>
                </a-col>
                <a-col :span="6">
                  <a-select
                    v-model="searchForm.status"
                    :placeholder="$t('cmdb.configRepository.selectStatus')"
                    allow-clear
                    @change="handleSearch"
                  >
                    <a-option value="active">{{
                      $t('cmdb.configRepository.active')
                    }}</a-option>
                    <a-option value="inactive">{{
                      $t('cmdb.configRepository.inactive')
                    }}</a-option>
                  </a-select>
                </a-col>
                <a-col :span="6">
                  <a-space>
                    <a-button type="primary" @click="handleSearch">
                      <template #icon>
                        <icon-search />
                      </template>
                      {{ $t('cmdb.configRepository.button') }}
                    </a-button>
                    <a-button @click="handleReset">
                      {{ $t('cmdb.configRepository.reset') }}
                    </a-button>
                  </a-space>
                </a-col>
              </a-row>
            </div>

            <!-- 模型卡片网格 -->
            <div class="models-grid">
              <a-row :gutter="[16, 16]">
                <a-col
                  v-for="model in modelList"
                  :key="model.id"
                  :xs="24"
                  :sm="12"
                  :md="8"
                  :lg="6"
                  :xl="4"
                >
                  <a-card
                    class="model-card"
                    hoverable
                    @click="handleModelClick(model)"
                  >
                    <template #cover>
                      <div class="model-icon">
                        <icon-desktop
                          v-if="model.icon === 'desktop'"
                          :size="32"
                        />
                        <icon-mobile
                          v-else-if="model.icon === 'mobile'"
                          :size="32"
                        />
                        <icon-storage
                          v-else-if="model.icon === 'storage'"
                          :size="32"
                        />
                        <icon-wifi
                          v-else-if="model.icon === 'wifi'"
                          :size="32"
                        />
                        <icon-apps v-else :size="32" />
                      </div>
                    </template>

                    <a-card-meta
                      :title="model.name"
                      :description="
                        model.description ||
                        $tc('cmdb.configRepository.noDescription')
                      "
                    />

                    <!-- 配置项数据统计 -->
                    <div class="model-stats">
                      <a-row :gutter="8">
                        <a-col :span="12">
                          <a-statistic
                            :title="$t('cmdb.configRepository.totalItems')"
                            :value="model.config_item_count || 0"
                            :value-style="{
                              fontSize: '14px',
                              color: '#1890ff',
                            }"
                          />
                        </a-col>
                        <a-col :span="12">
                          <a-statistic
                            :title="$t('cmdb.configRepository.activeItems')"
                            :value="model.active_item_count || 0"
                            :value-style="{
                              fontSize: '14px',
                              color: '#52c41a',
                            }"
                          />
                        </a-col>
                      </a-row>
                    </div>

                    <!-- 状态标签 -->
                    <div class="model-status">
                      <a-tag
                        :color="model.status === 'active' ? 'green' : 'orange'"
                      >
                        {{ $t(`cmdb.configRepository.${model.status}`) }}
                      </a-tag>
                    </div>
                  </a-card>
                </a-col>
              </a-row>
            </div>

            <!-- 分页 -->
            <div class="pagination-container">
              <a-pagination
                v-model:current="pagination.current"
                v-model:page-size="pagination.pageSize"
                :total="pagination.total"
                :show-size-changer="true"
                :show-quick-jumper="true"
                :show-total="true"
                @change="handlePageChange"
                @page-size-change="handlePageSizeChange"
              />
            </div>
          </a-card>
        </div>

        <!-- 视图2：配置项列表 -->
        <div v-else-if="currentView === 'items'" class="items-view">
          <a-card class="general-card">
            <template #title>
              <a-space>
                <a-button type="text" @click="handleBackToModels">
                  <template #icon>
                    <icon-left />
                  </template>
                  {{ $t('cmdb.configRepository.backToModels') }}
                </a-button>
                <a-divider direction="vertical" />
                <span
                  >{{ currentModel?.name }} -
                  {{ $t('cmdb.configRepository.configItems') }}</span
                >
              </a-space>
            </template>

            <!-- 配置项搜索区域 -->
            <div class="search-container">
              <a-row :gutter="16">
                <a-col :span="8">
                  <a-input
                    v-model="itemSearchForm.keyword"
                    :placeholder="
                      $t('cmdb.configRepository.itemList.searchPlaceholder')
                    "
                    allow-clear
                    @press-enter="handleItemSearch"
                  >
                    <template #prefix>
                      <icon-search />
                    </template>
                  </a-input>
                </a-col>
                <a-col :span="6">
                  <a-select
                    v-model="itemSearchForm.status"
                    :placeholder="
                      $t('cmdb.configRepository.itemList.selectStatus')
                    "
                    allow-clear
                    @change="handleItemSearch"
                  >
                    <a-option value="active">{{
                      $t('cmdb.configRepository.active')
                    }}</a-option>
                    <a-option value="inactive">{{
                      $t('cmdb.configRepository.inactive')
                    }}</a-option>
                    <a-option value="deprecated">{{
                      $t('cmdb.configRepository.deprecated')
                    }}</a-option>
                  </a-select>
                </a-col>
                <a-col :span="6">
                  <a-button type="primary" @click="handleItemSearch">
                    <template #icon>
                      <icon-search />
                    </template>
                    {{ $t('cmdb.configRepository.button') }}
                  </a-button>
                </a-col>
                <a-col :span="4">
                  <a-button @click="handleItemReset">
                    {{ $t('cmdb.configRepository.reset') }}
                  </a-button>
                </a-col>
              </a-row>
            </div>

            <!-- 配置项表格 -->
            <a-table
              :loading="itemLoading"
              :data="itemList"
              :pagination="itemPagination"
              :bordered="false"
              row-key="id"
              @page-change="handleItemPageChange"
              @page-size-change="handleItemPageSizeChange"
            >
              <template #columns>
                <a-table-column
                  :title="$t('cmdb.configRepository.itemList.name')"
                  data-index="name"
                  :width="200"
                >
                  <template #cell="{ record }">
                    <a-link @click="handleItemClick(record.id)">
                      {{ record.name }}
                    </a-link>
                  </template>
                </a-table-column>

                <a-table-column
                  :title="$t('cmdb.configRepository.itemList.ciId')"
                  data-index="ci_id"
                  :width="150"
                />

                <a-table-column
                  :title="$t('cmdb.configRepository.itemList.description')"
                  data-index="description"
                  :ellipsis="true"
                  :tooltip="true"
                />

                <a-table-column
                  :title="$t('cmdb.configRepository.itemList.status')"
                  data-index="status"
                  :width="100"
                  align="center"
                >
                  <template #cell="{ record }">
                    <a-tag :color="getStatusColor(record.status)">
                      {{ $t(`cmdb.configRepository.${record.status}`) }}
                    </a-tag>
                  </template>
                </a-table-column>

                <a-table-column
                  :title="$t('cmdb.configRepository.itemList.createdAt')"
                  data-index="created_at"
                  :width="180"
                  align="center"
                >
                  <template #cell="{ record }">
                    {{ $formatTime(record.created_at) }}
                  </template>
                </a-table-column>

                <a-table-column
                  :title="$t('cmdb.configRepository.itemList.actions')"
                  :width="150"
                  align="center"
                  fixed="right"
                >
                  <template #cell="{ record }">
                    <a-space>
                      <a-button
                        type="text"
                        size="small"
                        @click="handleItemClick(record.id)"
                      >
                        {{ $t('cmdb.configRepository.itemList.view') }}
                      </a-button>
                      <a-button
                        type="text"
                        size="small"
                        @click="handleEditItem(record)"
                      >
                        {{ $t('cmdb.configRepository.itemList.edit') }}
                      </a-button>
                    </a-space>
                  </template>
                </a-table-column>
              </template>
            </a-table>
          </a-card>
        </div>

        <!-- 视图3：配置项详情（动态表单） -->
        <div v-else-if="currentView === 'detail'" class="detail-view">
          <a-card class="general-card">
            <template #title>
              <a-space>
                <a-button type="text" @click="handleBackToItems">
                  <template #icon>
                    <icon-left />
                  </template>
                  {{ $t('cmdb.configRepository.backToItems') }}
                </a-button>
                <a-divider direction="vertical" />
                <span
                  >{{ currentItem?.name }} -
                  {{ $t('cmdb.configRepository.itemDetail') }}</span
                >
              </a-space>
            </template>

            <ConfigItemDetailFinal
              v-if="currentItem"
              :item-id="currentItem.id"
              :model-id="currentModel?.id"
              @back="handleBackToItems"
            />
          </a-card>
        </div>
      </a-layout-content>
    </a-layout>
  </div>
</template>

<script lang="ts" setup>
  import { ref, reactive, onMounted, computed, onUnmounted } from 'vue';
  import { useI18n } from 'vue-i18n';
  import { Message } from '@arco-design/web-vue';

  import useLoading from '@/hooks/loading';
  import { Pagination } from '@/types/global';
  import Breadcrumb from '@/components/breadcrumb/index.vue';
  import {
    queryModels,
    queryConfigurationItems,
    type Model,
    type ConfigurationItem,
  } from '@/api/cmdb/enhanced-model';
  import { getCategoryTree, type ModelCategory } from '@/api/cmdb';

  import ConfigItemDetailFinal from './components/ConfigItemDetailFinal.vue';

  const { setLoading } = useLoading(true);
  const itemLoading = ref(false);
  const { t } = useI18n();

  // 视图状态
  type ViewType = 'models' | 'items' | 'detail';
  const currentView = ref<ViewType>('models');
  const currentModel = ref<Model | null>(null);
  const currentItem = ref<ConfigurationItem | null>(null);

  // 分类树相关数据
  const categorySearchText = ref('');
  const selectedCategoryKeys = ref<number[]>([]);
  const categoryTreeData = ref<ModelCategory[]>([]);

  // 模型搜索表单
  const searchForm = reactive({
    query: '',
    status: '',
  });

  // 配置项搜索表单
  const itemSearchForm = reactive({
    keyword: '',
    status: '',
  });

  // 数据列表
  const modelList = ref<Model[]>([]);
  const itemList = ref<ConfigurationItem[]>([]);

  // 模型分页
  const pagination = reactive<Pagination>({
    current: 1,
    pageSize: 20,
    total: 0,
    showSizeChanger: true,
    showQuickJumper: true,
    showTotal: true,
  });

  // 配置项分页
  const itemPagination = reactive<Pagination>({
    current: 1,
    pageSize: 20,
    total: 0,
    showSizeChanger: true,
    showQuickJumper: true,
    showTotal: true,
  });

  // 面包屑导航
  const breadcrumbItems = computed(() => {
    const items = ['menu.cmdb', 'menu.cmdb.configRepository'];
    if (currentView.value === 'items' && currentModel.value) {
      items.push(currentModel.value.name);
    } else if (currentView.value === 'detail' && currentItem.value) {
      items.push(currentModel.value?.name || '');
      items.push(currentItem.value.name);
    }
    return items;
  });

  // 页面标题
  const getPageTitle = () => {
    const selectedCategory = categoryTreeData.value.find(
      (cat) => cat.id === selectedCategoryKeys.value[0]
    );
    if (selectedCategory) {
      return `${selectedCategory.name} - ${t('configRepository.models')}`;
    }
    return t('configRepository.allModels');
  };

  // 获取模型列表
  const fetchModels = async () => {
    setLoading(true);
    try {
      const params = {
        ...searchForm,
        page: pagination.current,
        size: pagination.pageSize,
        category_id: selectedCategoryKeys.value[0] || undefined,
      };

      const { data } = await queryModels(params);
      modelList.value = data.items;
      pagination.total = data.total;
    } catch (err) {
      console.error('获取模型列表失败:', err);
      Message.error(t('cmdb.configRepository.fetchModelsFailed'));
    } finally {
      setLoading(false);
    }
  };

  // 分类树相关方法
  async function fetchCategoryTree() {
    try {
      const searchText = categorySearchText.value?.trim();
      const searchParams = searchText ? { name: searchText } : undefined;

      const response = await getCategoryTree(searchParams);
      let treeData = Array.isArray(response.data)
        ? response.data
        : response.data?.data || [];

      // 处理数据并添加模型统计
      const processTreeData = (nodes: any[]) => {
        const uniqueNodes = nodes.filter(
          (node, index, self) =>
            index === self.findIndex((n) => n.id === node.id)
        );

        return uniqueNodes.map((node) => ({
          ...node,
          name: node.name || node.category_id || '未命名',
          title: node.name || node.category_id || '未命名',
          key: node.id,
          model_count: node.model_count || 0,
          children: node.children ? processTreeData(node.children) : [],
        }));
      };

      treeData = processTreeData(treeData);
      categoryTreeData.value = treeData;
    } catch (error) {
      console.error('Failed to fetch category tree:', error);
      Message.error(t('cmdb.configRepository.fetchCategoryTreeFailed'));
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

    if (searchTimer) {
      clearTimeout(searchTimer);
    }

    searchTimer = window.setTimeout(() => {
      fetchCategoryTree();
    }, 500);
  }

  function handleCategorySearchClear() {
    categorySearchText.value = '';
    fetchCategoryTree();
  }

  function handleCategorySelect(selectedKeys: number[]) {
    selectedCategoryKeys.value = selectedKeys;
    pagination.current = 1;
    fetchModels();
  }

  // 获取配置项列表
  const fetchItems = async () => {
    if (!currentModel.value) return;

    itemLoading.value = true;
    try {
      const params = {
        model_id: currentModel.value.id,
        ...itemSearchForm,
        page: itemPagination.current,
        size: itemPagination.pageSize,
      };

      const { data } = await queryConfigurationItems(params);
      itemList.value = data.items;
      itemPagination.total = data.total;
    } catch (err) {
      console.error('获取配置项列表失败:', err);
      Message.error(t('cmdb.configRepository.fetchItemsFailed'));
    } finally {
      itemLoading.value = false;
    }
  };

  // 模型搜索处理
  const handleSearch = () => {
    pagination.current = 1;
    fetchModels();
  };

  const handleReset = () => {
    searchForm.query = '';
    searchForm.status = '';
    pagination.current = 1;
    fetchModels();
  };

  // 配置项搜索处理
  const handleItemSearch = () => {
    itemPagination.current = 1;
    fetchItems();
  };

  const handleItemReset = () => {
    itemSearchForm.keyword = '';
    itemSearchForm.status = '';
    itemPagination.current = 1;
    fetchItems();
  };

  // 模型分页处理
  const handlePageChange = (current: number) => {
    pagination.current = current;
    fetchModels();
  };

  const handlePageSizeChange = (pageSize: number) => {
    pagination.pageSize = pageSize;
    pagination.current = 1;
    fetchModels();
  };

  // 配置项分页处理
  const handleItemPageChange = (current: number) => {
    itemPagination.current = current;
    fetchItems();
  };

  const handleItemPageSizeChange = (pageSize: number) => {
    itemPagination.pageSize = pageSize;
    itemPagination.current = 1;
    fetchItems();
  };

  // 模型卡片点击
  const handleModelClick = (model: Model) => {
    currentModel.value = model;
    currentView.value = 'items';
    // 重置配置项搜索和分页
    itemSearchForm.keyword = '';
    itemSearchForm.status = '';
    itemPagination.current = 1;
    fetchItems();
  };

  // 配置项点击
  const handleItemClick = async (itemId: string) => {
    const item = itemList.value.find((i) => i.id === itemId);
    if (!item) return;
    currentItem.value = item;
    currentView.value = 'detail';
  };

  // 编辑配置项
  const handleEditItem = (item: ConfigurationItem) => {
    // 可以打开编辑弹窗或跳转到编辑页面
    console.log('编辑配置项:', item);
  };

  // 返回模型列表
  const handleBackToModels = () => {
    currentView.value = 'models';
    currentModel.value = null;
    currentItem.value = null;
  };

  // 返回配置项列表
  const handleBackToItems = () => {
    currentView.value = 'items';
    currentItem.value = null;
  };

  // 获取状态颜色
  const getStatusColor = (status: string) => {
    const colors = {
      active: 'green',
      inactive: 'orange',
      deprecated: 'red',
    };
    return colors[status as keyof typeof colors] || 'gray';
  };

  onMounted(() => {
    fetchCategoryTree();
    fetchModels();
  });

  onUnmounted(() => {
    if (searchTimer) {
      clearTimeout(searchTimer);
    }
  });
</script>

<style lang="less" scoped>
  .config-repository-final {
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
    align-items: center;
    width: 100%;
    padding: 4px 8px;
    border-radius: 4px;
    transition: background-color 0.2s ease;

    .node-icon {
      margin-right: 8px;
      color: var(--color-text-3);
    }

    .node-title {
      flex: 1;
      font-size: 14px;
      color: var(--color-text-1);
    }

    .node-count {
      font-size: 12px;
      color: var(--color-text-3);
    }
  }

  .tree-node:hover {
    background-color: var(--color-fill-2);
  }

  .empty-category {
    text-align: center;
    padding: 40px 20px;
  }

  .main-content {
    padding: 16px;
  }

  .search-container {
    margin-bottom: 24px;
  }

  .models-grid {
    margin-bottom: 24px;
  }

  .model-card {
    height: 280px;
    cursor: pointer;
    transition: all 0.3s ease;

    &:hover {
      transform: translateY(-2px);
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
    }

    .model-icon {
      display: flex;
      justify-content: center;
      align-items: center;
      height: 80px;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
    }

    .model-stats {
      margin: 16px 0;
      padding: 12px;
      background: var(--color-fill-1);
      border-radius: 6px;
    }

    .model-status {
      display: flex;
      justify-content: center;
      margin-top: 8px;
    }
  }

  .pagination-container {
    display: flex;
    justify-content: center;
    margin-top: 24px;
  }

  .items-view,
  .detail-view {
    .general-card {
      min-height: calc(100vh - 200px);
    }
  }
</style>
