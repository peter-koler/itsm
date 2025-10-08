<template>
  <a-modal
    v-model:visible="modalVisible"
    :title="$t('cmdb.trigger.detail')"
    :width="1000"
    :footer="false"
    :mask-closable="false"
  >
    <a-spin :loading="loading" style="width: 100%">
      <div v-if="triggerData" class="trigger-detail">
        <!-- 基本信息 -->
        <a-descriptions
          :title="$t('cmdb.trigger.basic_info')"
          :column="2"
          bordered
        >
          <a-descriptions-item :label="$t('cmdb.trigger.name')">
            {{ triggerData.name }}
          </a-descriptions-item>
          <a-descriptions-item :label="$t('cmdb.trigger.type')">
            <a-tag :color="getTriggerTypeColor(triggerData.trigger_type)">
              {{ $t(`cmdb.trigger.type.${triggerData.trigger_type}`) }}
            </a-tag>
          </a-descriptions-item>
          <a-descriptions-item :label="$t('cmdb.trigger.status')">
            <a-tag :color="triggerData.is_active ? 'green' : 'red'">
              {{
                triggerData.is_active
                  ? $t('cmdb.trigger.status.active')
                  : $t('cmdb.trigger.status.inactive')
              }}
            </a-tag>
          </a-descriptions-item>
          <a-descriptions-item :label="$t('cmdb.trigger.model')">
            {{ triggerData.model?.name || '-' }}
          </a-descriptions-item>
          <a-descriptions-item
            :label="$t('cmdb.trigger.last_execution')"
            :span="2"
          >
            <span v-if="triggerData.last_execution_time">
              {{ $formatTime(triggerData.last_execution_time) }}
            </span>
            <span v-else class="text-gray">{{
              $t('cmdb.trigger.never_executed')
            }}</span>
          </a-descriptions-item>
          <a-descriptions-item
            :label="$t('cmdb.trigger.description')"
            :span="2"
          >
            {{ triggerData.description || '-' }}
          </a-descriptions-item>
        </a-descriptions>

        <!-- 触发条件 -->
        <a-divider>{{ $t('cmdb.trigger.conditions') }}</a-divider>
        <div class="conditions-section">
          <div
            v-for="(condition, index) in triggerData.conditions"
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

              <!-- 条件组合关系 -->
              <div
                v-if="index < triggerData.conditions.length - 1"
                class="condition-combine"
              >
                <a-tag
                  :color="
                    condition.combine_with_next === 'AND' ? 'blue' : 'orange'
                  "
                >
                  {{
                    $t(
                      `cmdb.trigger.combine.${condition.combine_with_next?.toLowerCase()}`
                    )
                  }}
                </a-tag>
              </div>
            </a-card>
          </div>
        </div>

        <!-- 触发动作 -->
        <a-divider>{{ $t('cmdb.trigger.actions') }}</a-divider>
        <div class="actions-section">
          <div
            v-for="(action, index) in triggerData.actions"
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
                <a-descriptions-item :label="$t('cmdb.trigger.action_config')">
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
                        ><strong>{{ $t('cmdb.trigger.webhook.url') }}:</strong>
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
                          >{{ $t('cmdb.trigger.notification.title') }}:</strong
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

        <!-- 执行日志 -->
        <a-divider>{{ $t('cmdb.trigger.execution_logs') }}</a-divider>
        <div class="logs-section">
          <div class="logs-header">
            <a-space>
              <a-button type="primary" size="small" @click="fetchExecutionLogs">
                <template #icon>
                  <icon-refresh />
                </template>
                {{ $t('cmdb.trigger.refresh_logs') }}
              </a-button>
              <a-button
                v-permission="['cmdb:trigger:execute']"
                type="outline"
                size="small"
                @click="handleExecuteTrigger"
              >
                <template #icon>
                  <icon-play-arrow />
                </template>
                {{ $t('cmdb.trigger.execute_now') }}
              </a-button>
            </a-space>
          </div>

          <a-table
            :data="executionLogs"
            :loading="logsLoading"
            :pagination="false"
            size="small"
            :scroll="{ y: 300 }"
          >
            <template #columns>
              <a-table-column
                :title="$t('cmdb.trigger.execution_time')"
                data-index="execution_time"
                :width="180"
              >
                <template #cell="{ record }">
                  {{ $formatTime(record.execution_time) }}
                </template>
              </a-table-column>
              <a-table-column
                :title="$t('cmdb.trigger.execution_status')"
                data-index="status"
                :width="100"
                align="center"
              >
                <template #cell="{ record }">
                  <a-tag :color="record.status === 'success' ? 'green' : 'red'">
                    {{ $t(`cmdb.trigger.execution_status.${record.status}`) }}
                  </a-tag>
                </template>
              </a-table-column>
              <a-table-column
                :title="$t('cmdb.trigger.matched_records')"
                data-index="matched_records"
                :width="120"
                align="center"
              />
              <a-table-column
                :title="$t('cmdb.trigger.execution_result')"
                data-index="result"
                :ellipsis="true"
                :tooltip="true"
              />
            </template>
          </a-table>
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
    getTriggerDetail,
    getTriggerExecutionLogs,
    executeTrigger,
    type TriggerRecord,
    type TriggerExecutionLog,
  } from '@/api/cmdb/trigger';

  interface Props {
    visible: boolean;
    triggerId: string;
  }

  interface Emits {
    (e: 'update:visible', visible: boolean): void;
  }

  const props = withDefaults(defineProps<Props>(), {
    visible: false,
    triggerId: '',
  });

  const emit = defineEmits<Emits>();
  const { t } = useI18n();

  const loading = ref(false);
  const logsLoading = ref(false);
  const triggerData = ref<TriggerRecord | null>(null);
  const executionLogs = ref<TriggerExecutionLog[]>([]);

  const modalVisible = computed({
    get() {
      return props.visible;
    },
    set(value) {
      emit('update:visible', value);
    },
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

  // 获取触发器详情
  const fetchTriggerDetail = async () => {
    if (!props.triggerId) return;

    try {
      loading.value = true;
      const { data } = await getTriggerDetail(props.triggerId);
      triggerData.value = data;
    } catch (err) {
      console.error(err);
      Message.error(t('cmdb.trigger.fetch_detail_failed'));
    } finally {
      loading.value = false;
    }
  };

  // 获取执行日志
  const fetchExecutionLogs = async () => {
    if (!props.triggerId) return;

    try {
      logsLoading.value = true;
      const { data } = await getTriggerExecutionLogs(props.triggerId, {
        page: 1,
        size: 50,
      });
      executionLogs.value = data.items;
    } catch (err) {
      console.error(err);
    } finally {
      logsLoading.value = false;
    }
  };

  // 执行触发器
  const handleExecuteTrigger = async () => {
    if (!props.triggerId) return;

    try {
      loading.value = true;
      await executeTrigger(props.triggerId);
      Message.success(t('cmdb.trigger.execute.success'));
      // 刷新执行日志
      await fetchExecutionLogs();
    } catch (err) {
      console.error(err);
    } finally {
      loading.value = false;
    }
  };

  // 监听触发器ID变化
  watch(
    () => props.triggerId,
    (newId) => {
      if (newId && props.visible) {
        fetchTriggerDetail();
        fetchExecutionLogs();
      }
    },
    { immediate: true }
  );

  // 监听弹窗显示状态
  watch(
    () => props.visible,
    (visible) => {
      if (visible && props.triggerId) {
        fetchTriggerDetail();
        fetchExecutionLogs();
      }
    }
  );
</script>

<style scoped lang="less">
  .trigger-detail {
    .conditions-section,
    .actions-section {
      margin-bottom: 16px;
    }

    .condition-item,
    .action-item {
      margin-bottom: 12px;
    }

    .condition-combine {
      margin-top: 8px;
      text-align: center;
      padding: 4px;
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

    .logs-section {
      .logs-header {
        margin-bottom: 12px;
        display: flex;
        justify-content: space-between;
        align-items: center;
      }
    }

    .text-gray {
      color: var(--color-text-3);
    }
  }
</style>
