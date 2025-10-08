<template>
  <div class="enhanced-model-card" @click="handleCardClick">
    <!-- 操作菜单 - 右上角 -->
    <div class="card-actions">
      <a-dropdown :trigger="['click']" position="br" @click.stop>
        <a-button type="text" size="small" class="action-trigger">
          <template #icon>
            <icon-more :size="16" />
          </template>
        </a-button>
        <template #content>
          <a-doption @click="handleEdit">
            <template #icon>
              <icon-edit :size="14" />
            </template>
            编辑模型
          </a-doption>
          <a-doption class="danger-option" @click="handleDelete">
            <template #icon>
              <icon-delete :size="14" />
            </template>
            删除模型
          </a-doption>
          <a-doption @click="handleViewDetail">
            <template #icon>
              <icon-eye :size="14" />
            </template>
            查看详情
          </a-doption>
        </template>
      </a-dropdown>
    </div>

    <!-- 状态指示器 -->
    <div v-if="modelData.is_active !== undefined" class="status-badge">
      <a-tag :color="modelData.is_active ? 'green' : 'red'" size="small">
        {{ modelData.is_active ? '启用' : '禁用' }}
      </a-tag>
    </div>

    <!-- 卡片主体内容 -->
    <div class="card-body">
      <!-- 模型图标 - 64x64像素 -->
      <div class="icon-container">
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
        <!-- 模型名称 - 加粗显示 -->
        <div class="model-name" :title="modelData.name">
          {{ modelData.name || modelData.model_id || '未命名模型' }}
        </div>
        <!-- 模型ID - 较小字号 -->
        <div class="model-id" :title="modelData.model_id">
          {{ modelData.model_id }}
        </div>
      </div>

      <!-- 额外元数据 -->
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
  </div>
</template>

<script setup lang="ts">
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
    'icon-computer': '#096dd9',
    'icon-phone': '#fa541c',
    'icon-router': '#531dab',
    'icon-printer': '#c41d7f',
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
  function handleEdit(e?: Event) {
    e?.stopPropagation();
    emit('edit', props.modelData);
  }

  function handleDelete(e?: Event) {
    e?.stopPropagation();
    emit('delete', props.modelData);
  }

  function handleViewDetail(e?: Event) {
    e?.stopPropagation();
    emit('viewDetail', props.modelData);
  }

  function handleCardClick() {
    emit('click', props.modelData);
  }
</script>

<style scoped>
  .enhanced-model-card {
    position: relative;
    background: var(--color-bg-2);
    border: 1px solid var(--color-border-2);
    border-radius: 8px;
    padding: 20px;
    cursor: pointer;
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    overflow: hidden;

    /* 固定高度确保卡片一致性 */
    height: 240px;

    /* 简洁的边框和阴影效果 */
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06), 0 1px 3px rgba(0, 0, 0, 0.1);
  }

  .enhanced-model-card:hover {
    border-color: var(--color-primary-light-4);
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12), 0 4px 12px rgba(0, 0, 0, 0.08);
    transform: translateY(-2px);
  }

  .enhanced-model-card:active {
    transform: translateY(0);
  }

  /* 操作菜单 */
  .card-actions {
    position: absolute;
    top: 12px;
    right: 12px;
    z-index: 10;
  }

  .action-trigger {
    width: 32px;
    height: 32px;
    border-radius: 6px;
    color: var(--color-text-3);
    background: rgba(255, 255, 255, 0.9);
    backdrop-filter: blur(4px);
    opacity: 0;
    transition: all 0.2s ease;
  }

  .enhanced-model-card:hover .action-trigger {
    opacity: 1;
  }

  .action-trigger:hover {
    color: var(--color-text-1);
    background: var(--color-bg-1);
  }

  /* 状态标签 */
  .status-badge {
    position: absolute;
    top: 12px;
    left: 12px;
    z-index: 5;
  }

  /* 卡片主体 */
  .card-body {
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
    height: 100%;
    justify-content: center;
  }

  /* 图标容器 - 64x64像素 */
  .icon-container {
    margin-bottom: 16px;
  }

  .model-icon {
    width: 80px;
    height: 80px;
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

  /* 模型信息 */
  .model-info {
    width: 100%;
    margin-bottom: 12px;
  }

  /* 模型名称 - 加粗显示 */
  .model-name {
    font-size: 16px;
    font-weight: 700;
    color: var(--color-text-1);
    margin-bottom: 6px;
    line-height: 1.4;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    max-width: 100%;
  }

  /* 模型ID - 较小字号 */
  .model-id {
    font-size: 12px;
    color: var(--color-text-3);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    max-width: 100%;
    font-weight: 400;
  }

  /* 元数据 */
  .model-meta {
    display: flex;
    flex-direction: column;
    gap: 4px;
    margin-top: auto;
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

  /* 危险操作样式 */
  .danger-option {
    color: var(--color-danger);
  }

  .danger-option:hover {
    background-color: var(--color-danger-light-1);
  }

  /* 响应式调整 */
  @media (max-width: 1400px) {
    .enhanced-model-card {
      height: 220px;
      padding: 18px;
    }

    .model-icon {
      width: 72px;
      height: 72px;
    }

    .model-name {
      font-size: 15px;
    }
  }

  @media (max-width: 1200px) {
    .enhanced-model-card {
      height: 200px;
      padding: 16px;
    }

    .model-icon {
      width: 64px;
      height: 64px;
    }

    .model-name {
      font-size: 14px;
    }

    .model-id {
      font-size: 11px;
    }
  }

  @media (max-width: 768px) {
    .enhanced-model-card {
      height: 180px;
      padding: 14px;
    }

    .model-icon {
      width: 56px;
      height: 56px;
    }

    .model-name {
      font-size: 13px;
    }

    .icon-container {
      margin-bottom: 12px;
    }
  }

  @media (max-width: 480px) {
    .enhanced-model-card {
      height: 160px;
      padding: 12px;
    }

    .model-icon {
      width: 48px;
      height: 48px;
    }

    .model-name {
      font-size: 12px;
    }

    .icon-container {
      margin-bottom: 10px;
    }
  }

  /* 卡片进入动画 */
  .enhanced-model-card {
    animation: cardFadeIn 0.4s ease-out;
  }

  @keyframes cardFadeIn {
    from {
      opacity: 0;
      transform: translateY(12px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }
</style>
