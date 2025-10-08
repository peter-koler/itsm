# 模型管理组件说明

## 组件概述

本目录包含了优化后的模型管理卡片展示组件，实现了响应式网格布局和美观的卡片设计。

## 组件结构

### ModelCard.vue
**模型卡片组件**

#### 功能特性：
- ✅ 64x64像素的醒目模型图标
- ✅ 加粗显示的模型名称
- ✅ 较小字号的模型ID
- ✅ 简洁的边框和阴影效果
- ✅ 悬停动画效果
- ✅ 操作菜单（编辑、删除、查看详情）
- ✅ 状态指示器
- ✅ 响应式设计

#### Props：
- `modelData`: ConfigurationItemModel - 模型数据

#### Events：
- `edit`: 编辑模型
- `delete`: 删除模型
- `view-detail`: 查看详情
- `click`: 卡片点击

### ModelGrid.vue
**模型网格布局组件**

#### 功能特性：
- ✅ 响应式网格布局（根据屏幕尺寸自动调整列数）
- ✅ 15px卡片间距
- ✅ 空状态展示
- ✅ 加载更多功能
- ✅ 完全响应式设计

#### 响应式断点：
- **超大屏幕 (≥1920px)**: 6列
- **大屏幕 (≥1600px)**: 5列  
- **中等屏幕 (≥1200px)**: 4列
- **平板 (≥768px)**: 3列
- **手机横屏 (≥480px)**: 2列
- **手机竖屏 (<480px)**: 1列

#### Props：
- `modelList`: ConfigurationItemModel[] - 模型列表
- `loading`: boolean - 加载状态
- `selectedCategoryId`: number - 选中的分类ID
- `hasMore`: boolean - 是否有更多数据
- `loadingMore`: boolean - 加载更多状态

#### Events：
- `edit`: 编辑模型
- `delete`: 删除模型
- `view-detail`: 查看详情
- `card-click`: 卡片点击
- `add-model`: 添加模型
- `load-more`: 加载更多

## 使用方式

在模型管理页面中已经集成了这些组件：

```vue
<ModelGrid
  :model-list="modelList"
  :loading="modelLoading"
  :selected-category-id="selectedCategoryKeys[0]"
  :has-more="modelPagination.current * modelPagination.pageSize < modelPagination.total"
  :loading-more="false"
  @edit="handleEditModel"
  @delete="handleDeleteModel"
  @view-detail="handleViewModelDetail"
  @card-click="handleModelCardClick"
  @add-model="handleAddModel"
  @load-more="handleLoadMore"
/>
```

## 设计特点

### 视觉设计
- **现代化卡片设计**: 圆角边框、柔和阴影
- **悬停效果**: 卡片上移、阴影加深、图标缩放
- **颜色系统**: 使用CSS变量，支持主题切换
- **图标颜色映射**: 不同类型模型使用不同颜色

### 交互设计
- **点击反馈**: 卡片点击时的视觉反馈
- **操作菜单**: 右上角下拉菜单，包含编辑、删除、查看详情
- **状态指示**: 右上角状态标签显示启用/禁用状态

### 响应式设计
- **自适应布局**: 根据屏幕尺寸自动调整列数
- **移动端优化**: 在小屏幕设备上优化显示效果
- **触摸友好**: 适合触摸操作的按钮尺寸

## 性能优化

- **虚拟滚动**: 大量数据时的性能优化（可扩展）
- **懒加载**: 支持分页和加载更多
- **防抖搜索**: 搜索输入防抖处理
- **事件委托**: 优化事件处理性能

## 扩展性

组件设计具有良好的扩展性，可以轻松添加：
- 更多操作按钮
- 自定义卡片内容
- 不同的布局模式
- 拖拽排序功能
- 批量操作功能