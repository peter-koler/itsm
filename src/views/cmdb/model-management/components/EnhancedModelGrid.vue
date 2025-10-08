<template>
  <div class="enhanced-model-grid">
    <!-- 响应式网格布局 -->
    <div
      v-if="modelList.length > 0"
      class="grid-container"
      :class="{ loading: loading }"
    >
      <EnhancedModelCard
        v-for="item in modelList"
        :key="item.id"
        :model-data="item"
        @edit="handleEdit"
        @delete="handleDelete"
        @view-detail="handleViewDetail"
        @click="handleCardClick"
      />
    </div>

    <!-- 空状态 -->
    <div v-else-if="!loading" class="empty-state">
      <div class="empty-icon">
        <icon-folder-delete :size="64" />
      </div>
      <div class="empty-title">暂无模型数据</div>
      <div class="empty-description">
        {{ selectedCategoryId ? '当前分类下暂无模型' : '请选择分类查看模型' }}
      </div>
      <a-button
        v-if="selectedCategoryId"
        type="primary"
        @click="handleAddModel"
      >
        <template #icon>
          <icon-plus />
        </template>
        添加模型
      </a-button>
    </div>

    <!-- 加载状态 -->
    <div v-if="loading" class="loading-state">
      <div class="loading-grid">
        <div v-for="i in 12" :key="i" class="loading-card">
          <a-skeleton :loading="true" :animation="true">
            <a-skeleton-shape shape="square" :size="64" />
            <a-skeleton-line :rows="2" />
          </a-skeleton>
        </div>
      </div>
    </div>

    <!-- 加载更多按钮 -->
    <div v-if="showLoadMore" class="load-more-section">
      <a-button :loading="loadingMore" block @click="handleLoadMore">
        加载更多
      </a-button>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { computed } from 'vue';
  import type { ConfigurationItemModel } from '@/api/cmdb';
  import EnhancedModelCard from './EnhancedModelCard.vue';

  interface Props {
    modelList: ConfigurationItemModel[];
    loading?: boolean;
    selectedCategoryId?: number;
    hasMore?: boolean;
    loadingMore?: boolean;
  }

  interface Emits {
    (e: 'edit', model: ConfigurationItemModel): void;
    (e: 'delete', model: ConfigurationItemModel): void;
    (e: 'viewDetail', model: ConfigurationItemModel): void;
    (e: 'cardClick', model: ConfigurationItemModel): void;
    (e: 'addModel'): void;
    (e: 'loadMore'): void;
  }

  const props = withDefaults(defineProps<Props>(), {
    loading: false,
    hasMore: false,
    loadingMore: false,
  });

  const emit = defineEmits<Emits>();

  // 是否显示加载更多按钮
  const showLoadMore = computed(() => {
    return props.hasMore && props.modelList.length > 0;
  });

  // 事件处理
  function handleEdit(model: ConfigurationItemModel) {
    emit('edit', model);
  }

  function handleDelete(model: ConfigurationItemModel) {
    emit('delete', model);
  }

  function handleViewDetail(model: ConfigurationItemModel) {
    emit('viewDetail', model);
  }

  function handleCardClick(model: ConfigurationItemModel) {
    emit('cardClick', model);
  }

  function handleAddModel() {
    emit('addModel');
  }

  function handleLoadMore() {
    emit('loadMore');
  }
</script>

<style scoped>
  .enhanced-model-grid {
    width: 100%;
    padding: 0;
  }

  /* 响应式网格布局 - 15px间距 */
  .grid-container {
    display: grid;
    gap: 15px;
    width: 100%;

    /* 默认4列布局 */
    grid-template-columns: repeat(4, 1fr);
  }

  /* 响应式断点 */
  /* 大屏幕 (>1600px) - 4列 */
  @media (min-width: 1600px) {
    .grid-container {
      grid-template-columns: repeat(4, 1fr);
    }
  }

  /* 中大屏幕 (1200px-1600px) - 4列 */
  @media (max-width: 1600px) and (min-width: 1200px) {
    .grid-container {
      grid-template-columns: repeat(4, 1fr);
    }
  }

  /* 中等屏幕 (900px-1200px) - 3列 */
  @media (max-width: 1200px) and (min-width: 900px) {
    .grid-container {
      grid-template-columns: repeat(3, 1fr);
    }
  }

  /* 小屏幕 (600px-900px) - 2列 */
  @media (max-width: 900px) and (min-width: 600px) {
    .grid-container {
      grid-template-columns: repeat(2, 1fr);
      gap: 12px;
    }
  }

  /* 移动设备 (<600px) - 1列 */
  @media (max-width: 600px) {
    .grid-container {
      grid-template-columns: 1fr;
      gap: 10px;
    }
  }

  /* 加载状态网格 */
  .loading-grid {
    display: grid;
    gap: 15px;
    grid-template-columns: repeat(4, 1fr);
  }

  @media (max-width: 1200px) and (min-width: 900px) {
    .loading-grid {
      grid-template-columns: repeat(3, 1fr);
    }
  }

  @media (max-width: 900px) and (min-width: 600px) {
    .loading-grid {
      grid-template-columns: repeat(2, 1fr);
      gap: 12px;
    }
  }

  @media (max-width: 600px) {
    .loading-grid {
      grid-template-columns: 1fr;
      gap: 10px;
    }
  }

  .loading-card {
    height: 240px;
    padding: 20px;
    border: 1px solid var(--color-border-2);
    border-radius: 8px;
    background: var(--color-bg-2);
  }

  /* 空状态样式 */
  .empty-state {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 60px 20px;
    text-align: center;
    min-height: 400px;
  }

  .empty-icon {
    margin-bottom: 16px;
    color: var(--color-text-4);
  }

  .empty-title {
    font-size: 16px;
    font-weight: 500;
    color: var(--color-text-2);
    margin-bottom: 8px;
  }

  .empty-description {
    font-size: 14px;
    color: var(--color-text-3);
    margin-bottom: 24px;
    max-width: 300px;
    line-height: 1.5;
  }

  /* 加载更多按钮 */
  .load-more-section {
    margin-top: 32px;
    padding: 0 20px;
  }

  /* 加载状态 */
  .loading-state {
    width: 100%;
  }

  .grid-container.loading {
    opacity: 0.6;
    pointer-events: none;
  }

  /* 网格项动画 */
  .grid-container > * {
    animation: gridItemFadeIn 0.5s ease-out;
  }

  @keyframes gridItemFadeIn {
    from {
      opacity: 0;
      transform: translateY(20px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }

  /* 确保网格项等高 */
  .grid-container > * {
    height: 100%;
  }

  /* 平滑的网格重排 */
  .grid-container {
    transition: grid-template-columns 0.3s ease;
  }

  /* 响应式间距调整 */
  @media (max-width: 768px) {
    .enhanced-model-grid {
      padding: 0 8px;
    }

    .loading-card {
      height: 200px;
      padding: 16px;
    }
  }

  @media (max-width: 480px) {
    .enhanced-model-grid {
      padding: 0 4px;
    }

    .loading-card {
      height: 180px;
      padding: 14px;
    }

    .empty-state {
      padding: 40px 16px;
      min-height: 300px;
    }
  }
</style>
