<template>
  <a-modal
    v-model:visible="modalVisible"
    :title="$t('cmdb.relation_types.detail')"
    :width="700"
    :footer="false"
    :mask-closable="true"
  >
    <a-spin :loading="loading" style="width: 100%">
      <div v-if="relationTypeData" class="detail-container">
        <!-- 基本信息 -->
        <a-descriptions
          :title="$t('cmdb.relation_types.basic_info')"
          :column="2"
          bordered
        >
          <a-descriptions-item :label="$t('cmdb.relation_types.name')">
            {{ relationTypeData.name }}
          </a-descriptions-item>
          <a-descriptions-item :label="$t('cmdb.relation_types.code')">
            <a-tag color="blue">{{ relationTypeData.code }}</a-tag>
          </a-descriptions-item>
          <a-descriptions-item :label="$t('cmdb.relation_types.status')">
            <a-tag :color="relationTypeData.is_active ? 'green' : 'red'">
              {{
                relationTypeData.is_active
                  ? $t('cmdb.relation_types.status.active')
                  : $t('cmdb.relation_types.status.inactive')
              }}
            </a-tag>
          </a-descriptions-item>
          <a-descriptions-item
            :label="$t('cmdb.relation_types.is_bidirectional')"
          >
            <a-tag
              :color="relationTypeData.is_bidirectional ? 'green' : 'gray'"
            >
              {{
                relationTypeData.is_bidirectional
                  ? $t('common.yes')
                  : $t('common.no')
              }}
            </a-tag>
          </a-descriptions-item>
          <a-descriptions-item
            :label="$t('cmdb.relation_types.created_at')"
            :span="2"
          >
            {{ $formatDate(relationTypeData.created_at) }}
          </a-descriptions-item>
          <a-descriptions-item
            :label="$t('cmdb.relation_types.updated_at')"
            :span="2"
          >
            {{ $formatDate(relationTypeData.updated_at) }}
          </a-descriptions-item>
          <a-descriptions-item
            v-if="relationTypeData.description"
            :label="$t('cmdb.relation_types.description')"
            :span="2"
          >
            {{ relationTypeData.description }}
          </a-descriptions-item>
        </a-descriptions>

        <!-- 使用统计 -->
        <a-card
          :title="$t('cmdb.relation_types.usage_stats')"
          size="small"
          style="margin-top: 16px"
        >
          <a-spin :loading="statsLoading">
            <div v-if="usageStats" class="usage-stats">
              <a-statistic
                :title="$t('cmdb.relation_types.usage_count')"
                :value="usageStats.usage_count"
                :value-style="{
                  color: usageStats.usage_count > 0 ? '#3f8600' : '#cf1322',
                }"
              >
                <template #suffix>
                  <span style="font-size: 14px">{{
                    $t('cmdb.relation_types.relations')
                  }}</span>
                </template>
              </a-statistic>

              <div class="usage-actions" style="margin-top: 16px">
                <a-button
                  v-if="usageStats.usage_count > 0"
                  type="primary"
                  size="small"
                  @click="viewRelations"
                >
                  {{ $t('cmdb.relation_types.view_relations') }}
                </a-button>
                <a-button v-else type="text" size="small" disabled>
                  {{ $t('cmdb.relation_types.no_relations') }}
                </a-button>
              </div>
            </div>
          </a-spin>
        </a-card>

        <!-- 关系类型说明 -->
        <a-card
          :title="$t('cmdb.relation_types.relationship_explanation')"
          size="small"
          style="margin-top: 16px"
        >
          <div class="relationship-explanation">
            <div class="explanation-item">
              <div class="explanation-label">
                {{ $t('cmdb.relation_types.direction') }}:
              </div>
              <div class="explanation-content">
                <a-tag
                  :color="relationTypeData.is_bidirectional ? 'green' : 'blue'"
                >
                  {{
                    relationTypeData.is_bidirectional
                      ? $t('cmdb.relation_types.bidirectional')
                      : $t('cmdb.relation_types.unidirectional')
                  }}
                </a-tag>
                <span class="explanation-text">
                  {{
                    relationTypeData.is_bidirectional
                      ? $t('cmdb.relation_types.bidirectional.explanation')
                      : $t('cmdb.relation_types.unidirectional.explanation')
                  }}
                </span>
              </div>
            </div>

            <div class="explanation-item">
              <div class="explanation-label">
                {{ $t('cmdb.relation_types.usage_example') }}:
              </div>
              <div class="explanation-content">
                <div class="example-box">
                  {{ getUsageExample() }}
                </div>
              </div>
            </div>

            <div v-if="getRelatedTypes().length > 0" class="explanation-item">
              <div class="explanation-label">
                {{ $t('cmdb.relation_types.related_types') }}:
              </div>
              <div class="explanation-content">
                <a-space wrap>
                  <a-tag
                    v-for="type in getRelatedTypes()"
                    :key="type"
                    color="arcoblue"
                  >
                    {{ type }}
                  </a-tag>
                </a-space>
              </div>
            </div>
          </div>
        </a-card>

        <!-- 操作按钮 -->
        <div class="detail-actions">
          <a-button type="primary" @click="handleEdit">
            {{ $t('common.edit') }}
          </a-button>
          <a-button @click="handleToggleStatus">
            {{
              relationTypeData.is_active
                ? $t('common.disable')
                : $t('common.enable')
            }}
          </a-button>
          <a-popconfirm
            :content="$t('cmdb.relation_types.delete.confirm')"
            type="warning"
            @ok="handleDelete"
          >
            <a-button status="danger">
              {{ $t('common.delete') }}
            </a-button>
          </a-popconfirm>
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
    getRelationTypeDetail,
    getRelationTypeUsageStats,
    deleteRelationType,
    toggleRelationTypeStatus,
    type RelationType,
  } from '@/api/cmdb/relation-type';

  interface Props {
    visible: boolean;
    relationTypeId?: number;
  }

  interface Emits {
    (e: 'update:visible', visible: boolean): void;
    (e: 'edit', relationType: RelationType): void;
    (e: 'refresh'): void;
  }

  const props = withDefaults(defineProps<Props>(), {
    visible: false,
  });

  const emit = defineEmits<Emits>();
  const { t } = useI18n();

  const loading = ref(false);
  const statsLoading = ref(false);
  const relationTypeData = ref<RelationType>();
  const usageStats = ref<any>();

  const modalVisible = computed({
    get() {
      return props.visible;
    },
    set(value) {
      emit('update:visible', value);
    },
  });

  // 获取关系类型详情
  const fetchDetail = async () => {
    if (!props.relationTypeId) return;

    try {
      loading.value = true;
      const { data } = await getRelationTypeDetail(props.relationTypeId);
      relationTypeData.value = data;
    } catch (err) {
      console.error(err);
      Message.error(t('cmdb.relation_types.fetch_detail_failed'));
    } finally {
      loading.value = false;
    }
  };

  // 获取使用统计
  const fetchUsageStats = async () => {
    if (!props.relationTypeId) return;

    try {
      statsLoading.value = true;
      const { data } = await getRelationTypeUsageStats(props.relationTypeId);
      usageStats.value = data;
    } catch (err) {
      console.error(err);
    } finally {
      statsLoading.value = false;
    }
  };

  // 获取使用示例
  const getUsageExample = () => {
    if (!relationTypeData.value) return '';

    const examples: Record<string, string> = {
      call: 'Web服务器 调用 数据库服务器',
      contain: '机房 包含 服务器',
      run_on: '应用程序 运行于 操作系统',
      deploy_on: '应用 部署于 服务器',
      connect: '路由器 连接 交换机',
      depend: '应用服务 依赖 数据库服务',
      manage: '监控系统 管理 服务器',
      monitor: '监控代理 监控 应用服务',
    };

    return (
      examples[relationTypeData.value.code] ||
      `配置项A ${relationTypeData.value.name} 配置项B`
    );
  };

  // 获取相关类型
  const getRelatedTypes = () => {
    if (!relationTypeData.value) return [];

    const relatedMap: Record<string, string[]> = {
      call: ['依赖', '连接'],
      contain: ['部署-部署于', '运行-运行于'],
      run_on: ['部署-部署于', '依赖'],
      deploy_on: ['运行-运行于', '包含-属于'],
      connect: ['调用-被调用', '依赖'],
      depend: ['调用-被调用', '运行-运行于'],
      manage: ['监控', '包含-属于'],
      monitor: ['管理', '连接'],
    };

    return relatedMap[relationTypeData.value.code] || [];
  };

  // 查看关系
  const viewRelations = () => {
    // TODO: 跳转到关系列表页面，筛选当前关系类型
    Message.info(t('cmdb.relation_types.view_relations.todo'));
  };

  // 编辑
  const handleEdit = () => {
    if (relationTypeData.value) {
      emit('edit', relationTypeData.value);
      modalVisible.value = false;
    }
  };

  // 切换状态
  const handleToggleStatus = async () => {
    if (!relationTypeData.value) return;

    try {
      await toggleRelationTypeStatus(relationTypeData.value.id);
      Message.success(
        relationTypeData.value.is_active
          ? t('cmdb.relation_types.disable.success')
          : t('cmdb.relation_types.enable.success')
      );

      // 刷新数据
      await fetchDetail();
      emit('refresh');
    } catch (err) {
      console.error(err);
    }
  };

  // 删除
  const handleDelete = async () => {
    if (!relationTypeData.value) return;

    try {
      await deleteRelationType(relationTypeData.value.id);
      Message.success(t('cmdb.relation_types.delete.success'));

      modalVisible.value = false;
      emit('refresh');
    } catch (err) {
      console.error(err);
    }
  };

  // 监听弹窗显示状态
  watch(
    () => props.visible,
    (visible) => {
      if (visible && props.relationTypeId) {
        fetchDetail();
        fetchUsageStats();
      }
    }
  );
</script>

<style scoped lang="less">
  .detail-container {
    .usage-stats {
      text-align: center;
    }

    .relationship-explanation {
      .explanation-item {
        display: flex;
        margin-bottom: 12px;

        &:last-child {
          margin-bottom: 0;
        }
      }

      .explanation-label {
        min-width: 80px;
        font-weight: 500;
        color: var(--color-text-1);
      }

      .explanation-content {
        flex: 1;

        .explanation-text {
          margin-left: 8px;
          color: var(--color-text-2);
          font-size: 14px;
        }

        .example-box {
          padding: 8px 12px;
          background-color: var(--color-fill-2);
          border-radius: 4px;
          font-family: monospace;
          font-size: 14px;
          color: var(--color-text-1);
        }
      }
    }

    .detail-actions {
      display: flex;
      justify-content: center;
      gap: 12px;
      margin-top: 24px;
      padding-top: 16px;
      border-top: 1px solid var(--color-border-2);
    }
  }
</style>
