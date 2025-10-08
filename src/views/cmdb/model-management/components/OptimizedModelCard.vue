<template>
  <div class="optimized-model-card" @click="handleCardClick">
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
      <!-- 模型图标 -->
      <div class="icon-container">
        <div class="model-icon">
          <component
            :is="modelData.icon || 'icon-storage'"
            :size="48"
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
          ID: {{ modelData.model_id }}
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

    <!-- 卡片底部操作区域 -->
    <div class="card-footer">
      <a-button type="text" size="small" @click.stop="handleViewDetail">
        <template #icon>
          <icon-eye :size="14" />
        </template>
        详情
      </a-button>
      <a-button type="text" size="small" @click.stop="handleEdit">
        <template #icon>
          <icon-edit :size="14" />
        </template>
        编辑
      </a-button>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { useRouter } from 'vue-router';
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
  const router = useRouter();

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
    // 跳转到模型详情页面
    router.push({
      name: 'CmdbModelDetail',
      params: { id: props.modelData.id || props.modelData.model_id },
    });
  }
</script>

<style scoped>
  .optimized-model-card {
    position: relative;
    background: var(--color-bg-2);
    border: 1px solid var(--color-border-2);
    border-radius: 12px;
    padding: 16px;
    cursor: pointer;
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    overflow: hidden;

    /* 固定宽度，高度自适应 */
    min-height: 180px;
    max-height: 220px;

    /* 阴影效果 */
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04), 0 1px 2px rgba(0, 0, 0, 0.06);
  }

  .optimized-model-card:hover {
    border-color: var(--color-primary-light-4);
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.08), 0 4px 8px rgba(0, 0, 0, 0.06);
    transform: translateY(-2px);
  }

  .optimized-model-card:active {
    transform: translateY(0);
  }

  /* 操作菜单 */
  .card-actions {
    position: absolute;
    top: 8px;
    right: 8px;
    z-index: 10;
  }

  .action-trigger {
    width: 28px;
    height: 28px;
    border-radius: 6px;
    color: var(--color-text-3);
    background: rgba(255, 255, 255, 0.8);
    backdrop-filter: blur(4px);
    opacity: 0;
    transition: all 0.2s ease;
  }

  .optimized-model-card:hover .action-trigger {
    opacity: 1;
  }

  .action-trigger:hover {
    color: var(--color-text-1);
    background: var(--color-bg-1);
  }

  /* 状态标签 */
  .status-badge {
    position: absolute;
    top: 8px;
    left: 8px;
    z-index: 5;
  }

  /* 卡片主体 */
  .card-body {
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
    height: calc(100% - 40px);
    padding-bottom: 8px;
  }

  /* 图标容器 */
  .icon-container {
    margin-bottom: 12px;
  }

  .model-icon {
    width: 48px;
    height: 48px;
    display: flex;
    align-items: center;
    justify-content: center;
    background: var(--color-fill-1);
    border-radius: 10px;
    transition: all 0.3s ease;
  }

  .optimized-model-card:hover .model-icon {
    background: var(--color-primary-light-1);
    transform: scale(1.05);
  }

  /* 模型信息 */
  .model-info {
    flex: 1;
    width: 100%;
    margin-bottom: 8px;
  }

  .model-name {
    font-size: 14px;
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
    font-size: 11px;
    color: var(--color-text-3);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    max-width: 100%;
  }

  /* 元数据 */
  .model-meta {
    display: flex;
    flex-direction: column;
    gap: 2px;
    margin-bottom: 8px;
  }

  .meta-item {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 4px;
    font-size: 10px;
    color: var(--color-text-4);
  }

  .meta-item span {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    max-width: 100px;
  }

  /* 卡片底部 */
  .card-footer {
    position: absolute;
    bottom: 8px;
    left: 8px;
    right: 8px;
    display: flex;
    justify-content: space-between;
    gap: 8px;
    opacity: 0;
    transition: opacity 0.2s ease;
  }

  .optimized-model-card:hover .card-footer {
    opacity: 1;
  }

  .card-footer .arco-btn {
    flex: 1;
    font-size: 11px;
    height: 24px;
    border-radius: 4px;
  }

  /* 危险操作样式 */
  .danger-option {
    color: var(--color-danger);
  }

  .danger-option:hover {
    background-color: var(--color-danger-light-1);
  }

  /* 响应式调整 */
  @media (max-width: 1200px) {
    .optimized-model-card {
      min-height: 160px;
      max-height: 200px;
      padding: 14px;
    }

    .model-icon {
      width: 40px;
      height: 40px;
    }

    .model-name {
      font-size: 13px;
    }

    .model-id {
      font-size: 10px;
    }
  }

  @media (max-width: 768px) {
    .optimized-model-card {
      min-height: 140px;
      max-height: 180px;
      padding: 12px;
    }

    .model-icon {
      width: 36px;
      height: 36px;
    }

    .model-name {
      font-size: 12px;
    }

    .card-footer .arco-btn {
      font-size: 10px;
      height: 20px;
    }
  }

  @media (max-width: 480px) {
    .optimized-model-card {
      min-height: 120px;
      max-height: 160px;
      padding: 10px;
    }

    .model-icon {
      width: 32px;
      height: 32px;
    }

    .icon-container {
      margin-bottom: 8px;
    }
  }

  /* 卡片进入动画 */
  .optimized-model-card {
    animation: cardFadeIn 0.3s ease-out;
  }

  @keyframes cardFadeIn {
    from {
      opacity: 0;
      transform: translateY(10px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }
</style>
