<template>
  <div class="model-grid-container">
    <!-- 网格布局容器 -->
    <a-list
      :grid="gridConfig"
      :data="modelList"
      :loading="loading"
      class="enhanced-model-grid"
    >
      <template #item="{ item }">
        <a-list-item class="grid-item">
          <ModelCard
            :model-data="item"
            @edit="handleEdit"
            @delete="handleDelete"
            @view-detail="handleViewDetail"
            @click="handleCardClick"
          />
        </a-list-item>
      </template>

      <!-- 空状态 -->
      <template #empty>
        <div class="empty-state">
          <div class="empty-icon">
            <icon-folder-delete :size="64" />
          </div>
          <div class="empty-title">暂无模型数据</div>
          <div class="empty-description">
            {{
              selectedCategoryId ? '当前分类下暂无模型' : '请选择分类查看模型'
            }}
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
      </template>
    </a-list>

    <!-- 加载更多按钮 -->
    <div v-if="showLoadMore" class="load-more-section">
      <a-button :loading="loadingMore" block @click="handleLoadMore">
        加载更多
      </a-button>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { computed, watch } from 'vue';
  import { useWindowSize } from '@vueuse/core';
  import type { ConfigurationItemModel } from '@/api/cmdb';
  import ModelCard from './ModelCard.vue';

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

  // 获取窗口尺寸
  const { width } = useWindowSize();

  // 响应式网格配置
  const gridConfig = computed(() => {
    const screenWidth = width.value;

    // 根据屏幕宽度动态调整网格配置
    if (screenWidth >= 1920) {
      // 超大屏幕：6列
      return {
        gutter: 15,
        xs: 1,
        sm: 2,
        md: 3,
        lg: 4,
        xl: 5,
        xxl: 6,
      };
    }
    if (screenWidth >= 1600) {
      // 大屏幕：5列
      return {
        gutter: 15,
        xs: 1,
        sm: 2,
        md: 3,
        lg: 4,
        xl: 5,
        xxl: 5,
      };
    }
    if (screenWidth >= 1200) {
      // 中等屏幕：4列
      return {
        gutter: 15,
        xs: 1,
        sm: 2,
        md: 3,
        lg: 4,
        xl: 4,
        xxl: 4,
      };
    }
    if (screenWidth >= 768) {
      // 平板：3列
      return {
        gutter: 15,
        xs: 1,
        sm: 2,
        md: 3,
        lg: 3,
        xl: 3,
        xxl: 3,
      };
    }
    if (screenWidth >= 480) {
      // 手机横屏：2列
      return {
        gutter: 12,
        xs: 2,
        sm: 2,
        md: 2,
        lg: 2,
        xl: 2,
        xxl: 2,
      };
    }
    // 手机竖屏：1列
    return {
      gutter: 10,
      xs: 1,
      sm: 1,
      md: 1,
      lg: 1,
      xl: 1,
      xxl: 1,
    };
  });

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

  // 监听屏幕尺寸变化，输出调试信息
  watch(
    width,
    (newWidth) => {
      console.log(
        `Screen width changed to: ${newWidth}px, Grid columns will be adjusted accordingly`
      );
    },
    { immediate: true }
  );
</script>

<style scoped>
  .model-grid-container {
    width: 100%;
  }

  .enhanced-model-grid {
    width: 100%;
  }

  .enhanced-model-grid :deep(.arco-list-content) {
    width: 100%;
  }

  .enhanced-model-grid :deep(.arco-list-content-wrapper) {
    width: 100%;
  }

  .grid-item {
    height: 100%;
    padding: 0;
  }

  .grid-item :deep(.arco-list-item-content) {
    height: 100%;
    width: 100%;
  }

  /* 空状态样式 */
  .empty-state {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 60px 20px;
    text-align: center;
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

  /* 加载更多样式 */
  .load-more-section {
    margin-top: 24px;
    padding: 0 16px;
  }

  /* 响应式调整 */
  @media (max-width: 768px) {
    .empty-state {
      padding: 40px 16px;
    }

    .empty-icon {
      margin-bottom: 12px;
    }

    .empty-title {
      font-size: 14px;
    }

    .empty-description {
      font-size: 13px;
      margin-bottom: 20px;
    }

    .load-more-section {
      margin-top: 16px;
      padding: 0 12px;
    }
  }

  @media (max-width: 480px) {
    .empty-state {
      padding: 32px 12px;
    }

    .load-more-section {
      margin-top: 12px;
      padding: 0 8px;
    }
  }

  /* 确保网格项目等高 */
  .enhanced-model-grid :deep(.arco-row) {
    display: flex;
    flex-wrap: wrap;
  }

  .enhanced-model-grid :deep(.arco-col) {
    display: flex;
    flex-direction: column;
  }

  .enhanced-model-grid :deep(.arco-list-item) {
    height: 100%;
    display: flex;
    flex-direction: column;
  }
</style>
