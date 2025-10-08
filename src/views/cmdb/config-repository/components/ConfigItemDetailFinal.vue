<template>
  <div class="config-item-detail-final">
    <a-space direction="vertical" fill style="width: 100%">
      <a-space align="center">
        <a-button type="text" @click="$emit('back')">
          <template #icon>
            <icon-left />
          </template>
          {{ $t('configRepository.backToItems') }}
        </a-button>
        <a-divider direction="vertical" />
        <span class="title">
          {{ itemDetail?.name || '-' }}
          <a-tag :color="getStatusColor(itemDetail?.status)">
            {{
              $t(`configRepository.status.${itemDetail?.status || 'inactive'}`)
            }}
          </a-tag>
        </span>
      </a-space>

      <a-card :loading="loading" class="general-card">
        <template #title>
          {{ $t('configRepository.itemDetail') }}
        </template>

        <a-descriptions :column="2" size="medium" layout="horizontal" bordered>
          <a-descriptions-item :label="$t('configRepository.itemList.name')">
            {{ itemDetail?.name || '-' }}
          </a-descriptions-item>
          <a-descriptions-item :label="$t('configRepository.itemList.ciId')">
            {{ itemDetail?.ci_id || itemDetail?.ciId || '-' }}
          </a-descriptions-item>

          <a-descriptions-item :label="$t('configRepository.itemList.status')">
            <a-tag :color="getStatusColor(itemDetail?.status)">
              {{
                $t(
                  `configRepository.status.${itemDetail?.status || 'inactive'}`
                )
              }}
            </a-tag>
          </a-descriptions-item>
          <a-descriptions-item :label="$t('configRepository.model')">
            {{ itemDetail?.model_name || itemDetail?.modelName || '-' }}
          </a-descriptions-item>

          <a-descriptions-item
            :label="$t('configRepository.itemList.createdAt')"
          >
            {{
              $formatTime(itemDetail?.created_at || itemDetail?.createdAt) ||
              '-'
            }}
          </a-descriptions-item>
          <a-descriptions-item :label="$t('configRepository.updatedAt')">
            {{
              $formatTime(itemDetail?.updated_at || itemDetail?.updatedAt) ||
              '-'
            }}
          </a-descriptions-item>

          <a-descriptions-item
            :label="$t('configRepository.itemList.description')"
            :span="2"
          >
            <div class="desc">
              {{ itemDetail?.description || '-' }}
            </div>
          </a-descriptions-item>
        </a-descriptions>

        <!-- 预留：属性区块（若后端返回 attributes、fields 等） -->
        <template v-if="hasAttributes">
          <a-divider />
          <div class="section-title">
            {{ $t('configRepository.attributes') }}
          </div>
          <a-table
            :data="normalizedAttributes"
            :pagination="false"
            :bordered="false"
            row-key="key"
            size="small"
          >
            <template #columns>
              <a-table-column
                :title="$t('configRepository.field')"
                data-index="key"
                :width="220"
              />
              <a-table-column
                :title="$t('configRepository.value')"
                data-index="value"
              />
            </template>
          </a-table>
        </template>
      </a-card>

      <a-space justify="end" style="width: 100%">
        <a-button @click="$emit('back')">
          {{ $t('common.back') }}
        </a-button>
      </a-space>
    </a-space>
  </div>
</template>

<script lang="ts" setup>
  import { ref, onMounted, watch } from 'vue';
  import { useI18n } from 'vue-i18n';
  import { Message } from '@arco-design/web-vue';
  import { getConfigurationItem } from '@/api/cmdb/enhanced-model';

  interface Props {
    itemId: string | number;
    modelId?: string | number;
  }
  const props = defineProps<Props>();

  defineEmits<{
    (e: 'back'): void;
  }>();

  const { t } = useI18n();

  const loading = ref(false);
  const itemDetail = ref<any>(null);

  // 归一化属性展示（兼容 attributes / fields / extra）
  const normalizedAttributes = ref<Array<{ key: string; value: any }>>([]);
  const hasAttributes = ref(false);

  const buildAttributes = (detail: any) => {
    const rows: Array<{ key: string; value: any }> = [];
    const src = detail?.attributes || detail?.fields || detail?.extra || null;
    if (src && typeof src === 'object') {
      Object.keys(src).forEach((k) => {
        let val = (src as any)[k];
        if (val === null || val === undefined || val === '') val = '-';
        if (typeof val === 'object') {
          try {
            val = JSON.stringify(val);
          } catch {
            val = String(val);
          }
        }
        rows.push({ key: k, value: val });
      });
    }
    normalizedAttributes.value = rows;
    hasAttributes.value = rows.length > 0;
  };

  const fetchDetail = async () => {
    if (!props.itemId) return;
    loading.value = true;
    try {
      const { data } = await getConfigurationItem(props.itemId);
      itemDetail.value = data || null;
      buildAttributes(itemDetail.value);
    } catch (err) {
      console.error('获取配置项详情失败:', err);
      Message.error(
        t('cmdb.configRepository.fetchItemDetailFailed') ||
          'Failed to fetch item detail'
      );
    } finally {
      loading.value = false;
    }
  };

  onMounted(() => {
    fetchDetail();
  });

  watch(
    () => props.itemId,
    () => {
      fetchDetail();
    }
  );

  // 与列表保持一致的状态颜色
  const getStatusColor = (status?: string) => {
    const colors: Record<string, string> = {
      active: 'green',
      inactive: 'orange',
      deprecated: 'red',
    };
    if (!status) return 'gray';
    return colors[status] || 'gray';
  };
</script>

<style lang="less" scoped>
  .config-item-detail-final {
    .title {
      font-weight: 500;
    }
    .desc {
      white-space: pre-wrap;
      word-break: break-word;
    }
    .section-title {
      font-weight: 500;
      margin-bottom: 8px;
    }
  }
</style>
