<template>
  <div class="config-item-list">
    <!-- 搜索区域 -->
    <div class="search-header">
      <a-row :gutter="16">
        <a-col :span="8">
          <a-input
            v-model="searchForm.keyword"
            :placeholder="
              $t('cmdb.configRepository.itemList.searchPlaceholder')
            "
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
            :placeholder="$t('cmdb.configRepository.itemList.selectStatus')"
            allow-clear
            @change="handleSearch"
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
          <a-button type="primary" @click="handleSearch">
            <template #icon>
              <icon-search />
            </template>
            {{ $t('cmdb.configRepository.button') }}
          </a-button>
        </a-col>
        <a-col :span="4">
          <a-button @click="handleReset">
            {{ $t('cmdb.configRepository.reset') }}
          </a-button>
        </a-col>
      </a-row>
    </div>

    <!-- 配置项表格 -->
    <a-table
      :loading="loading"
      :data="itemList"
      :pagination="pagination"
      :bordered="false"
      row-key="id"
      @page-change="handlePageChange"
      @page-size-change="handlePageSizeChange"
    >
      <template #columns>
        <a-table-column
          :title="$t('cmdb.configRepository.itemList.name')"
          data-index="name"
          :width="200"
        >
          <template #cell="{ record }">
            <a-link @click="handleItemClick(record)">
              {{ record.name }}
            </a-link>
          </template>
        </a-table-column>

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
          :title="$t('cmdb.configRepository.itemList.updatedAt')"
          data-index="updated_at"
          :width="180"
          align="center"
        >
          <template #cell="{ record }">
            {{ $formatTime(record.updated_at) }}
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
                @click="handleItemClick(record)"
              >
                {{ $t('cmdb.configRepository.itemList.view') }}
              </a-button>
              <a-button type="text" size="small" @click="handleEdit(record)">
                {{ $t('cmdb.configRepository.itemList.edit') }}
              </a-button>
            </a-space>
          </template>
        </a-table-column>
      </template>
    </a-table>
  </div>
</template>

<script lang="ts" setup>
  import { ref, reactive, onMounted, watch } from 'vue';
  import useLoading from '@/hooks/loading';
  import { Pagination } from '@/types/global';
  import {
    queryConfigurationItems,
    type ConfigurationItem,
  } from '@/api/cmdb/enhanced-model';

  interface Props {
    modelId: string;
    modelName: string;
  }

  const props = defineProps<Props>();
  const emit = defineEmits<{
    (e: 'itemClick', itemId: string): void;
  }>();

  const { loading, setLoading } = useLoading(true);
  // const { t } = useI18n(); // 未使用，移除以消除 lint 警告

  const itemList = ref<ConfigurationItem[]>([]);

  // 搜索表单
  const searchForm = reactive({
    keyword: '',
    status: '',
  });

  // 分页
  const pagination = reactive<Pagination>({
    current: 1,
    pageSize: 20,
    total: 0,
    showSizeChanger: true,
    showQuickJumper: true,
    showTotal: true,
  });

  // 获取配置项列表
  const fetchItemList = async () => {
    try {
      setLoading(true);
      const params = {
        model_id: props.modelId,
        ...searchForm,
        page: pagination.current,
        size: pagination.pageSize,
      };

      const { data } = await queryConfigurationItems(params);
      itemList.value = data.items;
      pagination.total = data.total;
    } catch (err) {
      console.error('获取配置项列表失败:', err);
    } finally {
      setLoading(false);
    }
  };

  // 搜索处理
  const handleSearch = () => {
    pagination.current = 1;
    fetchItemList();
  };

  // 重置搜索
  const handleReset = () => {
    searchForm.keyword = '';
    searchForm.status = '';
    pagination.current = 1;
    fetchItemList();
  };

  // 分页处理
  const handlePageChange = (current: number) => {
    pagination.current = current;
    fetchItemList();
  };

  const handlePageSizeChange = (pageSize: number) => {
    pagination.pageSize = pageSize;
    pagination.current = 1;
    fetchItemList();
  };

  // 配置项点击
  const handleItemClick = (item: ConfigurationItem) => {
    emit('itemClick', item.id);
  };

  // 编辑配置项
  const handleEdit = (item: ConfigurationItem) => {
    // 实现编辑逻辑
    console.log('编辑配置项:', item);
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

  // 监听模型ID变化
  watch(
    () => props.modelId,
    () => {
      if (props.modelId) {
        fetchItemList();
      }
    }
  );

  onMounted(() => {
    if (props.modelId) {
      fetchItemList();
    }
  });
</script>

<style scoped lang="less">
  .config-item-list {
    .search-header {
      margin-bottom: 16px;
      padding: 16px;
      background: #f7f8fa;
      border-radius: 6px;
    }
  }
</style>
