<template>
  <a-modal
    :visible="visible"
    title="模型关系"
    width="70%"
    :footer="false"
    unmount-on-close
    @update:visible="handleVisibleUpdate"
  >
    <div class="model-relations-dialog">
      <a-spin :loading="loading">
        <div class="relations-content">
          <div v-if="relations && relations.length > 0" class="relations-list">
            <h3>关联关系</h3>
            <a-table :data="relations" :pagination="false" size="small">
              <a-table-column title="关系名称" data-index="name" />
              <a-table-column title="关系类型" data-index="type">
                <template #cell="{ record }">
                  <a-tag :color="getRelationTypeColor(record.type)">
                    {{ getRelationTypeText(record.type) }}
                  </a-tag>
                </template>
              </a-table-column>
              <a-table-column title="目标模型" data-index="targetModel" />
              <a-table-column title="关系描述" data-index="description" />
              <a-table-column title="状态" data-index="status">
                <template #cell="{ record }">
                  <a-tag :color="getStatusColor(record.status)">
                    {{ getStatusText(record.status) }}
                  </a-tag>
                </template>
              </a-table-column>
            </a-table>
          </div>

          <div v-else class="no-relations">
            <a-empty description="暂无关联关系" />
          </div>
        </div>
      </a-spin>
    </div>
  </a-modal>
</template>

<script lang="ts" setup>
  interface Props {
    visible: boolean;
    relations?: any[];
    loading?: boolean;
  }

  interface Emits {
    (e: 'update:visible', value: boolean): void;
  }

  defineProps<Props>();
  const emit = defineEmits<Emits>();

  const handleVisibleUpdate = (value: boolean) => {
    emit('update:visible', value);
  };

  const getRelationTypeColor = (type: string) => {
    const colors = {
      'one-to-one': 'blue',
      'one-to-many': 'green',
      'many-to-many': 'orange',
      'parent-child': 'purple',
    };
    return colors[type as keyof typeof colors] || 'gray';
  };

  const getRelationTypeText = (type: string) => {
    const texts = {
      'one-to-one': '一对一',
      'one-to-many': '一对多',
      'many-to-many': '多对多',
      'parent-child': '父子关系',
    };
    return texts[type as keyof typeof texts] || type;
  };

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
</script>

<style scoped lang="less">
  .model-relations-dialog {
    .relations-content {
      max-height: 60vh;
      overflow-y: auto;

      .relations-list {
        h3 {
          margin-bottom: 16px;
          color: var(--color-text-1);
        }
      }

      .no-relations {
        text-align: center;
        padding: 40px 0;
      }
    }
  }
</style>
