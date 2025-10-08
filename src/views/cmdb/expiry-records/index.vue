<template>
  <div class="container">
    <Breadcrumb :items="['menu.cmdb', 'menu.cmdb.expiry_records']" />
    <a-card class="general-card" :title="$t('cmdb.expiry.title')">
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
            <a-form-item field="ci_name" :label="$t('cmdb.expiry.ci_name')">
              <a-input
                v-model="queryForm.ci_name"
                :placeholder="$t('cmdb.expiry.ci_name.placeholder')"
                allow-clear
                style="width: 200px"
                @press-enter="search"
              />
            </a-form-item>
            <a-form-item field="status" :label="$t('cmdb.expiry.status')">
              <a-select
                v-model="queryForm.status"
                :placeholder="$t('cmdb.expiry.status.placeholder')"
                allow-clear
                style="width: 150px"
              >
                <a-option value="pending">{{
                  $t('cmdb.expiry.status.pending')
                }}</a-option>
                <a-option value="notified">{{
                  $t('cmdb.expiry.status.notified')
                }}</a-option>
                <a-option value="expired">{{
                  $t('cmdb.expiry.status.expired')
                }}</a-option>
                <a-option value="resolved">{{
                  $t('cmdb.expiry.status.resolved')
                }}</a-option>
              </a-select>
            </a-form-item>
            <a-form-item field="trigger_id" :label="$t('cmdb.expiry.trigger')">
              <a-select
                v-model="queryForm.trigger_id"
                :placeholder="$t('cmdb.expiry.trigger.placeholder')"
                :loading="triggersLoading"
                allow-clear
                style="width: 200px"
              >
                <a-option
                  v-for="trigger in triggers"
                  :key="trigger.id"
                  :value="trigger.id"
                >
                  {{ trigger.name }}
                </a-option>
              </a-select>
            </a-form-item>
            <a-form-item
              field="due_date_range"
              :label="$t('cmdb.expiry.due_date_range')"
            >
              <a-range-picker
                v-model="queryForm.due_date_range"
                style="width: 300px"
                :placeholder="[
                  $t('cmdb.expiry.start_date'),
                  $t('cmdb.expiry.end_date'),
                ]"
              />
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
              v-permission="['cmdb:expiry:export']"
              @click="handleExport"
            >
              <template #icon>
                <icon-download />
              </template>
              {{ $t('cmdb.expiry.export') }}
            </a-button>
            <a-button
              v-permission="['cmdb:expiry:batch_update']"
              type="outline"
              :disabled="selectedKeys.length === 0"
              @click="handleBatchUpdate"
            >
              <template #icon>
                <icon-edit />
              </template>
              {{ $t('cmdb.expiry.batch_update') }}
            </a-button>
          </a-space>
        </div>
      </div>

      <!-- 统计卡片 -->
      <div class="stats-cards">
        <a-row :gutter="16">
          <a-col :span="6">
            <a-card class="stats-card pending">
              <a-statistic
                :title="$t('cmdb.expiry.stats.pending')"
                :value="stats.pending"
                :value-style="{ color: '#f53f3f' }"
              >
                <template #prefix>
                  <icon-clock-circle />
                </template>
              </a-statistic>
            </a-card>
          </a-col>
          <a-col :span="6">
            <a-card class="stats-card notified">
              <a-statistic
                :title="$t('cmdb.expiry.stats.notified')"
                :value="stats.notified"
                :value-style="{ color: '#ff7d00' }"
              >
                <template #prefix>
                  <icon-notification />
                </template>
              </a-statistic>
            </a-card>
          </a-col>
          <a-col :span="6">
            <a-card class="stats-card expired">
              <a-statistic
                :title="$t('cmdb.expiry.stats.expired')"
                :value="stats.expired"
                :value-style="{ color: '#722ed1' }"
              >
                <template #prefix>
                  <icon-exclamation-circle />
                </template>
              </a-statistic>
            </a-card>
          </a-col>
          <a-col :span="6">
            <a-card class="stats-card resolved">
              <a-statistic
                :title="$t('cmdb.expiry.stats.resolved')"
                :value="stats.resolved"
                :value-style="{ color: '#00b42a' }"
              >
                <template #prefix>
                  <icon-check-circle />
                </template>
              </a-statistic>
            </a-card>
          </a-col>
        </a-row>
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
        :row-selection="rowSelection"
        @page-change="onPageChange"
        @page-size-change="onPageSizeChange"
      >
        <template #columns>
          <a-table-column
            :title="$t('cmdb.expiry.ci_name')"
            data-index="ci_name"
            :sortable="{
              sortDirections: ['ascend', 'descend'],
            }"
          >
            <template #cell="{ record }">
              <a-link @click="handleViewCI(record)">{{
                record.ci_name
              }}</a-link>
            </template>
          </a-table-column>
          <a-table-column
            :title="$t('cmdb.expiry.attribute')"
            data-index="attribute_name"
          />
          <a-table-column
            :title="$t('cmdb.expiry.current_value')"
            data-index="current_value"
            :ellipsis="true"
            :tooltip="true"
          />
          <a-table-column
            :title="$t('cmdb.expiry.due_date')"
            data-index="due_date"
            align="center"
            :sortable="{
              sortDirections: ['ascend', 'descend'],
            }"
          >
            <template #cell="{ record }">
              <span :class="getDueDateClass(record.due_date)">
                {{ $formatDate(record.due_date) }}
              </span>
            </template>
          </a-table-column>
          <a-table-column
            :title="$t('cmdb.expiry.days_remaining')"
            data-index="days_remaining"
            align="center"
            :sortable="{
              sortDirections: ['ascend', 'descend'],
            }"
          >
            <template #cell="{ record }">
              <a-tag :color="getDaysRemainingColor(record.days_remaining)">
                {{ getDaysRemainingText(record.days_remaining) }}
              </a-tag>
            </template>
          </a-table-column>
          <a-table-column
            :title="$t('cmdb.expiry.status')"
            data-index="status"
            align="center"
          >
            <template #cell="{ record }">
              <a-tag :color="getStatusColor(record.status)">
                {{ $t(`cmdb.expiry.status.${record.status}`) }}
              </a-tag>
            </template>
          </a-table-column>
          <a-table-column
            :title="$t('cmdb.expiry.trigger')"
            data-index="trigger_name"
          />
          <a-table-column
            :title="$t('cmdb.expiry.detected_time')"
            data-index="detected_time"
            align="center"
          >
            <template #cell="{ record }">
              {{ $formatTime(record.detected_time) }}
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
                  v-permission="['cmdb:expiry:view']"
                  type="text"
                  size="small"
                  @click="handleView(record)"
                >
                  {{ $t('searchTable.columns.operations.view') }}
                </a-button>
                <a-button
                  v-permission="['cmdb:expiry:update']"
                  type="text"
                  size="small"
                  @click="handleUpdateStatus(record)"
                >
                  {{ $t('cmdb.expiry.update_status') }}
                </a-button>
                <a-button
                  v-permission="['cmdb:expiry:notify']"
                  type="text"
                  size="small"
                  :disabled="record.status === 'resolved'"
                  @click="handleNotify(record)"
                >
                  {{ $t('cmdb.expiry.notify') }}
                </a-button>
                <a-popconfirm
                  :content="$t('searchTable.columns.operations.delete.confirm')"
                  @ok="handleDelete(record)"
                >
                  <a-button
                    v-permission="['cmdb:expiry:delete']"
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

    <!-- 到期记录详情弹窗 -->
    <ExpiryRecordDetail
      v-model:visible="detailVisible"
      :record-id="selectedRecordId"
    />

    <!-- 状态更新弹窗 -->
    <StatusUpdateModal
      v-model:visible="statusUpdateVisible"
      :record-data="selectedRecord"
      @success="handleStatusUpdateSuccess"
    />

    <!-- 批量更新弹窗 -->
    <BatchUpdateModal
      v-model:visible="batchUpdateVisible"
      :selected-ids="selectedKeys"
      @success="handleBatchUpdateSuccess"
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
    queryExpiryRecords,
    getExpiryRecordStats,
    deleteExpiryRecord,
    notifyExpiryRecord,
    exportExpiryRecords,
    type ExpiryRecord,
    type ExpiryRecordParams,
    type ExpiryRecordStats,
  } from '@/api/cmdb/expiry-record';
  import { queryTriggers } from '@/api/cmdb/trigger';
  import ExpiryRecordDetail from './components/ExpiryRecordDetail.vue';
  import StatusUpdateModal from './components/StatusUpdateModal.vue';
  import BatchUpdateModal from './components/BatchUpdateModal.vue';

  const { loading, setLoading } = useLoading(true);
  const { t } = useI18n();
  const appStore = useAppStore();

  const renderData = ref<ExpiryRecord[]>([]);
  const detailVisible = ref(false);
  const statusUpdateVisible = ref(false);
  const batchUpdateVisible = ref(false);
  const selectedRecordId = ref('');
  const selectedRecord = ref({});
  const selectedKeys = ref<string[]>([]);
  const triggersLoading = ref(false);
  const triggers = ref([]);
  const stats = ref<ExpiryRecordStats>({
    pending: 0,
    notified: 0,
    expired: 0,
    resolved: 0,
  });

  const size = computed(() => appStore.size);

  // 查询表单
  const queryForm = reactive<ExpiryRecordParams>({
    ci_name: '',
    status: '',
    trigger_id: '',
    due_date_range: [],
  });

  // 分页
  const basePagination: Pagination = {
    current: 1,
    pageSize: 20,
  };
  const pagination = reactive({
    ...basePagination,
  });

  // 行选择
  const rowSelection = reactive({
    type: 'checkbox',
    showCheckedAll: true,
    onlyCurrent: false,
  });

  // 获取状态颜色
  const getStatusColor = (status: string) => {
    const colors = {
      pending: 'red',
      notified: 'orange',
      expired: 'purple',
      resolved: 'green',
    };
    return colors[status as keyof typeof colors] || 'gray';
  };

  // 获取剩余天数颜色
  const getDaysRemainingColor = (days: number) => {
    if (days < 0) return 'red';
    if (days <= 7) return 'orange';
    if (days <= 30) return 'gold';
    return 'green';
  };

  // 获取剩余天数文本
  const getDaysRemainingText = (days: number) => {
    if (days < 0) return t('cmdb.expiry.overdue', { days: Math.abs(days) });
    if (days === 0) return t('cmdb.expiry.today');
    return t('cmdb.expiry.days_left', { days });
  };

  // 获取到期日期样式
  const getDueDateClass = (dueDate: string) => {
    const today = new Date();
    const due = new Date(dueDate);
    const diffTime = due.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays < 0) return 'text-red';
    if (diffDays <= 7) return 'text-orange';
    if (diffDays <= 30) return 'text-gold';
    return '';
  };

  // 获取数据
  const fetchData = async (
    params: ExpiryRecordParams = { ...queryForm },
    current = 1,
    pageSize = 20
  ) => {
    setLoading(true);
    try {
      // 处理日期范围
      const searchParams = { ...params };
      if (params.due_date_range && params.due_date_range.length === 2) {
        const startDate = params.due_date_range[0];
        const endDate = params.due_date_range[1];
        searchParams.startDate = startDate;
        searchParams.endDate = endDate;
        delete searchParams.due_date_range;
      }

      const { data } = await queryExpiryRecords({
        ...searchParams,
        page: current,
        size: pageSize,
      });
      renderData.value = data.items;
      pagination.current = current;
      pagination.total = data.total;
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // 获取统计数据
  const fetchStats = async () => {
    try {
      const { data } = await getExpiryRecordStats();
      stats.value = data;
    } catch (err) {
      console.error(err);
    }
  };

  // 获取触发器列表
  const fetchTriggers = async () => {
    try {
      triggersLoading.value = true;
      const { data } = await queryTriggers({ page: 1, size: 1000 });
      triggers.value = data.items;
    } catch (err) {
      console.error(err);
    } finally {
      triggersLoading.value = false;
    }
  };

  // 搜索
  const search = () => {
    fetchData(queryForm, 1);
  };

  // 重置
  const reset = () => {
    queryForm.ci_name = '';
    queryForm.status = '';
    queryForm.trigger_id = '';
    queryForm.due_date_range = [];
    fetchData();
  };

  // 分页变化
  const onPageChange = (current: number) => {
    fetchData(queryForm, current, pagination.pageSize);
  };

  const onPageSizeChange = (pageSize: number) => {
    fetchData(queryForm, 1, pageSize);
  };

  // 查看详情
  const handleView = (record: ExpiryRecord) => {
    selectedRecordId.value = record.id;
    detailVisible.value = true;
  };

  // 查看配置项
  const handleViewCI = () => {
    // 跳转到配置项详情页面
    // router.push(`/cmdb/configuration-items/${record.ci_id}`);
    Message.info(t('cmdb.expiry.view_ci_todo'));
  };

  // 更新状态
  const handleUpdateStatus = (record: ExpiryRecord) => {
    selectedRecord.value = record;
    statusUpdateVisible.value = true;
  };

  // 通知
  const handleNotify = async (record: ExpiryRecord) => {
    try {
      setLoading(true);
      await notifyExpiryRecord(record.id);
      Message.success(t('cmdb.expiry.notify.success'));
      fetchData();
      fetchStats();
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // 删除
  const handleDelete = async (record: ExpiryRecord) => {
    try {
      await deleteExpiryRecord(record.id);
      Message.success(t('searchTable.operation.success'));
      fetchData();
      fetchStats();
    } catch (err) {
      console.error(err);
    }
  };

  // 导出
  const handleExport = async () => {
    try {
      setLoading(true);
      const searchParams = { ...queryForm };
      if (queryForm.due_date_range && queryForm.due_date_range.length === 2) {
        const [startDate, endDate] = queryForm.due_date_range;
        searchParams.startDate = startDate;
        searchParams.endDate = endDate;
        delete searchParams.due_date_range;
      }

      const response = await exportExpiryRecords(searchParams);

      // 创建下载链接
      const blob = new Blob([response.data], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `expiry_records_${new Date().getTime()}.xlsx`;
      link.click();
      window.URL.revokeObjectURL(url);

      Message.success(t('cmdb.expiry.export.success'));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // 批量更新
  const handleBatchUpdate = () => {
    batchUpdateVisible.value = true;
  };

  // 状态更新成功
  const handleStatusUpdateSuccess = () => {
    fetchData();
    fetchStats();
  };

  // 批量更新成功
  const handleBatchUpdateSuccess = () => {
    selectedKeys.value = [];
    fetchData();
    fetchStats();
  };

  onMounted(() => {
    fetchData();
    fetchStats();
    fetchTriggers();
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

  .stats-cards {
    margin-bottom: 16px;

    .stats-card {
      text-align: center;

      &.pending {
        border-left: 4px solid #f53f3f;
      }

      &.notified {
        border-left: 4px solid #ff7d00;
      }

      &.expired {
        border-left: 4px solid #722ed1;
      }

      &.resolved {
        border-left: 4px solid #00b42a;
      }
    }
  }

  .text-red {
    color: #f53f3f;
    font-weight: 500;
  }

  .text-orange {
    color: #ff7d00;
    font-weight: 500;
  }

  .text-gold {
    color: #f7ba1e;
    font-weight: 500;
  }
</style>
