<template>
  <a-modal
    v-model:visible="modalVisible"
    :title="$t('cmdb.expiry.detail')"
    :width="800"
    :footer="false"
    :mask-closable="false"
  >
    <a-spin :loading="loading" style="width: 100%">
      <div v-if="recordData" class="expiry-detail">
        <!-- 基本信息 -->
        <a-descriptions
          :title="$t('cmdb.expiry.basic_info')"
          :column="2"
          bordered
        >
          <a-descriptions-item :label="$t('cmdb.expiry.ci_name')">
            <a-link @click="handleViewCI">{{ recordData.ci_name }}</a-link>
          </a-descriptions-item>
          <a-descriptions-item :label="$t('cmdb.expiry.attribute')">
            {{ recordData.attribute_name }}
          </a-descriptions-item>
          <a-descriptions-item :label="$t('cmdb.expiry.current_value')">
            {{ recordData.current_value }}
          </a-descriptions-item>
          <a-descriptions-item :label="$t('cmdb.expiry.due_date')">
            <span :class="getDueDateClass(recordData.due_date)">
              {{ $formatDate(recordData.due_date) }}
            </span>
          </a-descriptions-item>
          <a-descriptions-item :label="$t('cmdb.expiry.days_remaining')">
            <a-tag :color="getDaysRemainingColor(recordData.days_remaining)">
              {{ getDaysRemainingText(recordData.days_remaining) }}
            </a-tag>
          </a-descriptions-item>
          <a-descriptions-item :label="$t('cmdb.expiry.status')">
            <a-tag :color="getStatusColor(recordData.status)">
              {{ $t(`cmdb.expiry.status.${recordData.status}`) }}
            </a-tag>
          </a-descriptions-item>
          <a-descriptions-item :label="$t('cmdb.expiry.trigger')">
            {{ recordData.trigger_name }}
          </a-descriptions-item>
          <a-descriptions-item :label="$t('cmdb.expiry.detected_time')">
            {{ $formatTime(recordData.detected_time) }}
          </a-descriptions-item>
          <a-descriptions-item
            :label="$t('cmdb.expiry.last_notified')"
            :span="2"
          >
            <span v-if="recordData.last_notified_time">
              {{ $formatTime(recordData.last_notified_time) }}
            </span>
            <span v-else class="text-gray">{{
              $t('cmdb.expiry.never_notified')
            }}</span>
          </a-descriptions-item>
        </a-descriptions>

        <!-- 触发器信息 -->
        <a-divider>{{ $t('cmdb.expiry.trigger_info') }}</a-divider>
        <div v-if="recordData.trigger" class="trigger-info">
          <a-descriptions :column="2" size="small">
            <a-descriptions-item :label="$t('cmdb.trigger.name')">
              {{ recordData.trigger.name }}
            </a-descriptions-item>
            <a-descriptions-item :label="$t('cmdb.trigger.type')">
              <a-tag
                :color="getTriggerTypeColor(recordData.trigger.trigger_type)"
              >
                {{ $t(`cmdb.trigger.type.${recordData.trigger.trigger_type}`) }}
              </a-tag>
            </a-descriptions-item>
            <a-descriptions-item
              :label="$t('cmdb.trigger.description')"
              :span="2"
            >
              {{ recordData.trigger.description || '-' }}
            </a-descriptions-item>
          </a-descriptions>

          <!-- 触发条件 -->
          <div class="trigger-conditions">
            <h4>{{ $t('cmdb.trigger.conditions') }}</h4>
            <div
              v-for="(condition, index) in recordData.trigger.conditions"
              :key="condition.id"
              class="condition-item"
            >
              <a-card
                size="small"
                :title="`${$t('cmdb.trigger.condition')} ${index + 1}`"
              >
                <a-descriptions :column="3" size="small">
                  <a-descriptions-item :label="$t('cmdb.trigger.attribute')">
                    {{ condition.attribute?.name || condition.attribute_id }}
                  </a-descriptions-item>
                  <a-descriptions-item :label="$t('cmdb.trigger.operator')">
                    {{ $t(`cmdb.trigger.operator.${condition.operator}`) }}
                  </a-descriptions-item>
                  <a-descriptions-item :label="$t('cmdb.trigger.value')">
                    {{ condition.value || '-' }}
                  </a-descriptions-item>
                </a-descriptions>
              </a-card>
            </div>
          </div>

          <!-- 触发动作 -->
          <div class="trigger-actions">
            <h4>{{ $t('cmdb.trigger.actions') }}</h4>
            <div
              v-for="(action, index) in recordData.trigger.actions"
              :key="action.id"
              class="action-item"
            >
              <a-card
                size="small"
                :title="`${$t('cmdb.trigger.action')} ${index + 1}`"
              >
                <a-descriptions :column="1" size="small">
                  <a-descriptions-item :label="$t('cmdb.trigger.action_type')">
                    <a-tag>{{
                      $t(`cmdb.trigger.action_type.${action.action_type}`)
                    }}</a-tag>
                  </a-descriptions-item>
                  <a-descriptions-item
                    :label="$t('cmdb.trigger.action_config')"
                  >
                    <div class="action-config-display">
                      <!-- 邮件配置显示 -->
                      <div
                        v-if="action.action_type === 'email'"
                        class="config-content"
                      >
                        <div
                          ><strong
                            >{{ $t('cmdb.trigger.email.recipients') }}:</strong
                          >
                          {{ getActionConfig(action, 'recipients') }}</div
                        >
                        <div
                          ><strong
                            >{{ $t('cmdb.trigger.email.subject') }}:</strong
                          >
                          {{ getActionConfig(action, 'subject') }}</div
                        >
                        <div
                          ><strong
                            >{{ $t('cmdb.trigger.email.body') }}:</strong
                          ></div
                        >
                        <div class="config-body">{{
                          getActionConfig(action, 'body')
                        }}</div>
                      </div>

                      <!-- Webhook配置显示 -->
                      <div
                        v-else-if="action.action_type === 'webhook'"
                        class="config-content"
                      >
                        <div
                          ><strong
                            >{{ $t('cmdb.trigger.webhook.url') }}:</strong
                          >
                          {{ getActionConfig(action, 'url') }}</div
                        >
                        <div
                          ><strong
                            >{{ $t('cmdb.trigger.webhook.method') }}:</strong
                          >
                          {{ getActionConfig(action, 'method') }}</div
                        >
                        <div v-if="getActionConfig(action, 'headers')">
                          <strong
                            >{{ $t('cmdb.trigger.webhook.headers') }}:</strong
                          >
                          <pre class="config-body">{{
                            getActionConfig(action, 'headers')
                          }}</pre>
                        </div>
                      </div>

                      <!-- 通知配置显示 -->
                      <div
                        v-else-if="action.action_type === 'notification'"
                        class="config-content"
                      >
                        <div
                          ><strong
                            >{{
                              $t('cmdb.trigger.notification.title')
                            }}:</strong
                          >
                          {{ getActionConfig(action, 'title') }}</div
                        >
                        <div
                          ><strong
                            >{{
                              $t('cmdb.trigger.notification.message')
                            }}:</strong
                          ></div
                        >
                        <div class="config-body">{{
                          getActionConfig(action, 'message')
                        }}</div>
                      </div>
                    </div>
                  </a-descriptions-item>
                </a-descriptions>
              </a-card>
            </div>
          </div>
        </div>

        <!-- 通知历史 -->
        <a-divider>{{ $t('cmdb.expiry.notification_history') }}</a-divider>
        <div class="notification-history">
          <div class="history-header">
            <a-space>
              <a-button
                type="primary"
                size="small"
                @click="fetchNotificationHistory"
              >
                <template #icon>
                  <icon-refresh />
                </template>
                {{ $t('cmdb.expiry.refresh_history') }}
              </a-button>
              <a-button
                v-permission="['cmdb:expiry:notify']"
                type="outline"
                size="small"
                :disabled="recordData.status === 'resolved'"
                @click="handleNotify"
              >
                <template #icon>
                  <icon-notification />
                </template>
                {{ $t('cmdb.expiry.send_notification') }}
              </a-button>
            </a-space>
          </div>

          <a-table
            :data="notificationHistory"
            :loading="historyLoading"
            :pagination="false"
            size="small"
            :scroll="{ y: 200 }"
          >
            <template #columns>
              <a-table-column
                :title="$t('cmdb.expiry.notification_time')"
                data-index="notification_time"
                :width="180"
              >
                <template #cell="{ record }">
                  {{ $formatTime(record.notification_time) }}
                </template>
              </a-table-column>
              <a-table-column
                :title="$t('cmdb.expiry.notification_type')"
                data-index="notification_type"
                :width="100"
                align="center"
              >
                <template #cell="{ record }">
                  <a-tag>{{
                    $t(`cmdb.trigger.action_type.${record.notification_type}`)
                  }}</a-tag>
                </template>
              </a-table-column>
              <a-table-column
                :title="$t('cmdb.expiry.notification_status')"
                data-index="status"
                :width="100"
                align="center"
              >
                <template #cell="{ record }">
                  <a-tag :color="record.status === 'success' ? 'green' : 'red'">
                    {{ $t(`cmdb.expiry.notification_status.${record.status}`) }}
                  </a-tag>
                </template>
              </a-table-column>
              <a-table-column
                :title="$t('cmdb.expiry.notification_result')"
                data-index="result"
                :ellipsis="true"
                :tooltip="true"
              />
            </template>
          </a-table>
        </div>

        <!-- 操作按钮 -->
        <div class="action-buttons">
          <a-space>
            <a-button
              v-permission="['cmdb:expiry:update']"
              type="primary"
              @click="handleUpdateStatus"
            >
              {{ $t('cmdb.expiry.update_status') }}
            </a-button>
            <a-button @click="modalVisible = false">
              {{ $t('common.close') }}
            </a-button>
          </a-space>
        </div>
      </div>
    </a-spin>
  </a-modal>
</template>

<script lang="ts" setup>
  import { ref, computed, watch } from 'vue';
  import { useI18n } from 'vue-i18n';
  import { Message } from '@arco-design/web-vue';
  import {
    getExpiryRecordDetail,
    getExpiryRecordNotificationHistory,
    notifyExpiryRecord,
    type ExpiryRecord,
    type ExpiryRecordNotification,
  } from '@/api/cmdb/expiry-record';

  interface Props {
    visible: boolean;
    recordId: string;
  }

  interface Emits {
    (e: 'update:visible', visible: boolean): void;
    (e: 'updateStatus'): void;
  }

  const props = withDefaults(defineProps<Props>(), {
    visible: false,
    recordId: '',
  });

  const emit = defineEmits<Emits>();
  const { t } = useI18n();

  const loading = ref(false);
  const historyLoading = ref(false);
  const recordData = ref<ExpiryRecord | null>(null);
  const notificationHistory = ref<ExpiryRecordNotification[]>([]);

  const modalVisible = computed({
    get() {
      return props.visible;
    },
    set(value) {
      emit('update:visible', value);
    },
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

  // 获取触发器类型颜色
  const getTriggerTypeColor = (type: string) => {
    const colors = {
      date_expiry: 'orange',
      value_change: 'blue',
      threshold: 'red',
    };
    return colors[type as keyof typeof colors] || 'gray';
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

  // 获取动作配置值
  const getActionConfig = (action: any, key: string) => {
    try {
      const config =
        typeof action.config === 'string'
          ? JSON.parse(action.config)
          : action.config;
      return config[key] || '-';
    } catch {
      return '-';
    }
  };

  // 获取到期记录详情
  const fetchRecordDetail = async () => {
    if (!props.recordId) return;

    try {
      loading.value = true;
      const { data } = await getExpiryRecordDetail(props.recordId);
      recordData.value = data;
    } catch (err) {
      console.error(err);
      Message.error(t('cmdb.expiry.fetch_detail_failed'));
    } finally {
      loading.value = false;
    }
  };

  // 获取通知历史
  const fetchNotificationHistory = async () => {
    if (!props.recordId) return;

    try {
      historyLoading.value = true;
      const { data } = await getExpiryRecordNotificationHistory(
        props.recordId,
        {
          page: 1,
          size: 50,
        }
      );
      notificationHistory.value = data.items;
    } catch (err) {
      console.error(err);
    } finally {
      historyLoading.value = false;
    }
  };

  // 查看配置项
  const handleViewCI = () => {
    if (recordData.value) {
      // 跳转到配置项详情页面
      // router.push(`/cmdb/configuration-items/${recordData.value.ci_id}`);
      Message.info(t('cmdb.expiry.view_ci_todo'));
    }
  };

  // 发送通知
  const handleNotify = async () => {
    if (!props.recordId) return;

    try {
      loading.value = true;
      await notifyExpiryRecord(props.recordId);
      Message.success(t('cmdb.expiry.notify.success'));
      // 刷新通知历史
      await fetchNotificationHistory();
      // 刷新记录详情
      await fetchRecordDetail();
    } catch (err) {
      console.error(err);
    } finally {
      loading.value = false;
    }
  };

  // 更新状态
  const handleUpdateStatus = () => {
    emit('updateStatus');
  };

  // 监听记录ID变化
  watch(
    () => props.recordId,
    (newId) => {
      if (newId && props.visible) {
        fetchRecordDetail();
        fetchNotificationHistory();
      }
    },
    { immediate: true }
  );

  // 监听弹窗显示状态
  watch(
    () => props.visible,
    (visible) => {
      if (visible && props.recordId) {
        fetchRecordDetail();
        fetchNotificationHistory();
      }
    }
  );
</script>

<style scoped lang="less">
  .expiry-detail {
    .trigger-info {
      .trigger-conditions,
      .trigger-actions {
        margin-top: 16px;

        h4 {
          margin-bottom: 12px;
          font-size: 14px;
          font-weight: 500;
        }

        .condition-item,
        .action-item {
          margin-bottom: 12px;
        }
      }
    }

    .action-config-display {
      .config-content {
        > div {
          margin-bottom: 8px;
          line-height: 1.5;
        }

        .config-body {
          background-color: var(--color-fill-2);
          padding: 8px;
          border-radius: 4px;
          white-space: pre-wrap;
          word-break: break-all;
          font-family: monospace;
          font-size: 12px;
          margin-top: 4px;
        }
      }
    }

    .notification-history {
      .history-header {
        margin-bottom: 12px;
        display: flex;
        justify-content: space-between;
        align-items: center;
      }
    }

    .action-buttons {
      margin-top: 24px;
      text-align: right;
      padding-top: 16px;
      border-top: 1px solid var(--color-border-2);
    }

    .text-gray {
      color: var(--color-text-3);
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
  }
</style>
