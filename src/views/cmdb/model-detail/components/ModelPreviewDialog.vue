<template>
  <a-modal
    :visible="visible"
    :title="title"
    width="80%"
    :footer="false"
    unmount-on-close
    @update:visible="handleVisibleUpdate"
  >
    <div class="model-preview-dialog">
      <a-spin :loading="loading">
        <div class="preview-content">
          <div v-if="previewData" class="preview-data">
            <h3>模型预览</h3>
            <a-descriptions :column="2" bordered>
              <a-descriptions-item label="模型名称">
                {{ previewData.name || '未设置' }}
              </a-descriptions-item>
              <a-descriptions-item label="模型编码">
                {{ previewData.code || '未设置' }}
              </a-descriptions-item>
              <a-descriptions-item label="模型描述">
                {{ previewData.description || '未设置' }}
              </a-descriptions-item>
              <a-descriptions-item label="模型状态">
                <a-tag :color="getStatusColor(previewData.status)">
                  {{ getStatusText(previewData.status) }}
                </a-tag>
              </a-descriptions-item>
            </a-descriptions>

            <div
              v-if="previewData.attributes && previewData.attributes.length > 0"
              class="attributes-section"
            >
              <h4>属性列表</h4>
              <a-table
                :data="previewData.attributes"
                :pagination="false"
                size="small"
              >
                <a-table-column title="属性名称" data-index="name" />
                <a-table-column title="属性编码" data-index="code" />
                <a-table-column title="属性类型" data-index="type">
                  <template #cell="{ record }">
                    {{ getTypeLabel(record.type) }}
                  </template>
                </a-table-column>
                <a-table-column title="是否必填" data-index="required">
                  <template #cell="{ record }">
                    <a-tag v-if="record.required" color="red">是</a-tag>
                    <a-tag v-else color="green">否</a-tag>
                  </template>
                </a-table-column>
              </a-table>
            </div>

            <div v-else class="empty-attributes">
              <a-empty description="暂无属性配置" />
            </div>
          </div>

          <div v-else class="no-data">
            <a-empty description="暂无预览数据" />
          </div>
        </div>
      </a-spin>
    </div>
  </a-modal>
</template>

<script lang="ts" setup>
  import { computed } from 'vue';

  interface Props {
    visible: boolean;
    previewData?: any;
    loading?: boolean;
  }

  interface Emits {
    (e: 'update:visible', value: boolean): void;
  }

  const props = defineProps<Props>();
  const emit = defineEmits<Emits>();

  const handleVisibleUpdate = (value: boolean) => {
    emit('update:visible', value);
  };

  const title = computed(() => {
    return props.previewData?.name
      ? `预览 - ${props.previewData.name}`
      : '模型预览';
  });

  const getStatusColor = (status: string) => {
    const colors = {
      active: 'green',
      inactive: 'orange',
      draft: 'blue',
    };
    return colors[status as keyof typeof colors] || 'gray';
  };

  const getStatusText = (status: string) => {
    const texts = {
      active: '启用',
      inactive: '禁用',
      draft: '草稿',
    };
    return texts[status as keyof typeof texts] || status;
  };

  const getTypeLabel = (type: string) => {
    const typeMap: Record<string, string> = {
      'text': '单行文本',
      'textarea': '多行文本',
      'select': '下拉选择',
      'radio': '单选',
      'checkbox': '多选',
      'switch': '开关',
      'number': '数字',
      'number-range': '数字范围',
      'date': '日期',
      'user': '人员',
      'reference': '引用',
      'image': '图片',
      'file': '附件',
      'group': '分组',
      'table': '表格',
    };
    return typeMap[type] || type;
  };
</script>

<style scoped lang="less">
  .model-preview-dialog {
    .preview-content {
      max-height: 60vh;
      overflow-y: auto;

      .preview-data {
        h3 {
          margin-bottom: 16px;
          color: var(--color-text-1);
        }

        .attributes-section {
          margin-top: 24px;

          h4 {
            margin-bottom: 16px;
            color: var(--color-text-2);
          }
        }

        .empty-attributes {
          margin-top: 24px;
        }
      }

      .no-data {
        text-align: center;
        padding: 40px 0;
      }
    }
  }
</style>
