<template>
  <div class="unique-constraint-detail">
    <!-- 基本信息 -->
    <div class="detail-section">
      <h4>基本信息</h4>
      <div class="info-grid">
        <div class="info-item">
          <span class="label">约束名称：</span>
          <span class="value">{{ constraint.name }}</span>
        </div>
        <div class="info-item">
          <span class="label">所属模型：</span>
          <span class="value">{{ getModelName(constraint.modelId) }}</span>
        </div>
        <div class="info-item">
          <span class="label">约束状态：</span>
          <a-tag :color="constraint.enabled ? 'green' : 'red'">
            {{ constraint.enabled ? '启用' : '禁用' }}
          </a-tag>
        </div>
        <div class="info-item">
          <span class="label">约束类型：</span>
          <a-tag :color="constraint.isSystem ? 'blue' : 'orange'">
            {{ constraint.isSystem ? '系统约束' : '自定义约束' }}
          </a-tag>
        </div>
      </div>

      <div v-if="constraint.description" class="description">
        <span class="label">约束描述：</span>
        <p class="value">{{ constraint.description }}</p>
      </div>
    </div>

    <!-- 约束字段 -->
    <div class="detail-section">
      <h4>约束字段</h4>
      <div class="fields-info">
        <div class="fields-list">
          <div
            v-for="(field, index) in constraintFields"
            :key="field.id"
            class="field-card"
          >
            <div class="field-header">
              <span class="field-order">{{ index + 1 }}</span>
              <div class="field-info">
                <span class="field-name">{{ field.name }}</span>
                <span class="field-code">{{ field.code }}</span>
              </div>
              <div class="field-type">
                <a-tag size="small">{{ getFieldTypeLabel(field.type) }}</a-tag>
              </div>
            </div>
          </div>
        </div>

        <div class="constraint-logic">
          <h5>约束逻辑</h5>
          <div class="logic-description">
            <p v-if="constraint.fields.length === 1">
              <strong>单字段约束：</strong>
              确保字段
              <code>{{ constraintFields[0]?.name }}</code> 的值在模型中唯一。
            </p>
            <p v-else>
              <strong>组合字段约束：</strong>
              确保字段组合
              <code v-for="(field, index) in constraintFields" :key="field.id">
                {{ field.name
                }}<span v-if="index < constraintFields.length - 1"> + </span>
              </code>
              的值在模型中唯一。
            </p>
          </div>
        </div>
      </div>
    </div>

    <!-- 使用统计 -->
    <div class="detail-section">
      <h4>使用统计</h4>
      <div class="stats-grid">
        <div class="stat-item">
          <div class="stat-value">{{ stats.totalRecords }}</div>
          <div class="stat-label">总记录数</div>
        </div>
        <div class="stat-item">
          <div class="stat-value">{{ stats.uniqueValues }}</div>
          <div class="stat-label">唯一值数量</div>
        </div>
        <div class="stat-item">
          <div class="stat-value">{{ stats.violations }}</div>
          <div class="stat-label">违反次数</div>
        </div>
        <div class="stat-item">
          <div class="stat-value">{{ stats.lastCheck }}</div>
          <div class="stat-label">最后检查</div>
        </div>
      </div>
    </div>

    <!-- 违反记录 -->
    <div v-if="violations.length > 0" class="detail-section">
      <h4>违反记录</h4>
      <div class="violations-list">
        <a-alert
          v-for="violation in violations"
          :key="violation.id"
          type="warning"
          :show-icon="true"
          class="violation-item"
        >
          <template #title> 违反约束：{{ violation.message }} </template>
          <div class="violation-details">
            <p><strong>记录ID：</strong>{{ violation.recordId }}</p>
            <p><strong>冲突值：</strong>{{ violation.conflictValue }}</p>
            <p><strong>发生时间：</strong>{{ violation.occurredAt }}</p>
          </div>
        </a-alert>
      </div>
    </div>

    <!-- 操作历史 -->
    <div class="detail-section">
      <h4>操作历史</h4>
      <a-timeline>
        <a-timeline-item
          v-for="history in operationHistory"
          :key="history.id"
          :dot-color="getHistoryDotColor(history.action)"
        >
          <template #dot>
            <component :is="getHistoryIcon(history.action)" :size="14" />
          </template>
          <div class="history-item">
            <div class="history-header">
              <span class="history-action">{{
                getHistoryActionLabel(history.action)
              }}</span>
              <span class="history-time">{{ history.createdAt }}</span>
            </div>
            <div class="history-details">
              <p>操作人：{{ history.operator }}</p>
              <p v-if="history.description">{{ history.description }}</p>
            </div>
          </div>
        </a-timeline-item>
      </a-timeline>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { ref, computed, onMounted } from 'vue';

  // 接口定义
  interface UniqueConstraint {
    id: string;
    name: string;
    description?: string;
    modelId: string;
    fields: string[];
    isSystem: boolean;
    enabled: boolean;
    createdAt: string;
    updatedAt: string;
  }

  interface Model {
    id: string;
    name: string;
    attributes: Array<{
      id: string;
      name: string;
      code: string;
      type: string;
    }>;
  }

  interface Field {
    id: string;
    name: string;
    code: string;
    type: string;
  }

  interface ConstraintStats {
    totalRecords: number;
    uniqueValues: number;
    violations: number;
    lastCheck: string;
  }

  interface Violation {
    id: string;
    recordId: string;
    message: string;
    conflictValue: string;
    occurredAt: string;
  }

  interface OperationHistory {
    id: string;
    action: 'create' | 'update' | 'enable' | 'disable' | 'delete';
    operator: string;
    description?: string;
    createdAt: string;
  }

  const props = defineProps<{
    constraint: UniqueConstraint;
    modelList: Model[];
  }>();

  // 响应式数据
  const stats = ref<ConstraintStats>({
    totalRecords: 0,
    uniqueValues: 0,
    violations: 0,
    lastCheck: '-',
  });

  const violations = ref<Violation[]>([]);
  const operationHistory = ref<OperationHistory[]>([]);

  // 计算属性
  const constraintFields = computed(() => {
    const model = props.modelList.find(
      (m) => m.id === props.constraint.modelId
    );
    if (!model) return [];

    return props.constraint.fields
      .map((fieldId) =>
        model.attributes.find(
          (attr) => attr.id === fieldId || attr.code === fieldId
        )
      )
      .filter(Boolean) as Field[];
  });

  // 获取模型名称
  const getModelName = (modelId: string) => {
    const model = props.modelList.find((m) => m.id === modelId);
    return model?.name || '未知模型';
  };

  // 获取字段类型标签
  const getFieldTypeLabel = (type: string) => {
    const typeLabels: Record<string, string> = {
      text: '文本',
      number: '数字',
      date: '日期',
      select: '选择',
      boolean: '布尔',
      reference: '引用',
    };
    return typeLabels[type] || type;
  };

  // 获取历史记录图标
  const getHistoryIcon = (action: string) => {
    const icons: Record<string, string> = {
      create: 'icon-plus',
      update: 'icon-edit',
      enable: 'icon-check',
      disable: 'icon-close',
      delete: 'icon-delete',
    };
    return icons[action] || 'icon-info';
  };

  // 获取历史记录点颜色
  const getHistoryDotColor = (action: string) => {
    const colors: Record<string, string> = {
      create: 'green',
      update: 'blue',
      enable: 'green',
      disable: 'orange',
      delete: 'red',
    };
    return colors[action] || 'gray';
  };

  // 获取历史记录操作标签
  const getHistoryActionLabel = (action: string) => {
    const labels: Record<string, string> = {
      create: '创建约束',
      update: '更新约束',
      enable: '启用约束',
      disable: '禁用约束',
      delete: '删除约束',
    };
    return labels[action] || action;
  };

  // 加载统计数据
  const loadStats = async () => {
    try {
      // 模拟数据
      stats.value = {
        totalRecords: 1250,
        uniqueValues: 1248,
        violations: 2,
        lastCheck: '2024-01-15 14:30:00',
      };
    } catch (error) {
      console.error('加载统计数据失败:', error);
    }
  };

  // 加载违反记录
  const loadViolations = async () => {
    try {
      // 模拟数据
      violations.value = [
        {
          id: '1',
          recordId: 'CI001',
          message: 'IP地址重复',
          conflictValue: '192.168.1.100',
          occurredAt: '2024-01-15 10:30:00',
        },
        {
          id: '2',
          recordId: 'CI002',
          message: 'IP地址重复',
          conflictValue: '192.168.1.100',
          occurredAt: '2024-01-15 11:15:00',
        },
      ];
    } catch (error) {
      console.error('加载违反记录失败:', error);
    }
  };

  // 加载操作历史
  const loadOperationHistory = async () => {
    try {
      // 模拟数据
      operationHistory.value = [
        {
          id: '1',
          action: 'create',
          operator: '张三',
          description: '创建IP地址唯一性约束',
          createdAt: '2024-01-10 09:00:00',
        },
        {
          id: '2',
          action: 'update',
          operator: '李四',
          description: '更新约束描述信息',
          createdAt: '2024-01-12 14:20:00',
        },
        {
          id: '3',
          action: 'enable',
          operator: '王五',
          description: '启用约束检查',
          createdAt: '2024-01-15 08:30:00',
        },
      ];
    } catch (error) {
      console.error('加载操作历史失败:', error);
    }
  };

  // 组件挂载
  onMounted(() => {
    loadStats();
    loadViolations();
    loadOperationHistory();
  });
</script>

<style scoped>
  .unique-constraint-detail {
    max-height: 70vh;
    overflow-y: auto;
  }

  .detail-section {
    margin-bottom: 32px;
    padding-bottom: 24px;
    border-bottom: 1px solid #f2f3f5;
  }

  .detail-section:last-child {
    border-bottom: none;
    margin-bottom: 0;
  }

  .detail-section h4 {
    margin: 0 0 20px 0;
    font-size: 16px;
    font-weight: 600;
    color: #1d2129;
  }

  .detail-section h5 {
    margin: 16px 0 12px 0;
    font-size: 14px;
    font-weight: 600;
    color: #4e5969;
  }

  /* 基本信息 */
  .info-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 16px;
    margin-bottom: 16px;
  }

  .info-item {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .info-item .label {
    font-size: 14px;
    color: #4e5969;
    font-weight: 500;
    min-width: 80px;
  }

  .info-item .value {
    font-size: 14px;
    color: #1d2129;
  }

  .description {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .description .label {
    font-size: 14px;
    color: #4e5969;
    font-weight: 500;
  }

  .description .value {
    font-size: 14px;
    color: #1d2129;
    line-height: 1.5;
    margin: 0;
  }

  /* 约束字段 */
  .fields-info {
    display: flex;
    flex-direction: column;
    gap: 24px;
  }

  .fields-list {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .field-card {
    border: 1px solid #e5e6eb;
    border-radius: 8px;
    padding: 16px;
    background: #fafbfc;
  }

  .field-header {
    display: flex;
    align-items: center;
    gap: 12px;
  }

  .field-order {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 24px;
    height: 24px;
    background: #1890ff;
    color: white;
    border-radius: 50%;
    font-size: 12px;
    font-weight: 600;
  }

  .field-info {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  .field-name {
    font-size: 14px;
    font-weight: 500;
    color: #1d2129;
  }

  .field-code {
    font-size: 12px;
    color: #86909c;
    font-family: 'Monaco', 'Menlo', monospace;
  }

  .field-type {
    display: flex;
    align-items: center;
  }

  .constraint-logic {
    padding: 16px;
    background: #f0f8ff;
    border: 1px solid #bae7ff;
    border-radius: 8px;
  }

  .logic-description p {
    margin: 0;
    font-size: 14px;
    line-height: 1.5;
    color: #1d2129;
  }

  .logic-description code {
    background: #fff7e6;
    border: 1px solid #ffd591;
    border-radius: 4px;
    padding: 2px 6px;
    font-size: 12px;
    color: #d46b08;
  }

  /* 使用统计 */
  .stats-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 16px;
  }

  .stat-item {
    text-align: center;
    padding: 20px;
    background: #fafbfc;
    border: 1px solid #e5e6eb;
    border-radius: 8px;
  }

  .stat-value {
    font-size: 24px;
    font-weight: 600;
    color: #1890ff;
    margin-bottom: 8px;
  }

  .stat-label {
    font-size: 12px;
    color: #86909c;
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }

  /* 违反记录 */
  .violations-list {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .violation-item {
    border-radius: 8px;
  }

  .violation-details {
    margin-top: 8px;
  }

  .violation-details p {
    margin: 4px 0;
    font-size: 13px;
    color: #4e5969;
  }

  /* 操作历史 */
  .history-item {
    padding-left: 8px;
  }

  .history-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 4px;
  }

  .history-action {
    font-size: 14px;
    font-weight: 500;
    color: #1d2129;
  }

  .history-time {
    font-size: 12px;
    color: #86909c;
  }

  .history-details p {
    margin: 2px 0;
    font-size: 13px;
    color: #4e5969;
  }

  /* 响应式设计 */
  @media (max-width: 768px) {
    .info-grid {
      grid-template-columns: 1fr;
      gap: 12px;
    }

    .stats-grid {
      grid-template-columns: repeat(2, 1fr);
      gap: 12px;
    }

    .field-header {
      flex-direction: column;
      align-items: flex-start;
      gap: 8px;
    }

    .history-header {
      flex-direction: column;
      align-items: flex-start;
      gap: 4px;
    }
  }

  @media (max-width: 480px) {
    .stats-grid {
      grid-template-columns: 1fr;
    }
  }

  /* 时间线样式优化 */
  :deep(.arco-timeline-item-content) {
    padding-bottom: 16px;
  }

  :deep(.arco-timeline-item-dot) {
    border-width: 2px;
  }

  /* 标签样式 */
  :deep(.arco-tag) {
    border-radius: 4px;
    font-size: 12px;
  }

  /* 警告框样式 */
  :deep(.arco-alert) {
    border-radius: 8px;
  }

  :deep(.arco-alert-title) {
    font-weight: 500;
  }
</style>
