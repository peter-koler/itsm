<template>
  <div class="container">
    <Breadcrumb :items="['menu.cmdb', 'menu.cmdb.triggers']" />
    <a-card class="general-card" :title="$t('cmdb.trigger.title')">
      <!-- 搜索区域 -->
      <div class="header">
        <div class="header-query">
          <a-form
            ref="queryRef"
            :model="queryForm"
            layout="inline"
            label-align="left"
            auto-label-width
          >
            <a-form-item field="name" :label="$t('cmdb.trigger.name')">
              <a-input
                v-model="queryForm.name"
                :placeholder="$t('cmdb.trigger.name.placeholder')"
                allow-clear
                style="width: 200px"
                @press-enter="search"
              />
            </a-form-item>
            <a-form-item field="status" :label="$t('cmdb.trigger.status')">
              <a-select
                v-model="queryForm.status"
                :placeholder="$t('cmdb.trigger.status.placeholder')"
                allow-clear
                style="width: 150px"
              >
                <a-option :value="true">{{
                  $t('cmdb.trigger.status.active')
                }}</a-option>
                <a-option :value="false">{{
                  $t('cmdb.trigger.status.inactive')
                }}</a-option>
              </a-select>
            </a-form-item>
            <a-form-item field="trigger_type" :label="$t('cmdb.trigger.type')">
              <a-select
                v-model="queryForm.trigger_type"
                :placeholder="$t('cmdb.trigger.type.placeholder')"
                allow-clear
                style="width: 150px"
              >
                <a-option value="date_expiry">{{
                  $t('cmdb.trigger.type.date_expiry')
                }}</a-option>
                <a-option value="value_change">{{
                  $t('cmdb.trigger.type.value_change')
                }}</a-option>
                <a-option value="threshold">{{
                  $t('cmdb.trigger.type.threshold')
                }}</a-option>
              </a-select>
            </a-form-item>
          </a-form>
        </div>
        <div class="header-button">
          <a-space>
            <a-button type="primary" @click="search">
              <template #icon>
                <icon-search />
              </template>
              {{ $t('searchTable.form.search') }}
            </a-button>
            <a-button @click="reset">
              <template #icon>
                <icon-refresh />
              </template>
              {{ $t('searchTable.form.reset') }}
            </a-button>
            <a-button
              v-permission="['cmdb:trigger:create']"
              type="primary"
              @click="handleAdd"
            >
              <template #icon>
                <icon-plus />
              </template>
              {{ $t('cmdb.trigger.create') }}
            </a-button>
          </a-space>
        </div>
      </div>

      <!-- 表格区域 -->
      <a-table
        ref="tableRef"
        row-key="id"
        :loading="loading"
        :pagination="pagination"
        :data="renderData"
        :bordered="false"
        :size="size"
        @page-change="onPageChange"
        @page-size-change="onPageSizeChange"
      >
        <template #columns>
          <a-table-column
            :title="$t('cmdb.trigger.name')"
            data-index="name"
            :sortable="{
              sortDirections: ['ascend', 'descend'],
            }"
          >
            <template #cell="{ record }">
              <a-link @click="handleView(record)">{{ record.name }}</a-link>
            </template>
          </a-table-column>
          <a-table-column
            :title="$t('cmdb.trigger.description')"
            data-index="description"
            :ellipsis="true"
            :tooltip="true"
          />
          <a-table-column
            :title="$t('cmdb.trigger.type')"
            data-index="trigger_type"
            align="center"
          >
            <template #cell="{ record }">
              <a-tag :color="getTriggerTypeColor(record.trigger_type)">
                {{ $t(`cmdb.trigger.type.${record.trigger_type}`) }}
              </a-tag>
            </template>
          </a-table-column>
          <a-table-column
            :title="$t('cmdb.trigger.status')"
            data-index="is_active"
            align="center"
          >
            <template #cell="{ record }">
              <a-switch
                v-model="record.is_active"
                :disabled="!$hasPermission(['cmdb:trigger:update'])"
                @change="handleStatusChange(record)"
              />
            </template>
          </a-table-column>
          <a-table-column
            :title="$t('cmdb.trigger.last_execution')"
            data-index="last_execution_time"
            align="center"
          >
            <template #cell="{ record }">
              <span v-if="record.last_execution_time">
                {{ $formatTime(record.last_execution_time) }}
              </span>
              <span v-else class="text-gray">{{
                $t('cmdb.trigger.never_executed')
              }}</span>
            </template>
          </a-table-column>
          <a-table-column
            :title="$t('searchTable.columns.operations')"
            data-index="operations"
            fixed="right"
            :width="200"
          >
            <template #cell="{ record }">
              <a-space>
                <a-button
                  v-permission="['cmdb:trigger:view']"
                  type="text"
                  size="small"
                  @click="handleView(record)"
                >
                  {{ $t('searchTable.columns.operations.view') }}
                </a-button>
                <a-button
                  v-permission="['cmdb:trigger:update']"
                  type="text"
                  size="small"
                  @click="handleEdit(record)"
                >
                  {{ $t('searchTable.columns.operations.edit') }}
                </a-button>
                <a-button
                  v-permission="['cmdb:trigger:execute']"
                  type="text"
                  size="small"
                  @click="handleExecute(record)"
                >
                  {{ $t('cmdb.trigger.execute') }}
                </a-button>
                <a-popconfirm
                  :content="$t('searchTable.columns.operations.delete.confirm')"
                  @ok="handleDelete(record)"
                >
                  <a-button
                    v-permission="['cmdb:trigger:delete']"
                    type="text"
                    size="small"
                    status="danger"
                  >
                    {{ $t('searchTable.columns.operations.delete') }}
                  </a-button>
                </a-popconfirm>
              </a-space>
            </template>
          </a-table-column>
        </template>
      </a-table>
    </a-card>

    <!-- 触发器表单弹窗 -->
    <TriggerForm
      v-model:visible="formVisible"
      :form-data="formData"
      :is-edit="isEdit"
      @success="handleFormSuccess"
    />

    <!-- 触发器详情弹窗 -->
    <TriggerDetail
      v-model:visible="detailVisible"
      :trigger-id="selectedTriggerId"
    />
  </div>
</template>

<script lang="ts" setup>
  import { computed, ref, reactive, onMounted } from 'vue';
  import { useI18n } from 'vue-i18n';
  import { Message } from '@arco-design/web-vue';
  import useLoading from '@/hooks/loading';
  import { Pagination } from '@/types/global';
  import { useAppStore } from '@/store';
  import {
    queryTriggers,
    deleteTrigger,
    updateTriggerStatus,
    executeTrigger,
    type TriggerRecord,
    type TriggerParams,
  } from '@/api/cmdb/trigger';
  import TriggerForm from './components/TriggerForm.vue';
  import TriggerDetail from './components/TriggerDetail.vue';

  const { loading, setLoading } = useLoading(true);
  const { t } = useI18n();
  const appStore = useAppStore();

  const renderData = ref<TriggerRecord[]>([]);
  const formVisible = ref(false);
  const detailVisible = ref(false);
  const isEdit = ref(false);
  const formData = ref({});
  const selectedTriggerId = ref('');

  const size = computed(() => appStore.size);

  // 查询表单
  const queryForm = reactive<TriggerParams>({
    name: '',
    status: undefined,
    trigger_type: '',
  });

  // 分页
  const basePagination: Pagination = {
    current: 1,
    pageSize: 20,
  };
  const pagination = reactive({
    ...basePagination,
  });

  // 获取触发器类型颜色
  const getTriggerTypeColor = (type: string) => {
    const colors = {
      date_expiry: 'orange',
      value_change: 'blue',
      threshold: 'red',
    };
    return colors[type as keyof typeof colors] || 'gray';
  };

  // 获取数据
  const fetchData = async (
    params: TriggerParams = { ...queryForm },
    current = 1,
    pageSize = 20
  ) => {
    setLoading(true);
    try {
      const { data } = await queryTriggers({
        ...params,
        page: current,
        size: pageSize,
      });
      renderData.value = data.items;
      pagination.current = current;
      pagination.total = data.total;
    } catch (err) {
      // eslint-disable-next-line no-console
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // 搜索
  const search = () => {
    fetchData(queryForm, 1);
  };

  // 重置
  const reset = () => {
    queryForm.name = '';
    queryForm.status = undefined;
    queryForm.trigger_type = '';
    fetchData();
  };

  // 分页变化
  const onPageChange = (current: number) => {
    fetchData(queryForm, current, pagination.pageSize);
  };

  const onPageSizeChange = (pageSize: number) => {
    fetchData(queryForm, 1, pageSize);
  };

  // 新增
  const handleAdd = () => {
    formData.value = {};
    isEdit.value = false;
    formVisible.value = true;
  };

  // 编辑
  const handleEdit = (record: TriggerRecord) => {
    formData.value = { ...record };
    isEdit.value = true;
    formVisible.value = true;
  };

  // 查看详情
  const handleView = (record: TriggerRecord) => {
    selectedTriggerId.value = record.id;
    detailVisible.value = true;
  };

  // 删除
  const handleDelete = async (record: TriggerRecord) => {
    try {
      await deleteTrigger(record.id);
      Message.success(t('searchTable.operation.success'));
      fetchData();
    } catch (err) {
      // eslint-disable-next-line no-console
      console.error(err);
    }
  };

  // 状态变更
  const handleStatusChange = async (record: TriggerRecord) => {
    try {
      await updateTriggerStatus(record.id, record.is_active);
      Message.success(t('searchTable.operation.success'));
    } catch (err) {
      // eslint-disable-next-line no-console
      console.error(err);
      // 恢复原状态
      record.is_active = !record.is_active;
    }
  };

  // 执行触发器
  const handleExecute = async (record: TriggerRecord) => {
    try {
      setLoading(true);
      await executeTrigger(record.id);
      Message.success(t('cmdb.trigger.execute.success'));
      fetchData();
    } catch (err) {
      // eslint-disable-next-line no-console
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // 表单提交成功
  const handleFormSuccess = () => {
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

  .header-button {
    flex-shrink: 0;
    margin-left: 16px;
  }

  .text-gray {
    color: var(--color-text-3);
  }
</style>
