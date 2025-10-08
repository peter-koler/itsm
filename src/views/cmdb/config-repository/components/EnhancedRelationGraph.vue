<template>
  <div class="enhanced-relation-graph">
    <!-- 工具栏 -->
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

        <!-- 筛选控件 -->
        <a-select
          v-model="filterModel"
          placeholder="筛选模型"
          style="width: 150px"
          allow-clear
          @change="handleFilterChange"
        >
          <a-option
            v-for="model in availableModels"
            :key="model.id"
            :value="model.id"
            :label="model.display_name"
          />
        </a-select>

        <a-select
          v-model="filterRelationType"
          placeholder="筛选关系类型"
          style="width: 150px"
          allow-clear
          @change="handleFilterChange"
        >
          <a-option
            v-for="relType in availableRelationTypes"
            :key="relType.id"
            :value="relType.id"
            :label="relType.display_name"
          />
        </a-select>

        <a-input-number
          v-model="maxDepth"
          :min="1"
          :max="5"
          :step="1"
          mode="button"
          style="width: 100px"
          @change="handleDepthChange"
        >
          <template #suffix>层级</template>
        </a-input-number>
      </a-space>
    </div>

    <!-- 图谱画布 -->
    <div ref="graphContainer" class="graph-canvas"></div>

    <!-- 节点详情面板 -->
    <div v-if="selectedNode" class="node-detail-panel">
      <div class="panel-header">
        <h3>{{ selectedNode.label }}</h3>
        <a-button size="small" @click="selectedNode = null">
          <icon-close />
        </a-button>
      </div>

      <div class="panel-content">
        <div class="detail-item">
          <label>CI编号:</label>
          <span>{{ selectedNode.ci_id }}</span>
        </div>
        <div class="detail-item">
          <label>模型:</label>
          <span>{{ selectedNode.model?.display_name || '未知' }}</span>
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

        <a-divider v-if="selectedNodeAttributes.length > 0">属性信息</a-divider>

        <div
          v-for="attr in selectedNodeAttributes"
          :key="attr.id"
          class="attribute-item"
        >
          <div class="attribute-label">{{ attr.attribute?.name }}:</div>
          <div class="attribute-value">{{ formatAttributeValue(attr) }}</div>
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

    <!-- 图例 -->
    <div class="graph-legend">
      <div class="legend-item">
        <div class="legend-color" style="background-color: #1890ff"></div>
        <span>中心节点</span>
      </div>
      <div class="legend-item">
        <div class="legend-color" style="background-color: #f5222d"></div>
        <span>选中节点</span>
      </div>
      <div
        v-for="(model, index) in availableModels"
        :key="model.id"
        class="legend-item"
      >
        <div
          class="legend-color"
          :style="{
            backgroundColor: getModelColors(index)[0],
            borderColor: getModelColors(index)[1],
          }"
        ></div>
        <span>{{ model.display_name }}</span>
      </div>
    </div>

    <!-- 小地图 -->
    <div class="minimap-container">
      <div ref="minimapContainer" class="minimap"></div>
    </div>
  </div>
</template>

<script lang="ts" setup>
  import { ref, computed, onMounted, onUnmounted, nextTick, watch } from 'vue';
  import { Message } from '@arco-design/web-vue';
  import type { ConfigItem, ConfigItemRelation } from '@/api/config-repository';
  import {
    getConfigItemAttributes,
    getConfigItemTopology,
  } from '@/api/config-repository';

  // Props 定义
  interface Props {
    configItem?: ConfigItem | null;
    relations?: ConfigItemRelation[];
    loading?: boolean;
  }

  const props = withDefaults(defineProps<Props>(), {
    configItem: null,
    relations: () => [],
    loading: false,
  });

  // Emits 定义
  const emit = defineEmits<{
    nodeClick: [node: ConfigItem];
    nodeEdit: [node: ConfigItem];
    refresh: [];
  }>();

  // 图数据类型定义
  interface GraphNode {
    id: string;
    label: string;
    type?: string;
    data: ConfigItem;
    ci_id: string;
    name: string;
    model?: any;
    status: string;
    description?: string;
    depth?: number;
    model_id?: string;
  }

  interface GraphEdge {
    id: string;
    source: string;
    target: string;
    label?: string;
    data: ConfigItemRelation;
  }

  // 响应式数据
  const graphContainer = ref<HTMLDivElement>();
  const minimapContainer = ref<HTMLDivElement>();
  const selectedNode = ref<GraphNode | null>(null);
  const selectedNodeAttributes = ref<any[]>([]);
  const layoutType = ref('force');
  const filterModel = ref<string>();
  const filterRelationType = ref<string>();
  const maxDepth = ref(2);

  // 图数据
  const graphData = ref<{
    nodes: GraphNode[];
    edges: GraphEdge[];
  }>({
    nodes: [],
    edges: [],
  });

  // G6 实例
  let graph: any = null;
  let minimap: any = null;

  // 工具函数
  const getStatusText = (status: string) => {
    const textMap: Record<string, string> = {
      active: '启用',
      inactive: '停用',
      deprecated: '已废弃',
    };
    return textMap[status] || status;
  };

  const getStatusColor = (status: string) => {
    const colorMap: Record<string, string> = {
      active: 'green',
      inactive: 'orange',
      deprecated: 'red',
    };
    return colorMap[status] || 'gray';
  };

  const getModelColors = (index: number) => {
    const colors = [
      ['#52c41a', '#389e0d'],
      ['#1890ff', '#096dd9'],
      ['#722ed1', '#531dab'],
      ['#fa8c16', '#d46b08'],
      ['#eb2f96', '#c41d7f'],
    ];
    return colors[index % colors.length];
  };

  // 可用的模型和关系类型
  const availableModels = computed(() => {
    const models = new Map();
    graphData.value.nodes.forEach((node) => {
      if (node.model) {
        models.set(node.model.id, node.model);
      }
    });
    return Array.from(models.values());
  });

  const availableRelationTypes = computed(() => {
    const relationTypes = new Map();
    graphData.value.edges.forEach((edge) => {
      if (edge.data?.relation_type) {
        relationTypes.set(edge.data.relation_type.id, edge.data.relation_type);
      }
    });
    return Array.from(relationTypes.values());
  });

  const getNodeStyle = (node: GraphNode) => {
    const baseStyle = {
      lineWidth: 2,
      fontSize: 12,
    };

    if (node.type === 'center') {
      return {
        ...baseStyle,
        fill: '#1890ff',
        stroke: '#096dd9',
      };
    }
    if (node.type === 'selected') {
      return {
        ...baseStyle,
        fill: '#f5222d',
        stroke: '#cf1322',
      };
    }
    const modelIndex = availableModels.value.findIndex(
      (m) => m.id === node.model?.id
    );
    const colors = getModelColors(modelIndex >= 0 ? modelIndex : 0);
    return {
      ...baseStyle,
      fill: colors[0],
      stroke: colors[1],
    };
  };

  const getEdgeStyle = (edge: GraphEdge) => {
    // 根据关系类型设置不同颜色
    const relationTypeColors: Record<string, string> = {
      depends_on: '#722ed1',
      contains: '#52c41a',
      connects_to: '#1890ff',
      manages: '#fa8c16',
    };

    const color = edge.data?.relation_type?.name
      ? relationTypeColors[edge.data.relation_type.name] || '#722ed1'
      : '#722ed1';

    return {
      stroke: color,
      lineWidth: 2,
      endArrow: {
        path: 'M 0,0 L 8,4 L 8,-4 Z',
        fill: color,
      },
    };
  };

  const formatAttributeValue = (attr: any) => {
    if (!attr.value) return '无';
    if (typeof attr.value === 'object') {
      return JSON.stringify(attr.value);
    }
    return attr.value.toString();
  };

  // 加载节点属性
  const loadNodeAttributes = async (nodeId: string) => {
    try {
      const { data } = await getConfigItemAttributes(nodeId);
      selectedNodeAttributes.value = data;
    } catch (error) {
      console.error('Failed to load node attributes:', error);
      selectedNodeAttributes.value = [];
      Message.error('加载节点属性失败');
    }
  };

  // 过滤函数
  const applyFilters = () => {
    let filteredNodes = [...graphData.value.nodes];
    let filteredEdges = [...graphData.value.edges];

    // 模型筛选
    if (filterModel.value) {
      filteredNodes = filteredNodes.filter(
        (node) => node.type === 'center' || node.model?.id === filterModel.value
      );
    }

    // 关系类型筛选
    if (filterRelationType.value) {
      filteredEdges = filteredEdges.filter(
        (edge) => edge.data?.relation_type?.id === filterRelationType.value
      );
    }

    // 深度筛选
    filteredNodes = filteredNodes.filter(
      (node) => node.type === 'center' || (node.depth || 0) <= maxDepth.value
    );

    // 更新边，只保留两端节点都存在的边
    const nodeIds = new Set(filteredNodes.map((n) => n.id));
    filteredEdges = filteredEdges.filter(
      (edge) => nodeIds.has(edge.source) && nodeIds.has(edge.target)
    );

    // 更新图数据
    if (graph) {
      graph.data({
        nodes: filteredNodes.map((node) => ({
          ...node,
          style: getNodeStyle(node),
        })),
        edges: filteredEdges.map((edge) => ({
          ...edge,
          style: getEdgeStyle(edge),
        })),
      });
      graph.render();
    }
  };

  // 事件处理函数 - 提前定义
  const handleFitView = () => {
    if (graph) {
      graph.fitView();
    }
  };

  // 更新图
  const updateGraph = () => {
    if (!graph) return;

    const nodes = graphData.value.nodes.map((node) => ({
      ...node,
      style: getNodeStyle(node),
    }));

    const edges = graphData.value.edges.map((edge) => ({
      ...edge,
      style: getEdgeStyle(edge),
    }));

    graph.data({ nodes, edges });
    graph.render();

    // 自动适应画布
    setTimeout(() => {
      handleFitView();
    }, 100);
  };

  // 从relations数据更新图数据（降级方案）
  const updateGraphDataFromRelations = () => {
    const nodes: GraphNode[] = [];
    const edges: GraphEdge[] = [];
    const nodeMap = new Map<string, GraphNode>();

    if (!props.configItem) return;

    // 添加中心节点
    const centerNode: GraphNode = {
      id: props.configItem.id,
      label: props.configItem.name,
      type: 'center',
      data: props.configItem,
      ci_id: props.configItem.ci_id,
      name: props.configItem.name,
      model: props.configItem.model,
      status: props.configItem.status,
      description: props.configItem.description,
      depth: 0,
    };
    nodes.push(centerNode);
    nodeMap.set(centerNode.id, centerNode);

    // 添加关联节点和边
    props.relations?.forEach((relation) => {
      // 添加源节点
      if (relation.source_ci && !nodeMap.has(relation.source_ci.id)) {
        const sourceNode: GraphNode = {
          id: relation.source_ci.id,
          label: relation.source_ci.name,
          type: 'normal',
          data: relation.source_ci,
          ci_id: relation.source_ci.ci_id,
          name: relation.source_ci.name,
          model: relation.source_ci.model,
          status: relation.source_ci.status,
          description: relation.source_ci.description,
          depth: 1,
        };
        nodes.push(sourceNode);
        nodeMap.set(sourceNode.id, sourceNode);
      }

      // 添加目标节点
      if (relation.target_ci && !nodeMap.has(relation.target_ci.id)) {
        const targetNode: GraphNode = {
          id: relation.target_ci.id,
          label: relation.target_ci.name,
          type: 'normal',
          data: relation.target_ci,
          ci_id: relation.target_ci.ci_id,
          name: relation.target_ci.name,
          model: relation.target_ci.model,
          status: relation.target_ci.status,
          description: relation.target_ci.description,
          depth: 1,
        };
        nodes.push(targetNode);
        nodeMap.set(targetNode.id, targetNode);
      }

      // 添加边
      const edge: GraphEdge = {
        id:
          relation.id?.toString() ||
          `${relation.source_ci?.id}-${relation.target_ci?.id}`,
        source: relation.source_ci?.id || '',
        target: relation.target_ci?.id || '',
        label: relation.relation_type?.name || '',
        data: relation,
      };
      edges.push(edge);
    });

    graphData.value.nodes = nodes;
    graphData.value.edges = edges;

    applyFilters();
    if (graph) {
      updateGraph();
    }
  };

  // 更新图数据
  const updateGraphData = async () => {
    if (!props.configItem) {
      graphData.value.nodes = [];
      graphData.value.edges = [];
      return;
    }

    try {
      // 获取拓扑数据
      const { data: topologyData } = await getConfigItemTopology(
        props.configItem.id
      );

      const nodes: GraphNode[] = [];
      const edges: GraphEdge[] = [];

      // 处理节点数据
      topologyData.nodes.forEach((nodeData: any) => {
        const node: GraphNode = {
          id: nodeData.id,
          label: nodeData.name,
          type: nodeData.id === props.configItem?.id ? 'center' : 'normal',
          data: nodeData,
          ci_id: nodeData.ci_id,
          name: nodeData.name,
          model: nodeData.model,
          status: nodeData.status,
          description: nodeData.description,
          depth: nodeData.depth || 0,
        };

        nodes.push(node);
      });

      // 处理边数据
      topologyData.edges.forEach((edgeData: any) => {
        const edge: GraphEdge = {
          id: edgeData.id || `${edgeData.source}-${edgeData.target}`,
          source: edgeData.source,
          target: edgeData.target,
          label: edgeData.relation || edgeData.label || '',
          data: edgeData,
        };

        edges.push(edge);
      });

      graphData.value.nodes = nodes;
      graphData.value.edges = edges;

      // 应用筛选
      applyFilters();

      // 更新图
      if (graph) {
        updateGraph();
      }
    } catch (error) {
      console.error('Failed to load topology data:', error);
      Message.warning('获取拓扑数据失败，使用关系数据降级显示');
      // 降级到使用传入的relations数据
      updateGraphDataFromRelations();
    }
  };

  const handleFilterChange = () => {
    applyFilters();
  };

  const handleDepthChange = () => {
    applyFilters();
  };

  const handleRefresh = () => {
    updateGraphData();
    emit('refresh');
    Message.success('图谱数据已刷新');
  };

  const handleZoomIn = () => {
    if (graph) {
      graph.zoom(1.2);
    }
  };

  const handleZoomOut = () => {
    if (graph) {
      graph.zoom(0.8);
    }
  };

  const handleLayoutChange = (layout: string) => {
    layoutType.value = layout;
    if (graph) {
      graph.updateLayout({
        type: layout,
        preventOverlap: true,
        nodeSize: 50,
        linkDistance: 150,
      });
    }
  };

  const handleViewNode = (node: GraphNode) => {
    emit('nodeClick', node.data);
  };

  const handleEditNode = (node: GraphNode) => {
    emit('nodeEdit', node.data);
  };

  // 降级图形方案
  const createFallbackGraph = () => {
    if (!graphContainer.value) return;

    const container = graphContainer.value;
    container.innerHTML =
      '<div style="display: flex; align-items: center; justify-content: center; height: 100%; color: #999;">G6图形库加载失败，请刷新页面重试</div>';
  };

  // 响应式处理
  const handleResize = () => {
    if (
      graph &&
      graphContainer.value &&
      typeof graph.changeSize === 'function'
    ) {
      try {
        graph.changeSize(
          graphContainer.value.clientWidth,
          graphContainer.value.clientHeight
        );
      } catch (error) {
        console.warn('Graph resize failed:', error);
      }
    }
  };

  // 初始化G6图
  const initGraph = async () => {
    if (!graphContainer.value) return;

    try {
      // 动态导入本地安装的G6
      const G6 = await import('@antv/g6');

      // 创建图实例
      graph = new G6.Graph({
        container: graphContainer.value,
        width: graphContainer.value.clientWidth,
        height: graphContainer.value.clientHeight,
        modes: {
          default: [
            'drag-canvas',
            'zoom-canvas',
            'drag-node',
            {
              type: 'tooltip',
              formatText: (model: any) => {
                return `
                <div>
                  <h4>${model.label}</h4>
                  <p>CI编号: ${model.ci_id}</p>
                  <p>模型: ${model.model?.display_name || '未知'}</p>
                  <p>状态: ${getStatusText(model.status)}</p>
                </div>
              `;
              },
            },
          ],
        },
        layout: {
          type: layoutType.value,
          preventOverlap: true,
          nodeSize: 50,
          linkDistance: 150,
          nodeStrength: -300,
          edgeStrength: 0.2,
          collideStrength: 0.8,
        },
        defaultNode: {
          type: 'circle',
          size: [40, 40],
          style: {
            lineWidth: 2,
            fontSize: 12,
          },
          labelCfg: {
            position: 'bottom',
            offset: 5,
          },
        },
        defaultEdge: {
          type: 'line',
          style: {
            stroke: '#722ed1',
            lineWidth: 2,
            endArrow: {
              path: 'M 0,0 L 8,4 L 8,-4 Z',
              fill: '#722ed1',
            },
          },
          labelCfg: {
            autoRotate: true,
            style: {
              fontSize: 10,
              fill: '#666',
            },
          },
        },
      });

      // 绑定事件
      graph.on('node:click', (evt: any) => {
        const { item } = evt;
        const model = item.getModel();

        // 更新选中状态
        if (selectedNode.value?.id !== model.id) {
          // 清除之前的选中状态
          if (selectedNode.value) {
            const prevNode = graph.findById(selectedNode.value.id);
            if (prevNode) {
              prevNode.update({
                style: getNodeStyle({
                  ...selectedNode.value,
                  type:
                    selectedNode.value.type === 'center' ? 'center' : 'normal',
                }),
              });
            }
          }

          // 设置新的选中状态
          selectedNode.value = model as GraphNode;
          item.update({
            style: getNodeStyle({ ...model, type: 'selected' }),
          });

          // 加载节点属性
          loadNodeAttributes(model.id);
        } else {
          // 取消选中
          selectedNode.value = null;
          item.update({
            style: getNodeStyle({
              ...model,
              type: model.type === 'center' ? 'center' : 'normal',
            }),
          });
        }

        graph.paint();
      });

      graph.on('node:dblclick', (evt: any) => {
        const { item } = evt;
        const model = item.getModel();
        emit('nodeClick', model.data);
      });

      graph.on('edge:click', (evt: any) => {
        const { item } = evt;
        const model = item.getModel();
        console.log('Edge clicked:', model);
      });

      // 创建小地图
      if (minimapContainer.value) {
        minimap = new G6.Minimap({
          container: minimapContainer.value,
          size: [150, 100],
          className: 'g6-minimap',
          type: 'delegate',
        });
        graph.addPlugin(minimap);
      }

      // 初始化数据
      updateGraph();
    } catch (error) {
      console.warn('G6 not available, using fallback:', error);
      createFallbackGraph();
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

  // 生命周期
  onMounted(() => {
    nextTick(() => {
      initGraph();
      window.addEventListener('resize', handleResize);
    });
  });

  onUnmounted(() => {
    if (graph && graph.destroy) {
      graph.destroy();
    }
    if (minimap && minimap.destroy) {
      minimap.destroy();
    }
    window.removeEventListener('resize', handleResize);
  });
</script>

<style lang="less" scoped>
  .enhanced-relation-graph {
    position: relative;
    width: 100%;
    height: 600px;
    border: 1px solid var(--color-border-2);
    border-radius: 6px;
    background-color: var(--color-bg-1);
    overflow: hidden;
  }

  .graph-toolbar {
    position: absolute;
    top: 16px;
    left: 16px;
    z-index: 10;
    background-color: var(--color-bg-1);
    padding: 8px 12px;
    border-radius: 6px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
    border: 1px solid var(--color-border-2);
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
    border: 1px solid var(--color-border-2);
    min-width: 120px;

    .legend-item {
      display: flex;
      align-items: center;
      margin-bottom: 6px;
      font-size: 12px;
      color: var(--color-text-2);

      &:last-child {
        margin-bottom: 0;
      }

      .legend-color {
        width: 12px;
        height: 12px;
        border-radius: 50%;
        margin-right: 8px;
        border: 1px solid var(--color-border-2);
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
    width: 320px;
    max-height: 400px;
    overflow-y: auto;

    .panel-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 12px 16px;
      border-bottom: 1px solid var(--color-border-2);

      h3 {
        margin: 0;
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
          width: 70px;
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

      .attribute-item {
        display: flex;
        margin-bottom: 8px;

        &:last-child {
          margin-bottom: 0;
        }

        .attribute-label {
          width: 80px;
          font-size: 11px;
          color: var(--color-text-3);
          flex-shrink: 0;
        }

        .attribute-value {
          font-size: 11px;
          color: var(--color-text-2);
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

  .minimap-container {
    position: absolute;
    bottom: 16px;
    left: 16px;
    z-index: 10;
    border: 1px solid var(--color-border-2);
    border-radius: 4px;
    background-color: var(--color-bg-1);

    .minimap {
      width: 150px;
      height: 100px;
    }
  }

  // G6样式覆盖
  :deep(.g6-minimap) {
    border: none;
  }

  :deep(.g6-tooltip) {
    background-color: var(--color-bg-1);
    border: 1px solid var(--color-border-2);
    border-radius: 4px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);

    h4 {
      margin: 0 0 8px 0;
      color: var(--color-text-1);
    }

    p {
      margin: 4px 0;
      font-size: 12px;
      color: var(--color-text-2);
    }
  }
</style>
