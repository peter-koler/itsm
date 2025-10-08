<template>
  <div class="container">
    <Breadcrumb :items="['menu.cmdb', 'menu.cmdb.relation_types']" />
    <a-card class="general-card" :title="$t('cmdb.relation_types.title')">
      <!-- 搜索和操作栏 -->
      <div class="header">
        <div class="header-query">
          <a-form
            ref="queryFormRef"
            :model="queryForm"
            layout="inline"
            label-align="left"
            auto-label-width
          >
            <a-form-item field="name" :label="$t('cmdb.relation_types.name')">
              <a-input
                v-model="queryForm.name"
                :placeholder="$t('cmdb.relation_types.name.placeholder')"
                allow-clear
                style="width: 200px"
                @press-enter="search"
              />
            </a-form-item>
            <a-form-item field="code" :label="$t('cmdb.relation_types.code')">
              <a-input
                v-model="queryForm.code"
                :placeholder="$t('cmdb.relation_types.code.placeholder')"
                allow-clear
                style="width: 200px"
                @press-enter="search"
              />
            </a-form-item>
            <a-form-item
              field="is_active"
              :label="$t('cmdb.relation_types.status')"
            >
              <a-select
                v-model="queryForm.is_active"
                :placeholder="$t('cmdb.relation_types.status.placeholder')"
                allow-clear
                style="width: 150px"
              >
                <a-option :value="true">{{
                  $t('cmdb.relation_types.status.active')
                }}</a-option>
                <a-option :value="false">{{
                  $t('cmdb.relation_types.status.inactive')
                }}</a-option>
              </a-select>
            </a-form-item>
            <a-form-item>
              <a-button type="primary" @click="search">
                <template #icon>
                  <icon-search />
                </template>
                {{ $t('common.search') }}
              </a-button>
              <a-button @click="reset">
                <template #icon>
                  <icon-refresh />
                </template>
                {{ $t('common.reset') }}
              </a-button>
            </a-form-item>
          </a-form>
        </div>
        <div class="header-operation">
          <a-button type="primary" @click="handleAdd">
            <template #icon>
              <icon-plus />
            </template>
            {{ $t('cmdb.relation_types.add') }}
          </a-button>
          <a-button @click="handleBatchCreate">
            <template #icon>
              <icon-import />
            </template>
            {{ $t('cmdb.relation_types.batch_create') }}
          </a-button>
        </div>
      </div>

      <!-- 数据表格 -->
      <a-table
        row-key="id"
        :loading="loading"
        :pagination="pagination"
        :data="data"
        :bordered="false"
        @page-change="onPageChange"
        @page-size-change="onPageSizeChange"
      >
        <template #columns>
          <a-table-column
            :title="$t('cmdb.relation_types.name')"
            data-index="name"
            :width="200"
          >
            <template #cell="{ record }">
              <a-link @click="handleView(record)">{{ record.name }}</a-link>
            </template>
          </a-table-column>
          <a-table-column
            :title="$t('cmdb.relation_types.code')"
            data-index="code"
            :width="150"
          />
          <a-table-column
            :title="$t('cmdb.relation_types.description')"
            data-index="description"
            ellipsis
            tooltip
          />
          <a-table-column
            :title="$t('cmdb.relation_types.is_bidirectional')"
            data-index="is_bidirectional"
            :width="120"
            align="center"
          >
            <template #cell="{ record }">
              <a-tag :color="record.is_bidirectional ? 'green' : 'gray'">
                {{
                  record.is_bidirectional ? $t('common.yes') : $t('common.no')
                }}
              </a-tag>
            </template>
          </a-table-column>
          <a-table-column
            :title="$t('cmdb.relation_types.status')"
            data-index="is_active"
            :width="100"
            align="center"
          >
            <template #cell="{ record }">
              <a-tag :color="record.is_active ? 'green' : 'red'">
                {{
                  record.is_active
                    ? $t('cmdb.relation_types.status.active')
                    : $t('cmdb.relation_types.status.inactive')
                }}
              </a-tag>
            </template>
          </a-table-column>
          <a-table-column
            :title="$t('cmdb.relation_types.created_at')"
            data-index="created_at"
            :width="180"
          >
            <template #cell="{ record }">
              {{ $formatDate(record.created_at) }}
            </template>
          </a-table-column>
          <a-table-column
            :title="$t('common.operations')"
            :width="200"
            align="center"
            fixed="right"
          >
            <template #cell="{ record }">
              <a-button type="text" size="small" @click="handleEdit(record)">
                {{ $t('common.edit') }}
              </a-button>
              <a-button
                type="text"
                size="small"
                @click="handleToggleStatus(record)"
              >
                {{
                  record.is_active ? $t('common.disable') : $t('common.enable')
                }}
              </a-button>
              <a-popconfirm
                :content="$t('cmdb.relation_types.delete.confirm')"
                type="warning"
                @ok="handleDelete(record)"
              >
                <a-button type="text" size="small" status="danger">
                  {{ $t('common.delete') }}
                </a-button>
              </a-popconfirm>
            </template>
          </a-table-column>
        </template>
      </a-table>
    </a-card>

    <!-- 新增/编辑弹窗 -->
    <RelationTypeForm
      v-model:visible="formVisible"
      :form-data="formData"
      :is-edit="isEdit"
      @success="handleFormSuccess"
    />

    <!-- 批量创建弹窗 -->
    <BatchCreateModal
      v-model:visible="batchCreateVisible"
      @success="handleBatchCreateSuccess"
    />

    <!-- 详情弹窗 -->
    <RelationTypeDetail
      v-model:visible="detailVisible"
      :relation-type-id="selectedId"
    />
  </div>
</template>

<script lang="ts" setup>
  import { ref, reactive, onMounted } from 'vue';
  import { useI18n } from 'vue-i18n';
  import { Message } from '@arco-design/web-vue';
  import type { FormInstance } from '@arco-design/web-vue/es/form';
  import {
    IconSearch,
    IconRefresh,
    IconPlus,
    IconImport,
  } from '@arco-design/web-vue/es/icon';
  import {
    getRelationTypes,
    deleteRelationType,
    toggleRelationTypeStatus,
    type RelationType,
  } from '@/api/cmdb/relation-type';
  import { usePagination } from '@/hooks/pagination';
  import RelationTypeForm from './components/RelationTypeForm.vue';
  import BatchCreateModal from './components/BatchCreateModal.vue';
  import RelationTypeDetail from './components/RelationTypeDetail.vue';

  const { t } = useI18n();

  // 查询表单
  const queryFormRef = ref<FormInstance>();
  const queryForm = reactive({
    name: '',
    code: '',
    is_active: undefined as boolean | undefined,
  });

  // 数据和分页
  const { pagination, setTotal } = usePagination();
  const data = ref<RelationType[]>([]);
  const loading = ref(false);

  // 表单相关
  const formVisible = ref(false);
  const formData = ref<Partial<RelationType>>({});
  const isEdit = ref(false);

  // 批量创建
  const batchCreateVisible = ref(false);

  // 详情
  const detailVisible = ref(false);
  const selectedId = ref<number>();

  // 获取数据
  const fetchData = async () => {
    try {
      loading.value = true;
      const params = {
        skip: (pagination.current - 1) * pagination.pageSize,
        limit: pagination.pageSize,
        ...queryForm,
      };

      const response = await getRelationTypes(params);
      const result = response.data;
      data.value = result.items || result; // 兼容不同的响应格式

      if (result.total !== undefined) {
        setTotal(result.total);
      }
    } catch (err) {
      // Handle error silently
    } finally {
      loading.value = false;
    }
  };

  // 搜索
  const search = () => {
    pagination.current = 1;
    fetchData();
  };

  // 重置
  const reset = () => {
    queryFormRef.value?.resetFields();
    search();
  };

  // 分页变化
  const onPageChange = (page: number) => {
    pagination.current = page;
    fetchData();
  };

  const onPageSizeChange = (pageSize: number) => {
    pagination.pageSize = pageSize;
    pagination.current = 1;
    fetchData();
  };

  // 新增
  const handleAdd = () => {
    formData.value = {};
    isEdit.value = false;
    formVisible.value = true;
  };

  // 编辑
  const handleEdit = (record: RelationType) => {
    formData.value = { ...record };
    isEdit.value = true;
    formVisible.value = true;
  };

  // 查看详情
  const handleView = (record: RelationType) => {
    selectedId.value = record.id;
    detailVisible.value = true;
  };

  // 切换状态
  const handleToggleStatus = async (record: RelationType) => {
    try {
      await toggleRelationTypeStatus(record.id);
      Message.success(
        record.is_active
          ? t('cmdb.relation_types.disable.success')
          : t('cmdb.relation_types.enable.success')
      );
      fetchData();
    } catch (err) {
      // Handle error silently
    }
  };

  // 删除
  const handleDelete = async (record: RelationType) => {
    try {
      await deleteRelationType(record.id);
      Message.success(t('cmdb.relation_types.delete.success'));
      fetchData();
    } catch (err) {
      // Handle error silently
    }
  };

  // 批量创建
  const handleBatchCreate = () => {
    batchCreateVisible.value = true;
  };

  // 表单成功回调
  const handleFormSuccess = () => {
    fetchData();
  };

  // 批量创建成功回调
  const handleBatchCreateSuccess = () => {
    fetchData();
  };

  onMounted(() => {
    fetchData();
  });
</script>

<style scoped lang="less">
  .container {
    padding: 0 20px 20px 20px;
  }

  .header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 16px;
  }

  .header-query {
    flex: 1;
  }

  .header-operation {
    display: flex;
    gap: 8px;
  }
</style>
