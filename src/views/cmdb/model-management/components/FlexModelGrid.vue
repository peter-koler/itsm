<template>
  <div class="flex-model-grid">
    <!-- Flexbox 布局容器 -->
    <div
      v-if="modelList.length > 0"
      class="flex-container"
      :class="{ loading: loading }"
    >
      <OptimizedModelCard
        v-for="item in modelList"
        :key="item.id"
        :model-data="item"
        class="flex-item"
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
      <div class="loading-flex">
        <div v-for="i in 12" :key="i" class="loading-card">
          <a-skeleton :loading="true" :animation="true">
            <a-skeleton-shape shape="square" :size="48" />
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
  import OptimizedModelCard from './OptimizedModelCard.vue';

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
  .flex-model-grid {
    width: 100%;
    padding: 0;
  }

  /* Flexbox 布局 - 响应式网格 */
  .flex-container {
    display: flex;
    flex-wrap: wrap;
    gap: 16px;
    width: 100%;
    align-items: stretch;
  }

  .flex-item {
    /* 基础宽度计算 - 每行显示的卡片数量 */
    flex: 0 0 calc(20% - 12.8px); /* 5列布局，减去gap的影响 */
    min-width: 200px;
    max-width: 280px;
  }

  /* 响应式断点 - Flexbox版本 */
  @media (min-width: 2560px) {
    .flex-item {
      flex: 0 0 calc(10% - 14.4px); /* 10列 */
    }
    .flex-container {
      gap: 20px;
    }
  }

  @media (min-width: 1920px) and (max-width: 2559px) {
    .flex-item {
      flex: 0 0 calc(12.5% - 15.75px); /* 8列 */
    }
    .flex-container {
      gap: 18px;
    }
  }

  @media (min-width: 1600px) and (max-width: 1919px) {
    .flex-item {
      flex: 0 0 calc(14.28% - 13.71px); /* 7列 */
    }
  }

  @media (min-width: 1400px) and (max-width: 1599px) {
    .flex-item {
      flex: 0 0 calc(16.66% - 13.33px); /* 6列 */
    }
  }

  @media (min-width: 1200px) and (max-width: 1399px) {
    .flex-item {
      flex: 0 0 calc(20% - 12.8px); /* 5列 */
    }
  }

  @media (min-width: 992px) and (max-width: 1199px) {
    .flex-item {
      flex: 0 0 calc(25% - 12px); /* 4列 */
    }
    .flex-container {
      gap: 14px;
    }
  }

  @media (min-width: 768px) and (max-width: 991px) {
    .flex-item {
      flex: 0 0 calc(33.33% - 8px); /* 3列 */
    }
    .flex-container {
      gap: 12px;
    }
  }

  @media (min-width: 576px) and (max-width: 767px) {
    .flex-item {
      flex: 0 0 calc(50% - 5px); /* 2列 */
    }
    .flex-container {
      gap: 10px;
    }
  }

  @media (max-width: 575px) {
    .flex-item {
      flex: 0 0 100%; /* 1列 */
    }
    .flex-container {
      gap: 8px;
    }
  }

  /* 加载状态 */
  .loading-state {
    width: 100%;
  }

  .loading-flex {
    display: flex;
    flex-wrap: wrap;
    gap: 16px;
  }

  .loading-card {
    flex: 0 0 calc(20% - 12.8px);
    min-width: 200px;
    background: var(--color-bg-2);
    border-radius: 12px;
    padding: 20px;
    height: 180px;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 12px;
  }

  /* 空状态样式 */
  .empty-state {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 80px 20px;
    text-align: center;
    min-height: 400px;
  }

  .empty-icon {
    margin-bottom: 20px;
    color: var(--color-text-4);
  }

  .empty-title {
    font-size: 18px;
    font-weight: 600;
    color: var(--color-text-2);
    margin-bottom: 12px;
  }

  .empty-description {
    font-size: 14px;
    color: var(--color-text-3);
    margin-bottom: 32px;
    max-width: 400px;
    line-height: 1.6;
  }

  /* 加载更多样式 */
  .load-more-section {
    margin-top: 32px;
    padding: 0 16px;
  }

  /* 加载动画 */
  .flex-container.loading {
    opacity: 0.7;
    pointer-events: none;
  }

  /* 响应式调整 - 移动端优化 */
  @media (max-width: 768px) {
    .flex-model-grid {
      padding: 0 8px;
    }

    .empty-state {
      padding: 60px 16px;
      min-height: 300px;
    }

    .empty-title {
      font-size: 16px;
    }

    .empty-description {
      font-size: 13px;
      margin-bottom: 24px;
    }

    .load-more-section {
      margin-top: 24px;
      padding: 0 8px;
    }
  }

  @media (max-width: 480px) {
    .flex-model-grid {
      padding: 0 4px;
    }

    .empty-state {
      padding: 40px 12px;
      min-height: 250px;
    }

    .load-more-section {
      margin-top: 20px;
      padding: 0 4px;
    }
  }

  /* Flexbox项目动画 */
  .flex-item {
    animation: flexFadeIn 0.3s ease-out;
  }

  @keyframes flexFadeIn {
    from {
      opacity: 0;
      transform: translateY(20px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }

  /* 确保Flexbox项目等高 */
  .flex-container {
    align-items: stretch;
  }

  .flex-item {
    display: flex;
    flex-direction: column;
  }

  /* 优化卡片在Flexbox中的表现 */
  .flex-item :deep(.optimized-model-card) {
    height: 100%;
    display: flex;
    flex-direction: column;
  }
</style>
