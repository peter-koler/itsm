<template>
  <div class="relation-graph-container">
    <div class="graph-toolbar">
      <a-space>
        <a-button @click="handleRefresh">
          <template #icon>
            <icon-refresh />
          </template>
          刷新
        </a-button>
        <a-button @click="handleFitView">
          <template #icon>
            <icon-fullscreen />
          </template>
          适应画布
        </a-button>
        <a-button @click="handleZoomIn">
          <template #icon>
            <icon-plus />
          </template>
          放大
        </a-button>
        <a-button @click="handleZoomOut">
          <template #icon>
            <icon-minus />
          </template>
          缩小
        </a-button>
        <a-select
          v-model="layoutType"
          style="width: 120px"
          @change="handleLayoutChange"
        >
          <a-option value="force">力导向</a-option>
          <a-option value="dagre">层次布局</a-option>
          <a-option value="circular">环形布局</a-option>
          <a-option value="radial">辐射布局</a-option>
        </a-select>
      </a-space>
    </div>

    <div ref="graphContainer" class="graph-canvas"></div>

    <!-- 图例 -->
    <div class="graph-legend">
      <div class="legend-title">图例</div>
      <div class="legend-items">
        <div class="legend-item">
          <div class="legend-node active"></div>
          <span>当前配置项</span>
        </div>
        <div class="legend-item">
          <div class="legend-node normal"></div>
          <span>关联配置项</span>
        </div>
        <div class="legend-item">
          <div class="legend-edge"></div>
          <span>关系连线</span>
        </div>
      </div>
    </div>

    <!-- 节点详情面板 -->
    <div v-if="selectedNode" class="node-detail-panel">
      <div class="panel-header">
        <span class="panel-title">配置项详情</span>
        <a-button type="text" size="small" @click="selectedNode = null">
          <template #icon>
            <icon-close />
          </template>
        </a-button>
      </div>
      <div class="panel-content">
        <div class="detail-item">
          <label>CI编号:</label>
          <span>{{ selectedNode.ci_id }}</span>
        </div>
        <div class="detail-item">
          <label>名称:</label>
          <span>{{ selectedNode.name }}</span>
        </div>
        <div class="detail-item">
          <label>模型:</label>
          <span>{{ selectedNode.model?.display_name }}</span>
        </div>
        <div class="detail-item">
          <label>状态:</label>
          <a-tag :color="getStatusColor(selectedNode.status)">
            {{ getStatusText(selectedNode.status) }}
          </a-tag>
        </div>
        <div class="detail-item">
          <label>描述:</label>
          <span>{{ selectedNode.description || '无' }}</span>
        </div>
      </div>
      <div class="panel-actions">
        <a-button size="small" @click="handleViewNode(selectedNode)">
          查看详情
        </a-button>
        <a-button size="small" @click="handleEditNode(selectedNode)">
          编辑
        </a-button>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
  import { ref, onMounted, onUnmounted, nextTick, watch } from 'vue';
  import type { ConfigItem, ConfigItemRelation } from '@/api/config-repository';

  interface Props {
    configItem?: ConfigItem | null;
    relations?: ConfigItemRelation[];
    loading?: boolean;
  }

  interface Emits {
    (e: 'node-click', node: ConfigItem): void;
    (e: 'node-edit', node: ConfigItem): void;
    (e: 'refresh'): void;
    (e: 'nodeClick', node: ConfigItem): void;
    (e: 'nodeEdit', node: ConfigItem): void;
  }

  interface GraphNode {
    id: string;
    label: string;
    type: string;
    style?: any;
    data: ConfigItem;
    ci_id: string;
    name: string;
    model?: any;
    status: string;
    description?: string;
  }

  interface GraphEdge {
    id: string;
    source: string;
    target: string;
    label: string;
    style?: any;
  }

  const props = withDefaults(defineProps<Props>(), {
    configItem: null,
    relations: () => [],
    loading: false,
  });

  const emit = defineEmits<Emits>();

  const graphContainer = ref<HTMLDivElement>();
  const selectedNode = ref<GraphNode | null>(null);
  const layoutType = ref('force');
  const graph: any = null;

  // 更新图数据
  const updateGraphData = () => {
    if (!props.configItem || !props.relations) return;

    // 构建图数据
    const graphData: { nodes: GraphNode[]; edges: GraphEdge[] } = {
      nodes: [],
      edges: [],
    };

    // 添加中心节点
    const centerNode: GraphNode = {
      id: props.configItem.id,
      label: props.configItem.name,
      data: props.configItem,
      style: {
        fill: '#1890ff',
        stroke: '#096dd9',
      },
    };
    graphData.nodes.push(centerNode);

    // 添加关联节点和边
    props.relations.forEach((relation) => {
      // 确定目标节点
      const targetItem =
        relation.source_ci.id === props.configItem?.id
          ? relation.target_ci
          : relation.source_ci;

      // 添加节点（如果不存在）
      if (!graphData.nodes.find((node) => node.id === targetItem.id)) {
        const node: GraphNode = {
          id: targetItem.id,
          label: targetItem.name,
          data: targetItem,
          style: {
            fill: '#52c41a',
            stroke: '#389e0d',
          },
        };
        graphData.nodes.push(node);
      }

      // 添加边
      const edge: GraphEdge = {
        source: props.configItem.id,
        target: targetItem.id,
        label: relation.relation_type?.display_name || '',
        // @ts-expect-error: relation not explicitly in GraphEdge type
        data: relation,
      };
      graphData.edges.push(edge);
    });

    // 更新图
    if (graph) {
      graph.data(graphData);
      graph.render();
      // 避免 no-use-before-define，直接安全调用
      if (graph.fitView) graph.fitView();
    }
  };

  // 监听配置项和关系变化
  watch(
    [() => props.configItem, () => props.relations],
    () => {
      updateGraphData();
    },
    { immediate: true, deep: true }
  );

  // 工具栏事件处理
  const handleRefresh = () => {
    emit('refresh');
  };

  const handleFitView = () => {
    if (graph && graph.fitView) {
      graph.fitView();
    }
  };

  const handleZoomIn = () => {
    if (graph && graph.zoom) {
      const currentZoom = graph.getZoom();
      graph.zoomTo(currentZoom * 1.2);
    }
  };

  const handleZoomOut = () => {
    if (graph && graph.zoom) {
      const currentZoom = graph.getZoom();
      graph.zoomTo(currentZoom * 0.8);
    }
  };

  const handleLayoutChange = (layout: string) => {
    if (graph && graph.updateLayout) {
      graph.updateLayout(layout);
    }
  };

  // 创建简单的SVG图形作为备选方案
  const createSimpleGraph = () => {
    if (!graphContainer.value) return;

    const container = graphContainer.value;
    container.innerHTML = '';

    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('width', '100%');
    svg.setAttribute('height', '100%');
    svg.style.border = '1px solid #d9d9d9';
    svg.style.borderRadius = '6px';

    // 创建简单的节点和连线
    if (props.configItem) {
      // 中心节点
      const centerX = container.clientWidth / 2;
      const centerY = container.clientHeight / 2;

      const centerCircle = document.createElementNS(
        'http://www.w3.org/2000/svg',
        'circle'
      );
      centerCircle.setAttribute('cx', centerX.toString());
      centerCircle.setAttribute('cy', centerY.toString());
      centerCircle.setAttribute('r', '30');
      centerCircle.setAttribute('fill', '#1890ff');
      centerCircle.setAttribute('stroke', '#096dd9');
      centerCircle.setAttribute('stroke-width', '3');
      centerCircle.style.cursor = 'pointer';

      const centerText = document.createElementNS(
        'http://www.w3.org/2000/svg',
        'text'
      );
      centerText.setAttribute('x', centerX.toString());
      centerText.setAttribute('y', (centerY + 50).toString());
      centerText.setAttribute('text-anchor', 'middle');
      centerText.setAttribute('fill', '#333');
      centerText.textContent = props.configItem.name;

      svg.appendChild(centerCircle);
      svg.appendChild(centerText);

      // 添加关联节点
      props.relations.forEach((relation, index) => {
        const angle = (index * 2 * Math.PI) / props.relations.length;
        const radius = 120;
        const x = centerX + radius * Math.cos(angle);
        const y = centerY + radius * Math.sin(angle);

        // 连线
        const line = document.createElementNS(
          'http://www.w3.org/2000/svg',
          'line'
        );
        line.setAttribute('x1', centerX.toString());
        line.setAttribute('y1', centerY.toString());
        line.setAttribute('x2', x.toString());
        line.setAttribute('y2', y.toString());
        line.setAttribute('stroke', '#999');
        line.setAttribute('stroke-width', '2');

        // 节点圆
        const circle = document.createElementNS(
          'http://www.w3.org/2000/svg',
          'circle'
        );
        circle.setAttribute('cx', x.toString());
        circle.setAttribute('cy', y.toString());
        circle.setAttribute('r', '20');
        circle.setAttribute('fill', '#52c41a');
        circle.setAttribute('stroke', '#389e0d');
        circle.setAttribute('stroke-width', '2');
        circle.style.cursor = 'pointer';

        // 节点文本
        const text = document.createElementNS(
          'http://www.w3.org/2000/svg',
          'text'
        );
        text.setAttribute('x', x.toString());
        text.setAttribute('y', (y + 35).toString());
        text.setAttribute('text-anchor', 'middle');
        text.setAttribute('fill', '#333');
        text.textContent =
          relation.source_ci.id === props.configItem.id
            ? relation.target_ci.name
            : relation.source_ci.name;

        svg.appendChild(line);
        svg.appendChild(circle);
        svg.appendChild(text);
      });
    }

    container.appendChild(svg);
  };

  // 初始化图
  const initGraph = async () => {
    if (!graphContainer.value) return;

    try {
      // 由于G6可能还没有安装成功，我们先创建一个简单的SVG图形
      createSimpleGraph();
    } catch (error) {
      // console.warn('G6 not available, using fallback graph');
      createSimpleGraph();
    }
  };

  // 节点操作
  const handleViewNode = (node: GraphNode) => {
    emit('nodeClick', node.data);
  };

  const handleEditNode = (node: GraphNode) => {
    emit('nodeEdit', node.data);
  };

  // 获取状态颜色和文本
  const getStatusColor = (status: string) => {
    const colorMap: Record<string, string> = {
      active: 'green',
      inactive: 'orange',
      deprecated: 'red',
    };
    return colorMap[status] || 'gray';
  };

  const getStatusText = (status: string) => {
    const textMap: Record<string, string> = {
      active: '启用',
      inactive: '停用',
      deprecated: '已废弃',
    };
    return textMap[status] || status;
  };

  onMounted(() => {
    nextTick(() => {
      initGraph();
    });
  });

  onUnmounted(() => {
    if (graph && graph.destroy) {
      graph.destroy();
    }
  });
</script>

<style lang="less" scoped>
  .relation-graph-container {
    position: relative;
    width: 100%;
    height: 600px;
    border: 1px solid var(--color-border-2);
    border-radius: 6px;
    background-color: var(--color-bg-1);
  }

  .graph-toolbar {
    position: absolute;
    top: 16px;
    left: 16px;
    z-index: 10;
    background-color: var(--color-bg-1);
    padding: 8px;
    border-radius: 6px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  }

  .graph-canvas {
    width: 100%;
    height: 100%;
  }

  .graph-legend {
    position: absolute;
    top: 16px;
    right: 16px;
    z-index: 10;
    background-color: var(--color-bg-1);
    padding: 12px;
    border-radius: 6px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
    min-width: 120px;

    .legend-title {
      font-weight: 500;
      margin-bottom: 8px;
      color: var(--color-text-1);
    }

    .legend-items {
      .legend-item {
        display: flex;
        align-items: center;
        margin-bottom: 6px;
        font-size: 12px;
        color: var(--color-text-2);

        &:last-child {
          margin-bottom: 0;
        }

        .legend-node {
          width: 12px;
          height: 12px;
          border-radius: 50%;
          margin-right: 8px;

          &.active {
            background-color: #1890ff;
            border: 2px solid #096dd9;
          }

          &.normal {
            background-color: #52c41a;
            border: 2px solid #389e0d;
          }
        }

        .legend-edge {
          width: 20px;
          height: 2px;
          background-color: #722ed1;
          margin-right: 8px;
          position: relative;

          &::after {
            content: '';
            position: absolute;
            right: -4px;
            top: -2px;
            width: 0;
            height: 0;
            border-left: 4px solid #722ed1;
            border-top: 3px solid transparent;
            border-bottom: 3px solid transparent;
          }
        }
      }
    }
  }

  .node-detail-panel {
    position: absolute;
    bottom: 16px;
    right: 16px;
    z-index: 10;
    background-color: var(--color-bg-1);
    border: 1px solid var(--color-border-2);
    border-radius: 6px;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
    width: 280px;

    .panel-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 12px 16px;
      border-bottom: 1px solid var(--color-border-2);

      .panel-title {
        font-weight: 500;
        color: var(--color-text-1);
      }
    }

    .panel-content {
      padding: 16px;

      .detail-item {
        display: flex;
        margin-bottom: 12px;

        &:last-child {
          margin-bottom: 0;
        }

        label {
          width: 60px;
          font-size: 12px;
          color: var(--color-text-3);
          flex-shrink: 0;
        }

        span {
          font-size: 12px;
          color: var(--color-text-1);
          word-break: break-all;
        }
      }
    }

    .panel-actions {
      padding: 12px 16px;
      border-top: 1px solid var(--color-border-2);
      display: flex;
      gap: 8px;
    }
  }
</style>
