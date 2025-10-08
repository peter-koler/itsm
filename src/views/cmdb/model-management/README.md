# CMDB 模型管理系统使用指南

## 概述

本系统提供了完整的CMDB模型管理功能，包括可视化表单设计器、模型卡片展示、属性管理等核心功能。

## 功能特性

### 1. 优化的模型卡片展示
- **响应式网格布局**：支持3-10个卡片每行，根据屏幕尺寸自动调整
- **美观的卡片设计**：64x64像素图标、醒目的模型名称、简洁的边框和阴影效果
- **交互式操作**：悬停效果、点击跳转、下拉菜单操作

### 2. 可视化表单设计器
- **拖拽式设计**：从左侧控件库拖拽控件到画布
- **丰富的控件类型**：文本、下拉、单选、复选、开关、数字、日期、用户、引用、图片、文件等
- **实时预览**：支持桌面端、平板、手机三种预览模式
- **属性配置**：右侧面板提供详细的属性配置选项

### 3. 模板管理
- **预定义模板**：提供常用的属性模板
- **模板分类**：按业务场景分类管理模板
- **一键应用**：快速应用模板到当前模型

### 4. 唯一性约束
- **字段组合约束**：支持多字段组合的唯一性约束
- **系统约束**：内置系统级约束，不可删除
- **约束管理**：可视化的约束管理界面

## 文件结构

```
itsm/src/views/cmdb/model-management/
├── index.vue                           # 主页面
├── components/
│   ├── ModelCard.vue                   # 基础模型卡片组件
│   ├── ModelGrid.vue                   # 基础网格布局组件
│   ├── OptimizedModelCard.vue          # 优化的模型卡片组件
│   ├── OptimizedModelGrid.vue          # 优化的网格布局组件（CSS Grid）
│   └── FlexModelGrid.vue               # 弹性网格布局组件（Flexbox）
├── locale/
│   └── zh-CN.ts                        # 中文国际化文件
└── README.md                           # 使用指南

itsm/src/views/cmdb/model-detail/
├── index.vue                           # 模型详情主页面
├── components/
│   ├── AttributeConfigPanel.vue        # 属性配置面板
│   ├── AttributePreview.vue            # 属性预览组件
│   ├── AttributeDesigner.vue           # 属性设计器
│   ├── BasicInfoModal.vue              # 基本信息编辑对话框
│   ├── UniqueConstraintsModal.vue      # 唯一性约束管理对话框
│   ├── PreviewModal.vue                # 表单预览对话框
│   └── AttributeTemplateModal.vue      # 属性模板选择对话框
└── locale/
    └── zh-CN.ts                        # 中文国际化文件

itsm/src/api/cmdb/
├── index.ts                            # API统一导出
├── model.ts                            # 模型相关API
├── model-attribute.ts                  # 模型属性API
├── enhanced-api.ts                     # 增强功能API
├── relation-type.ts                    # 关系类型API
├── trigger.ts                          # 触发器API
└── expiry-record.ts                    # 过期记录API
```

## 使用方法

### 1. 模型卡片展示

#### 基础用法
```vue
<template>
  <OptimizedModelGrid
    :models="models"
    :loading="loading"
    @card-click="handleCardClick"
    @edit="handleEdit"
    @delete="handleDelete"
    @view-detail="handleViewDetail"
  />
</template>

<script setup>
import OptimizedModelGrid from './components/OptimizedModelGrid.vue';

const models = ref([]);
const loading = ref(false);

const handleCardClick = (model) => {
  // 处理卡片点击，自动跳转到详情页
  console.log('点击模型:', model);
};
</script>
```

#### 响应式断点配置
系统提供了10个响应式断点，确保在不同屏幕尺寸下的最佳展示效果：

- **≥1920px**: 10列
- **≥1600px**: 8列  
- **≥1400px**: 7列
- **≥1200px**: 6列
- **≥1024px**: 5列
- **≥768px**: 4列
- **≥640px**: 3列
- **≥480px**: 2列
- **<480px**: 1列

### 2. 表单设计器

#### 进入编辑模式
1. 点击模型卡片进入模型详情页
2. 点击"编辑属性"按钮进入编辑模式
3. 左侧显示控件库，中间是画布区域，右侧是属性配置面板

#### 添加控件
1. 从左侧控件库拖拽控件到画布
2. 在右侧配置面板中设置控件属性
3. 支持的控件类型：
   - **基本控件**：文本、多行文本、下拉选择、单选、复选、开关、数字、日期
   - **高级控件**：用户选择、引用选择、图片上传、文件上传
   - **布局控件**：分组、表格

#### 属性配置
每个控件都有丰富的配置选项：
- **基本配置**：名称、类型、是否必填、布局比例
- **控件配置**：占位符、默认值、选项列表、验证规则等
- **高级配置**：显示长度、唯一性约束、关联模型等

### 3. 预览功能

#### 多设备预览
- **桌面端预览**：完整的表单布局
- **平板预览**：适配平板屏幕的布局
- **手机预览**：移动端优化的单列布局

#### 表单验证
- 支持实时表单验证
- 显示验证错误信息
- 支持自定义验证规则

### 4. 模板管理

#### 使用模板
1. 在编辑模式下点击"使用模板"
2. 选择合适的模板分类
3. 预览模板内容
4. 点击应用模板

#### 模板分类
- **基础模板**：常用的基础属性组合
- **业务模板**：特定业务场景的属性模板
- **行业模板**：行业标准的属性模板

### 5. 唯一性约束

#### 创建约束
1. 在编辑模式下点击"唯一性约束"
2. 点击"添加约束"
3. 选择参与约束的字段组合
4. 设置约束名称和描述

#### 约束类型
- **单字段约束**：单个字段的唯一性
- **组合约束**：多个字段组合的唯一性
- **系统约束**：系统内置约束，不可修改

## API 接口

### 模型管理
```typescript
// 获取模型详情
const model = await getConfigurationItemModel(modelId);

// 更新模型信息
await updateConfigurationItemModel(modelId, updateData);

// 导出模型
await exportModel(modelId, 'json');
```

### 属性管理
```typescript
// 获取模型属性
const attributes = await getModelAttributes(modelId);

// 创建属性
const newAttribute = await createAttribute(attributeData);

// 更新属性排序
await updateAttributeOrders(modelId, orderData);
```

### 约束管理
```typescript
// 获取唯一性约束
const constraints = await getUniqueConstraints(modelId);

// 创建约束
await createUniqueConstraint(constraintData);
```

### 模板管理
```typescript
// 获取模板列表
const templates = await getAttributeTemplates();

// 应用模板
await applyTemplateToModel(modelId, templateId);
```

## 样式定制

### CSS 变量
系统使用CSS变量进行主题定制：

```css
:root {
  --color-primary: #1890ff;
  --color-primary-light-1: #e6f7ff;
  --color-border-2: #e5e6eb;
  --color-fill-1: #f7f8fa;
  --color-text-1: #1d2129;
  --color-text-3: #86909c;
}
```

### 响应式设计
所有组件都采用响应式设计，支持不同屏幕尺寸：

```css
/* 桌面端 */
@media (min-width: 1200px) {
  .model-card { min-height: 180px; }
}

/* 平板 */
@media (max-width: 768px) {
  .model-card { min-height: 160px; }
}

/* 手机 */
@media (max-width: 480px) {
  .model-card { min-height: 140px; }
}
```

## 最佳实践

### 1. 模型设计
- **合理分类**：按业务领域对模型进行分类
- **命名规范**：使用清晰、一致的命名规范
- **属性设计**：合理设置必填项和验证规则

### 2. 性能优化
- **懒加载**：大量数据时使用分页和懒加载
- **缓存策略**：合理使用缓存减少API调用
- **图片优化**：使用适当尺寸的图标

### 3. 用户体验
- **响应式设计**：确保在不同设备上的良好体验
- **加载状态**：提供清晰的加载和错误状态
- **操作反馈**：及时的操作成功/失败反馈

## 故障排除

### 常见问题

1. **卡片点击无响应**
   - 检查路由配置是否正确
   - 确认模型ID是否有效

2. **拖拽功能不工作**
   - 检查是否在编辑模式
   - 确认浏览器支持拖拽API

3. **预览显示异常**
   - 检查属性配置是否完整
   - 确认控件类型是否支持

4. **样式显示问题**
   - 检查CSS变量是否正确定义
   - 确认响应式断点是否生效

### 调试技巧

1. **开启开发者工具**：查看控制台错误信息
2. **网络面板**：检查API请求是否正常
3. **Vue DevTools**：查看组件状态和数据流
4. **响应式测试**：使用浏览器的设备模拟功能

## 更新日志

### v1.0.0 (2024-01-15)
- ✨ 新增优化的模型卡片展示组件
- ✨ 新增可视化表单设计器
- ✨ 新增多设备预览功能
- ✨ 新增属性模板管理
- ✨ 新增唯一性约束管理
- 🐛 修复ESLint代码规范问题
- 🎨 优化响应式布局和用户体验

## 技术支持

如有问题或建议，请联系开发团队或提交Issue。

---

*本文档持续更新中，最后更新时间：2024-01-15*