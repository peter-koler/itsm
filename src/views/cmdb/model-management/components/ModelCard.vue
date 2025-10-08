<template>
  <div class="model-card-wrapper">
    <a-card
      class="enhanced-model-card"
      hoverable
      :body-style="{ padding: '20px' }"
      @click="handleCardClick"
    >
      <!-- 卡片操作按钮 -->
      <template #actions>
        <a-dropdown :trigger="['click']" @click.stop>
          <a-button type="text" size="small" class="action-button">
            <template #icon>
              <icon-more :size="16" />
            </template>
          </a-button>
          <template #content>
            <a-doption @click="handleEdit">
              <template #icon>
                <icon-edit :size="14" />
              </template>
              {{ $t('cmdb.modelManagement.editModel') }}
            </a-doption>
            <a-doption class="danger-option" @click="handleDelete">
              <template #icon>
                <icon-delete :size="14" />
              </template>
              {{ $t('cmdb.modelManagement.deleteModel') }}
            </a-doption>
            <a-doption @click="handleViewDetail">
              <template #icon>
                <icon-eye :size="14" />
              </template>
              {{ $t('cmdb.modelManagement.viewDetail') }}
            </a-doption>
          </template>
        </a-dropdown>
      </template>

      <!-- 卡片内容 -->
      <div class="card-content">
        <!-- 模型图标 -->
        <div class="model-icon-container">
          <div class="model-icon">
            <component
              :is="modelData.icon || 'icon-storage'"
              :size="64"
              :style="{ color: getIconColor(modelData.icon) }"
            />
          </div>
        </div>

        <!-- 模型信息 -->
        <div class="model-info">
          <div class="model-name" :title="modelData.name">
            {{ modelData.name || modelData.model_id || '未命名模型' }}
          </div>
          <div class="model-id" :title="modelData.model_id">
            {{ modelData.model_id }}
          </div>

          <!-- 额外信息 -->
          <div class="model-meta">
            <div v-if="modelData.category_name" class="meta-item">
              <icon-folder :size="12" />
              <span>{{ modelData.category_name }}</span>
            </div>
            <div v-if="modelData.created_at" class="meta-item">
              <icon-clock-circle :size="12" />
              <span>{{ formatDate(modelData.created_at) }}</span>
            </div>
          </div>
        </div>

        <!-- 状态指示器 -->
        <div v-if="modelData.is_active !== undefined" class="status-indicator">
          <a-tag :color="modelData.is_active ? 'green' : 'red'" size="small">
            {{ modelData.is_active ? '启用' : '禁用' }}
          </a-tag>
        </div>
      </div>
    </a-card>
  </div>
</template>

<script setup lang="ts">
  import { useI18n } from 'vue-i18n';
  import type { ConfigurationItemModel } from '@/api/cmdb';

  interface Props {
    modelData: ConfigurationItemModel;
  }

  interface Emits {
    (e: 'edit', model: ConfigurationItemModel): void;
    (e: 'delete', model: ConfigurationItemModel): void;
    (e: 'viewDetail', model: ConfigurationItemModel): void;
    (e: 'click', model: ConfigurationItemModel): void;
  }

  const props = defineProps<Props>();
  const emit = defineEmits<Emits>();
  const { $t } = useI18n();

  // 图标颜色映射
  const iconColorMap: Record<string, string> = {
    'icon-storage': '#1890ff',
    'icon-desktop': '#52c41a',
    'icon-mobile': '#fa8c16',
    'icon-wifi': '#722ed1',
    'icon-database': '#eb2f96',
    'icon-server': '#13c2c2',
    'icon-cloud': '#2f54eb',
    'icon-network': '#f5222d',
  };

  // 获取图标颜色
  function getIconColor(icon?: string): string {
    return iconColorMap[icon || 'icon-storage'] || '#1890ff';
  }

  // 格式化日期
  function formatDate(dateString: string): string {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('zh-CN', {
      month: '2-digit',
      day: '2-digit',
    });
  }

  // 事件处理
  function handleEdit(e: Event) {
    e.stopPropagation();
    emit('edit', props.modelData);
  }

  function handleDelete(e: Event) {
    e.stopPropagation();
    emit('delete', props.modelData);
  }

  function handleViewDetail(e: Event) {
    e.stopPropagation();
    emit('viewDetail', props.modelData);
  }

  function handleCardClick() {
    emit('click', props.modelData);
  }
</script>

<style scoped>
  .model-card-wrapper {
    height: 100%;
  }

  .enhanced-model-card {
    height: 200px;
    border: 1px solid var(--color-border-2);
    border-radius: 8px;
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    cursor: pointer;
    position: relative;
    overflow: hidden;
  }

  .enhanced-model-card:hover {
    border-color: var(--color-primary-light-4);
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
    transform: translateY(-2px);
  }

  .enhanced-model-card:active {
    transform: translateY(0);
  }

  .card-content {
    display: flex;
    flex-direction: column;
    align-items: center;
    height: 100%;
    position: relative;
  }

  .model-icon-container {
    margin-bottom: 12px;
  }

  .model-icon {
    width: 64px;
    height: 64px;
    display: flex;
    align-items: center;
    justify-content: center;
    background: var(--color-fill-1);
    border-radius: 12px;
    transition: all 0.3s ease;
  }

  .enhanced-model-card:hover .model-icon {
    background: var(--color-primary-light-1);
    transform: scale(1.05);
  }

  .model-info {
    text-align: center;
    flex: 1;
    width: 100%;
  }

  .model-name {
    font-size: 16px;
    font-weight: 600;
    color: var(--color-text-1);
    margin-bottom: 4px;
    line-height: 1.4;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    max-width: 100%;
  }

  .model-id {
    font-size: 12px;
    color: var(--color-text-3);
    margin-bottom: 8px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    max-width: 100%;
  }

  .model-meta {
    display: flex;
    flex-direction: column;
    gap: 4px;
    margin-top: 8px;
  }

  .meta-item {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 4px;
    font-size: 11px;
    color: var(--color-text-4);
  }

  .meta-item span {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    max-width: 120px;
  }

  .status-indicator {
    position: absolute;
    top: 8px;
    right: 8px;
  }

  .action-button {
    color: var(--color-text-3);
    transition: color 0.2s ease;
  }

  .action-button:hover {
    color: var(--color-text-1);
  }

  .danger-option {
    color: var(--color-danger);
  }

  .danger-option:hover {
    background-color: var(--color-danger-light-1);
  }

  /* 响应式设计 */
  @media (max-width: 768px) {
    .enhanced-model-card {
      height: 180px;
    }

    .model-icon {
      width: 48px;
      height: 48px;
    }

    .model-name {
      font-size: 14px;
    }

    .model-id {
      font-size: 11px;
    }
  }

  @media (max-width: 480px) {
    .enhanced-model-card {
      height: 160px;
    }

    .model-icon {
      width: 40px;
      height: 40px;
    }

    .model-name {
      font-size: 13px;
    }
  }
</style>
