<template>
  <div class="container">
    <Breadcrumb :items="['menu.dictionary', 'menu.dictionary.management']" />
    <a-card class="general-card" :title="$t('dictionary.management.title')">
      <template #extra>
        <a-space>
          <a-button type="primary" @click="handleCreateCategory">
            <template #icon>
              <icon-plus />
            </template>
            {{ $t('dictionary.category.create') }}
          </a-button>
          <a-button type="primary" @click="handleCreateDictionary">
            <template #icon>
              <icon-plus />
            </template>
            {{ $t('dictionary.create') }}
          </a-button>
        </a-space>
      </template>

      <a-row :gutter="16">
        <!-- 左侧分类树 -->
        <a-col :span="6">
          <a-card :title="$t('dictionary.category.title')" :bordered="false">
            <a-tree
              v-model:selected-keys="selectedCategoryKeys"
              :data="categoryTreeData"
              :show-line="true"
              @select="handleCategorySelect"
            >
              <template #title="nodeData">
                <a-dropdown :trigger="['contextmenu']">
                  <span>{{ nodeData.title }}</span>
                  <template #content>
                    <a-doption @click="handleEditCategory(nodeData)">
                      <icon-edit />
                      {{ $t('common.edit') }}
                    </a-doption>
                    <a-doption @click="handleDeleteCategory(nodeData)">
                      <icon-delete />
                      {{ $t('common.delete') }}
                    </a-doption>
                  </template>
                </a-dropdown>
              </template>
            </a-tree>
          </a-card>
        </a-col>

        <!-- 右侧字典列表 -->
        <a-col :span="18">
          <a-card :title="$t('dictionary.list.title')" :bordered="false">
            <!-- 搜索栏 -->
            <a-row class="search-row">
              <a-col :span="24">
                <a-form
                  :model="searchForm"
                  layout="inline"
                  @submit="handleSearch"
                >
                  <a-form-item field="keyword" :label="$t('common.keyword')">
                    <a-input
                      v-model="searchForm.keyword"
                      :placeholder="$t('dictionary.search.placeholder')"
                      allow-clear
                    />
                  </a-form-item>
                  <a-form-item field="is_active" :label="$t('common.status')">
                    <a-select
                      v-model="searchForm.is_active"
                      :placeholder="$t('common.all')"
                      allow-clear
                    >
                      <a-option :value="true">{{
                        $t('common.active')
                      }}</a-option>
                      <a-option :value="false">{{
                        $t('common.inactive')
                      }}</a-option>
                    </a-select>
                  </a-form-item>
                  <a-form-item>
                    <a-button type="primary" html-type="submit">
                      <template #icon>
                        <icon-search />
                      </template>
                      {{ $t('common.search') }}
                    </a-button>
                    <a-button @click="handleReset">
                      {{ $t('common.reset') }}
                    </a-button>
                  </a-form-item>
                </a-form>
              </a-col>
            </a-row>

            <!-- 字典表格 -->
            <a-table
              row-key="id"
              :loading="loading"
              :pagination="pagination"
              :data="dictionaryList"
              :bordered="false"
              @page-change="handlePageChange"
            >
              <template #columns>
                <a-table-column
                  :title="$t('dictionary.fields.name')"
                  data-index="name"
                />
                <a-table-column
                  :title="$t('dictionary.fields.code')"
                  data-index="code"
                />
                <a-table-column
                  :title="$t('dictionary.fields.description')"
                  data-index="description"
                />
                <a-table-column
                  :title="$t('dictionary.fields.sort_order')"
                  data-index="sort_order"
                />
                <a-table-column
                  :title="$t('common.status')"
                  data-index="is_active"
                >
                  <template #cell="{ record }">
                    <a-tag :color="record.is_active ? 'green' : 'red'">
                      {{
                        record.is_active
                          ? $t('common.active')
                          : $t('common.inactive')
                      }}
                    </a-tag>
                  </template>
                </a-table-column>
                <a-table-column
                  :title="$t('dictionary.fields.is_system')"
                  data-index="is_system"
                >
                  <template #cell="{ record }">
                    <a-tag v-if="record.is_system" color="blue">
                      {{ $t('dictionary.system') }}
                    </a-tag>
                  </template>
                </a-table-column>
                <a-table-column
                  :title="$t('common.createTime')"
                  data-index="created_at"
                >
                  <template #cell="{ record }">
                    {{ $d(new Date(record.created_at), 'long') }}
                  </template>
                </a-table-column>
                <a-table-column
                  :title="$t('common.operations')"
                  data-index="operations"
                >
                  <template #cell="{ record }">
                    <a-button
                      type="text"
                      size="small"
                      @click="handleViewItems(record)"
                    >
                      {{ $t('dictionary.items.manage') }}
                    </a-button>
                    <a-button
                      type="text"
                      size="small"
                      @click="handleEditDictionary(record)"
                    >
                      {{ $t('common.edit') }}
                    </a-button>
                    <a-button
                      v-if="!record.is_system"
                      type="text"
                      size="small"
                      status="danger"
                      @click="handleDeleteDictionary(record)"
                    >
                      {{ $t('common.delete') }}
                    </a-button>
                  </template>
                </a-table-column>
              </template>
            </a-table>
          </a-card>
        </a-col>
      </a-row>
    </a-card>

    <!-- 分类表单弹窗 -->
    <CategoryForm
      v-model:visible="categoryFormVisible"
      :form-data="categoryFormData"
      @success="handleCategoryFormSuccess"
    />

    <!-- 字典表单弹窗 -->
    <DictionaryForm
      v-model:visible="dictionaryFormVisible"
      :form-data="dictionaryFormData"
      :categories="categories"
      @success="handleDictionaryFormSuccess"
    />

    <!-- 字典项管理弹窗 -->
    <DictionaryItemsModal
      v-model:visible="itemsModalVisible"
      :dictionary="selectedDictionary"
      @success="handleItemsSuccess"
    />
  </div>
</template>

<script lang="ts" setup>
  import { ref, reactive, onMounted, computed } from 'vue';
  import { useI18n } from 'vue-i18n';
  import { Message, Modal } from '@arco-design/web-vue';
  import { dictionaryCategoryApi, dictionaryApi } from '@/api/dictionary';
  import type { DictionaryCategory, Dictionary } from '@/api/dictionary';
  import CategoryForm from './components/CategoryForm.vue';
  import DictionaryForm from './components/DictionaryForm.vue';
  import DictionaryItemsModal from './components/DictionaryItemsModal.vue';

  const { t } = useI18n();

  // 响应式数据
  const loading = ref(false);
  const categories = ref<DictionaryCategory[]>([]);
  const dictionaryList = ref<Dictionary[]>([]);
  const selectedCategoryKeys = ref<string[]>([]);
  const selectedCategoryId = ref<number | null>(null);

  // 搜索表单
  const searchForm = reactive({
    keyword: '',
    is_active: undefined as boolean | undefined,
  });

  // 分页
  const pagination = reactive({
    current: 1,
    pageSize: 10,
    total: 0,
    showTotal: true,
    showPageSize: true,
  });

  // 表单弹窗
  const categoryFormVisible = ref(false);
  const categoryFormData = ref<Partial<DictionaryCategory>>({});
  const dictionaryFormVisible = ref(false);
  const dictionaryFormData = ref<Partial<Dictionary>>({});
  const itemsModalVisible = ref(false);
  const selectedDictionary = ref<Dictionary | null>(null);

  // 计算属性
  const categoryTreeData = computed(() => {
    return categories.value.map((category) => ({
      key: category.id.toString(),
      title: category.name,
      ...category,
    }));
  });

  // 方法
  const fetchCategories = async () => {
    try {
      const response = await dictionaryCategoryApi.getCategories({
        is_active: true,
      });
      categories.value = response.data;
    } catch (error) {
      // Handle error silently
    }
  };

  const fetchDictionaries = async () => {
    try {
      loading.value = true;
      const params = {
        skip: (pagination.current - 1) * pagination.pageSize,
        limit: pagination.pageSize,
        category_id: selectedCategoryId.value || undefined,
        keyword: searchForm.keyword || undefined,
        is_active: searchForm.is_active,
      };

      const response = await dictionaryApi.getDictionaries(params);
      dictionaryList.value = response.data;
      // 注意：这里需要后端返回总数，暂时使用数据长度
      pagination.total = response.data.length;
    } catch (error) {
      // Handle error silently
    } finally {
      loading.value = false;
    }
  };

  const handleCategorySelect = (selectedKeys: string[]) => {
    if (selectedKeys.length > 0) {
      selectedCategoryId.value = parseInt(selectedKeys[0], 10);
    } else {
      selectedCategoryId.value = null;
    }
    pagination.current = 1;
    fetchDictionaries();
  };

  const handleSearch = () => {
    pagination.current = 1;
    fetchDictionaries();
  };

  const handleReset = () => {
    searchForm.keyword = '';
    searchForm.is_active = undefined;
    pagination.current = 1;
    fetchDictionaries();
  };

  const handlePageChange = (page: number) => {
    pagination.current = page;
    fetchDictionaries();
  };

  // 分类操作
  const handleCreateCategory = () => {
    categoryFormData.value = {};
    categoryFormVisible.value = true;
  };

  const handleEditCategory = (category: DictionaryCategory) => {
    categoryFormData.value = { ...category };
    categoryFormVisible.value = true;
  };

  const handleDeleteCategory = (category: DictionaryCategory) => {
    Modal.confirm({
      title: t('common.deleteConfirm'),
      content: t('dictionary.category.deleteConfirm', { name: category.name }),
      onOk: async () => {
        try {
          await dictionaryCategoryApi.deleteCategory(category.id);
          Message.success(t('common.deleteSuccess'));
          fetchCategories();
          if (selectedCategoryId.value === category.id) {
            selectedCategoryId.value = null;
            selectedCategoryKeys.value = [];
            fetchDictionaries();
          }
        } catch (error) {
          // Handle error silently
        }
      },
    });
  };

  const handleCategoryFormSuccess = () => {
    fetchCategories();
  };

  // 字典操作
  const handleCreateDictionary = () => {
    dictionaryFormData.value = {
      category_id: selectedCategoryId.value || undefined,
    };
    dictionaryFormVisible.value = true;
  };

  const handleEditDictionary = (dictionary: Dictionary) => {
    dictionaryFormData.value = { ...dictionary };
    dictionaryFormVisible.value = true;
  };

  const handleDeleteDictionary = (dictionary: Dictionary) => {
    Modal.confirm({
      title: t('common.deleteConfirm'),
      content: t('dictionary.deleteConfirm', { name: dictionary.name }),
      onOk: async () => {
        try {
          await dictionaryApi.deleteDictionary(dictionary.id);
          Message.success(t('common.deleteSuccess'));
          fetchDictionaries();
        } catch (error) {
          // Handle error silently
        }
      },
    });
  };

  const handleDictionaryFormSuccess = () => {
    fetchDictionaries();
  };

  // 字典项操作
  const handleViewItems = (dictionary: Dictionary) => {
    selectedDictionary.value = dictionary;
    itemsModalVisible.value = true;
  };

  const handleItemsSuccess = () => {
    // 字典项更新成功后的处理
  };

  // 生命周期
  onMounted(() => {
    fetchCategories();
    fetchDictionaries();
  });
</script>

<style lang="less" scoped>
  .container {
    padding: 0 20px 20px 20px;
  }

  .search-row {
    margin-bottom: 16px;
  }
</style>
