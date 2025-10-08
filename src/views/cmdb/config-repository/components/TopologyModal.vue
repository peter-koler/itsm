<template>
  <a-modal
    v-model:visible="modalVisible"
    :title="$t('configRepository.topology.title')"
    :width="1200"
    :footer="false"
    unmount-on-close
  >
    <div class="topology-modal">
      <!-- 工具栏 -->
      <div class="topology-toolbar">
        <a-space>
          <a-button-group>
            <a-button @click="handleZoomIn">
              <template #icon>
                <icon-plus />
              </template>
            </a-button>
            <a-button @click="handleZoomOut">
              <template #icon>
                <icon-minus />
              </template>
            </a-button>
            <a-button @click="handleResetZoom">
              <template #icon>
                <icon-refresh />
              </template>
            </a-button>
          </a-button-group>

          <a-divider direction="vertical" />

          <a-select
            v-model="layoutType"
            :placeholder="$t('configRepository.topology.selectLayout')"
            style="width: 120px"
            @change="handleLayoutChange"
          >
            <a-option value="force">{{
              $t('configRepository.topology.forceLayout')
            }}</a-option>
            <a-option value="circular">{{
              $t('configRepository.topology.circularLayout')
            }}</a-option>
            <a-option value="hierarchical">{{
              $t('configRepository.topology.hierarchicalLayout')
            }}</a-option>
          </a-select>

          <a-button @click="handleExportImage">
            <template #icon>
              <icon-download />
            </template>
            {{ $t('configRepository.topology.exportImage') }}
          </a-button>
        </a-space>
      </div>

      <!-- 关系图谱容器 -->
      <div class="topology-container">
        <div ref="graphContainer" class="graph-container"></div>

        <!-- 图例 -->
        <div class="topology-legend">
          <div class="legend-title">{{
            $t('configRepository.topology.legend')
          }}</div>
          <div class="legend-items">
            <div class="legend-item">
              <div class="legend-node current"></div>
              <span>{{ $t('configRepository.topology.currentNode') }}</span>
            </div>
            <div class="legend-item">
              <div class="legend-node related"></div>
              <span>{{ $t('configRepository.topology.relatedNode') }}</span>
            </div>
            <div class="legend-item">
              <div class="legend-edge"></div>
              <span>{{ $t('configRepository.topology.relationship') }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- 节点信息面板 -->
      <div v-if="selectedNode" class="node-info-panel">
        <div class="panel-header">
          <span class="panel-title">{{
            $t('configRepository.topology.nodeInfo')
          }}</span>
          <a-button type="text" size="small" @click="selectedNode = null">
            <template #icon>
              <icon-close />
            </template>
          </a-button>
        </div>
        <div class="panel-content">
          <a-descriptions :column="1" size="small">
            <a-descriptions-item
              :label="$t('configRepository.topology.nodeName')"
            >
              {{ selectedNode.name }}
            </a-descriptions-item>
            <a-descriptions-item
              :label="$t('configRepository.topology.nodeType')"
            >
              <a-tag>{{ selectedNode.model_name }}</a-tag>
            </a-descriptions-item>
            <a-descriptions-item
              :label="$t('configRepository.topology.nodeStatus')"
            >
              <a-tag :color="getStatusColor(selectedNode.status)">
                {{ $t(`configRepository.status.${selectedNode.status}`) }}
              </a-tag>
            </a-descriptions-item>
            <a-descriptions-item
              v-if="selectedNode.description"
              :label="$t('configRepository.topology.nodeDescription')"
            >
              {{ selectedNode.description }}
            </a-descriptions-item>
          </a-descriptions>

          <div class="panel-actions">
            <a-space>
              <a-button
                size="small"
                @click="handleViewNodeDetail(selectedNode)"
              >
                {{ $t('configRepository.topology.viewDetail') }}
              </a-button>
              <a-button size="small" @click="handleEditNode(selectedNode)">
                {{ $t('configRepository.topology.editNode') }}
              </a-button>
            </a-space>
          </div>
        </div>
      </div>
    </div>
  </a-modal>
</template>

<script lang="ts" setup>
  import {
    ref,
    reactive,
    onMounted,
    watch,
    nextTick,
    onBeforeUnmount,
  } from 'vue';
  import { useI18n } from 'vue-i18n';
  import { Message } from '@arco-design/web-vue';
  import * as d3 from 'd3';

  import {
    getItemTopology,
    type ConfigurationItem,
    type TopologyNode,
    type TopologyEdge,
  } from '@/api/cmdb/enhanced-model';

  // 定义接口
  interface Props {
    visible: boolean;
    configItem: ConfigurationItem | null;
  }

  interface Emits {
    (e: 'update:visible', visible: boolean): void;
    (e: 'nodeEdit', node: TopologyNode): void;
  }

  // 定义props和emits
  const props = defineProps<Props>();
  const emit = defineEmits<Emits>();

  // 使用i18n
  const { t } = useI18n();

  // 弹窗状态
  const modalVisible = ref(false);

  // 使用 reactive 的示例：集中管理一些 UI 状态
  const uiState = reactive({
    resizing: false,
  });

  // 图谱数据
  const topologyData = ref<{
    nodes: TopologyNode[];
    edges: TopologyEdge[];
  }>({ nodes: [], edges: [] });

  // 图谱配置
  const layoutType = ref('force');
  const selectedNode = ref<TopologyNode | null>(null);

  // DOM引用
  const graphContainer = ref<HTMLElement>();

  // D3相关变量
  let svg: d3.Selection<SVGSVGElement, unknown, null, undefined>;
  let simulation: d3.Simulation<TopologyNode, TopologyEdge>;
  let zoom: d3.ZoomBehavior<SVGSVGElement, unknown>;

  // 拖拽事件处理
  const dragstarted = (
    event: d3.D3DragEvent<SVGGElement, TopologyNode, TopologyNode>,
    d: TopologyNode
  ) => {
    if (!event.active) simulation.alphaTarget(0.3).restart();
    d.fx = d.x;
    d.fy = d.y;
  };

  const dragged = (
    event: d3.D3DragEvent<SVGGElement, TopologyNode, TopologyNode>,
    d: TopologyNode
  ) => {
    d.fx = event.x;
    d.fy = event.y;
  };

  const dragended = (
    event: d3.D3DragEvent<SVGGElement, TopologyNode, TopologyNode>,
    d: TopologyNode
  ) => {
    if (!event.active) simulation.alphaTarget(0);
    d.fx = null;
    d.fy = null;
  };

  // 绘制图谱
  const drawGraph = (
    g: d3.Selection<SVGGElement, unknown, null, undefined>,
    width: number,
    height: number
  ) => {
    const { nodes, edges } = topologyData.value;

    // 创建力导向布局
    simulation = d3
      .forceSimulation(nodes)
      .force(
        'link',
        d3
          .forceLink(edges)
          .id((d: any) => d.id)
          .distance(100)
      )
      .force('charge', d3.forceManyBody().strength(-300))
      .force('center', d3.forceCenter(width / 2, height / 2));

    // 绘制连线
    const link = g
      .append('g')
      .attr('class', 'links')
      .selectAll('line')
      .data(edges)
      .enter()
      .append('line')
      .attr('stroke', '#999')
      .attr('stroke-opacity', 0.6)
      .attr('stroke-width', 2)
      .attr('marker-end', 'url(#arrow)');

    // 绘制连线标签
    const linkLabel = g
      .append('g')
      .attr('class', 'link-labels')
      .selectAll('text')
      .data(edges)
      .enter()
      .append('text')
      .attr('text-anchor', 'middle')
      .attr('font-size', '12px')
      .attr('fill', '#666')
      .text((d) => d.relation_type);

    // 绘制节点
    const node = g
      .append('g')
      .attr('class', 'nodes')
      .selectAll('g')
      .data(nodes)
      .enter()
      .append('g')
      .attr('class', 'node')
      .call(
        d3
          .drag<SVGGElement, TopologyNode>()
          .on('start', dragstarted)
          .on('drag', dragged)
          .on('end', dragended)
      );

    // 节点圆圈
    node
      .append('circle')
      .attr('r', (d) => (d.id === props.configItem?.id ? 20 : 15))
      .attr('fill', (d) =>
        d.id === props.configItem?.id ? '#1890ff' : '#52c41a'
      )
      .attr('stroke', '#fff')
      .attr('stroke-width', 2);

    // 节点标签
    node
      .append('text')
      .attr('dy', 30)
      .attr('text-anchor', 'middle')
      .attr('font-size', '12px')
      .attr('fill', '#333')
      .text((d) => d.name);

    // 节点点击事件
    node.on('click', (event, d) => {
      selectedNode.value = d;
    });

    // 更新位置
    simulation.on('tick', () => {
      link
        .attr('x1', (d: any) => d.source.x)
        .attr('y1', (d: any) => d.source.y)
        .attr('x2', (d: any) => d.target.x)
        .attr('y2', (d: any) => d.target.y);

      linkLabel
        .attr('x', (d: any) => (d.source.x + d.target.x) / 2)
        .attr('y', (d: any) => (d.source.y + d.target.y) / 2);

      node.attr('transform', (d) => `translate(${d.x},${d.y})`);
    });
  };

  const initGraph = () => {
    if (!graphContainer.value) return;

    // 清除之前的图谱
    d3.select(graphContainer.value).selectAll('*').remove();

    const container = graphContainer.value;
    const width = container.clientWidth;
    const height = container.clientHeight;

    // 创建SVG
    svg = d3
      .select(container)
      .append('svg')
      .attr('width', width)
      .attr('height', height);

    // 创建缩放行为
    zoom = d3
      .zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.1, 4])
      .on('zoom', (event) => {
        svg.select('.graph-group').attr('transform', event.transform);
      });

    svg.call(zoom);

    // 创建图形组
    const g = svg.append('g').attr('class', 'graph-group');

    // 创建箭头标记
    svg
      .append('defs')
      .selectAll('marker')
      .data(['arrow'])
      .enter()
      .append('marker')
      .attr('id', (d) => d)
      .attr('viewBox', '0 -5 10 10')
      .attr('refX', 20)
      .attr('refY', 0)
      .attr('markerWidth', 6)
      .attr('markerHeight', 6)
      .attr('orient', 'auto')
      .append('path')
      .attr('d', 'M0,-5L10,0L0,5')
      .attr('fill', '#999');

    // 绘制图谱
    drawGraph(g, width, height);
  };

  // 获取拓扑数据
  const fetchTopologyData = async () => {
    if (!props.configItem) return;

    try {
      const { data } = await getItemTopology(props.configItem.id);
      topologyData.value = data;

      await nextTick();
      initGraph();
    } catch (err) {
      console.error('获取拓扑数据失败:', err);
      Message.error(t('cmdb.configRepository.topology.fetchFailed'));
    }
  };

  // 组件挂载后：如果一开始就可见，则主动加载一次；并示例性监听容器尺寸变化
  onMounted(() => {
    if (props.visible && props.configItem) {
      fetchTopologyData();
    }
    // 可选：监听容器尺寸变化，触发重新绘制（示例性使用）
    const onResize = () => {
      if (!graphContainer.value) return;
      uiState.resizing = true;
      // 简单防抖：在窗口变化后重绘
      setTimeout(() => {
        if (modalVisible.value) {
          initGraph();
        }
        uiState.resizing = false;
      }, 200);
    };
    window.addEventListener('resize', onResize);
    // 卸载清理
    onBeforeUnmount(() => {
      window.removeEventListener('resize', onResize);
    });
  });

  // 监听visible变化
  watch(
    () => props.visible,
    (newVal) => {
      modalVisible.value = newVal;
      if (newVal && props.configItem) {
        fetchTopologyData();
      }
    }
  );

  watch(modalVisible, (newVal) => {
    emit('update:visible', newVal);
  });

  // 缩放控制
  const handleZoomIn = () => {
    svg.transition().call(zoom.scaleBy, 1.5);
  };

  const handleZoomOut = () => {
    svg.transition().call(zoom.scaleBy, 1 / 1.5);
  };

  const handleResetZoom = () => {
    svg.transition().call(zoom.transform, d3.zoomIdentity);
  };

  // 布局切换
  const handleLayoutChange = (layout: string) => {
    layoutType.value = layout;
    // 重新初始化图谱
    initGraph();
  };

  // 导出图片
  const handleExportImage = () => {
    if (!svg) return;

    const svgElement = svg.node();
    if (!svgElement) return;

    // 创建canvas并导出
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');
    if (!context) return;

    const svgData = new XMLSerializer().serializeToString(svgElement);
    const img = new Image();

    img.onload = () => {
      canvas.width = img.width;
      canvas.height = img.height;
      context.drawImage(img, 0, 0);

      // 下载图片
      const link = document.createElement('a');
      link.download = `topology-${props.configItem?.name || 'graph'}.png`;
      link.href = canvas.toDataURL();
      link.click();
    };

    img.src = `data:image/svg+xml;base64,${btoa(
      unescape(encodeURIComponent(svgData))
    )}`;
  };

  // 查看节点详情
  const handleViewNodeDetail = (node: TopologyNode) => {
    // 可以通过路由跳转或其他方式查看详情
    console.log('查看节点详情:', node);
  };

  // 编辑节点
  const handleEditNode = (node: TopologyNode) => {
    emit('nodeEdit', node);
    modalVisible.value = false;
  };

  // 获取状态颜色
  const getStatusColor = (status: string) => {
    const colors = {
      active: 'green',
      inactive: 'orange',
      deprecated: 'red',
    };
    return colors[status as keyof typeof colors] || 'gray';
  };
</script>

<style scoped lang="less">
  .topology-modal {
    height: 600px;
    display: flex;
    flex-direction: column;

    .topology-toolbar {
      padding: 12px 0;
      border-bottom: 1px solid var(--color-border);
      margin-bottom: 16px;
    }

    .topology-container {
      flex: 1;
      position: relative;
      border: 1px solid var(--color-border);
      border-radius: 6px;
      overflow: hidden;

      .graph-container {
        width: 100%;
        height: 100%;
        background: #fafafa;
      }

      .topology-legend {
        position: absolute;
        top: 16px;
        right: 16px;
        background: rgba(255, 255, 255, 0.9);
        padding: 12px;
        border-radius: 6px;
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);

        .legend-title {
          font-weight: 500;
          margin-bottom: 8px;
          font-size: 12px;
        }

        .legend-items {
          .legend-item {
            display: flex;
            align-items: center;
            margin-bottom: 4px;
            font-size: 11px;

            .legend-node {
              width: 12px;
              height: 12px;
              border-radius: 50%;
              margin-right: 6px;

              &.current {
                background: #1890ff;
              }

              &.related {
                background: #52c41a;
              }
            }

            .legend-edge {
              width: 16px;
              height: 2px;
              background: #999;
              margin-right: 6px;
            }
          }
        }
      }
    }

    .node-info-panel {
      position: absolute;
      bottom: 16px;
      left: 16px;
      width: 280px;
      background: white;
      border-radius: 6px;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);

      .panel-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 12px 16px;
        border-bottom: 1px solid var(--color-border);

        .panel-title {
          font-weight: 500;
          font-size: 14px;
        }
      }

      .panel-content {
        padding: 16px;

        .panel-actions {
          margin-top: 12px;
          text-align: right;
        }
      }
    }
  }
</style>
