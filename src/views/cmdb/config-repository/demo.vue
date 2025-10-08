<template>
  <div class="demo-container">
    <Breadcrumb :items="['CMDB演示', '配置仓库增强功能']" />

    <a-card class="general-card" title="配置仓库增强功能演示">
      <a-tabs v-model:active-key="activeTab" type="card">
        <!-- 属性动态展示演示 -->
        <a-tab-pane key="attributes" title="属性动态展示">
          <div class="demo-section">
            <h3>功能特点</h3>
            <a-list>
              <a-list-item>✅ 根据模型定义动态生成属性表单</a-list-item>
              <a-list-item
                >✅
                支持多种数据类型：字符串、数字、布尔值、日期、枚举等</a-list-item
              >
              <a-list-item>✅ 集成校验规则，实时验证属性值</a-list-item>
              <a-list-item>✅ 支持必填项、唯一性、索引等约束</a-list-item>
              <a-list-item>✅ 卡片式布局，美观易用</a-list-item>
            </a-list>

            <a-divider />

            <h3>演示操作</h3>
            <a-space>
              <a-button type="primary" @click="showAttributeDemo">
                查看属性配置演示
              </a-button>
              <a-button @click="showValidationDemo">
                查看校验规则演示
              </a-button>
            </a-space>

            <div v-if="showAttributeForm" class="demo-form">
              <h4>服务器模型属性配置示例</h4>
              <div class="attributes-grid">
                <div
                  v-for="attr in demoAttributes"
                  :key="attr.id"
                  class="attribute-card"
                >
                  <div class="attribute-header">
                    <span class="attribute-name">
                      {{ attr.display_name }}
                      <span v-if="attr.is_required" class="required-mark"
                        >*</span
                      >
                    </span>
                    <a-tag
                      v-if="attr.validation_rule"
                      color="blue"
                      size="small"
                    >
                      校验规则
                    </a-tag>
                  </div>

                  <div class="attribute-description">
                    {{ attr.description }}
                  </div>

                  <div class="attribute-input">
                    <a-input
                      v-if="attr.data_type === 'string'"
                      v-model="demoValues[attr.id]"
                      :placeholder="`请输入${attr.display_name}`"
                    />
                    <a-input-number
                      v-else-if="attr.data_type === 'integer'"
                      v-model="demoValues[attr.id]"
                      :placeholder="`请输入${attr.display_name}`"
                      style="width: 100%"
                    />
                    <a-select
                      v-else-if="attr.data_type === 'enum'"
                      v-model="demoValues[attr.id]"
                      :placeholder="`请选择${attr.display_name}`"
                    >
                      <a-option
                        v-for="option in attr.enum_values"
                        :key="option"
                        :value="option"
                      >
                        {{ option }}
                      </a-option>
                    </a-select>
                  </div>

                  <div class="attribute-meta">
                    <a-space size="small">
                      <a-tag size="small" color="gray">{{
                        attr.data_type
                      }}</a-tag>
                      <a-tag v-if="attr.is_required" size="small" color="red"
                        >必填</a-tag
                      >
                      <a-tag v-if="attr.is_unique" size="small" color="orange"
                        >唯一</a-tag
                      >
                    </a-space>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </a-tab-pane>

        <!-- G6关系图谱演示 -->
        <a-tab-pane key="graph" title="G6关系图谱">
          <div class="demo-section">
            <h3>功能特点</h3>
            <a-list>
              <a-list-item>✅ 基于G6图形库的高性能关系图谱</a-list-item>
              <a-list-item>✅ 支持缩放、拖拽、平移等交互操作</a-list-item>
              <a-list-item
                >✅ 多种布局算法：力导向、层次、环形、辐射</a-list-item
              >
              <a-list-item>✅ 智能筛选：按模型、关系类型、展开层级</a-list-item>
              <a-list-item>✅ 节点详情面板，展示配置项信息和属性</a-list-item>
              <a-list-item>✅ 小地图导航，方便大图浏览</a-list-item>
            </a-list>

            <a-divider />

            <h3>演示操作</h3>
            <a-space>
              <a-button type="primary" @click="showGraphDemo">
                查看关系图谱演示
              </a-button>
              <a-button @click="generateDemoData"> 生成演示数据 </a-button>
              <a-button @click="resetGraph"> 重置图谱 </a-button>
            </a-space>

            <div v-if="showGraph" class="demo-graph">
              <EnhancedRelationGraph
                :config-item="demoConfigItem"
                :relations="demoRelations"
                :loading="graphLoading"
                @node-click="handleNodeClick"
                @node-edit="handleNodeEdit"
                @refresh="refreshGraph"
              />
            </div>
          </div>
        </a-tab-pane>

        <!-- 交互功能演示 -->
        <a-tab-pane key="interactions" title="交互功能">
          <div class="demo-section">
            <h3>交互功能列表</h3>
            <a-row :gutter="16">
              <a-col :span="12">
                <a-card title="图谱交互" size="small">
                  <a-list size="small">
                    <a-list-item>🖱️ 鼠标拖拽移动画布</a-list-item>
                    <a-list-item>🔍 滚轮缩放图谱</a-list-item>
                    <a-list-item>👆 点击节点查看详情</a-list-item>
                    <a-list-item>👆 双击节点编辑配置项</a-list-item>
                    <a-list-item>🎯 拖拽节点调整位置</a-list-item>
                  </a-list>
                </a-card>
              </a-col>
              <a-col :span="12">
                <a-card title="筛选功能" size="small">
                  <a-list size="small">
                    <a-list-item>🏷️ 按模型类型筛选节点</a-list-item>
                    <a-list-item>🔗 按关系类型筛选连线</a-list-item>
                    <a-list-item>📊 设置展开层级深度</a-list-item>
                    <a-list-item>🎨 切换布局算法</a-list-item>
                    <a-list-item>🔍 节点搜索和定位</a-list-item>
                  </a-list>
                </a-card>
              </a-col>
            </a-row>

            <a-divider />

            <h3>操作演示</h3>
            <div class="interaction-demo">
              <a-space direction="vertical" style="width: 100%">
                <a-alert
                  type="info"
                  message="交互提示"
                  description="在上方的关系图谱标签页中，您可以体验所有的交互功能。点击节点查看详情，拖拽节点调整位置，使用工具栏进行各种操作。"
                />

                <a-card title="快捷操作" size="small">
                  <a-space wrap>
                    <a-button size="small" @click="fitView">适应画布</a-button>
                    <a-button size="small" @click="zoomIn">放大</a-button>
                    <a-button size="small" @click="zoomOut">缩小</a-button>
                    <a-button size="small" @click="changeLayout('force')"
                      >力导向布局</a-button
                    >
                    <a-button size="small" @click="changeLayout('dagre')"
                      >层次布局</a-button
                    >
                    <a-button size="small" @click="changeLayout('circular')"
                      >环形布局</a-button
                    >
                  </a-space>
                </a-card>
              </a-space>
            </div>
          </div>
        </a-tab-pane>

        <!-- 技术说明 -->
        <a-tab-pane key="tech" title="技术说明">
          <div class="demo-section">
            <h3>技术架构</h3>
            <a-descriptions :column="1" bordered>
              <a-descriptions-item label="前端框架"
                >Vue 3 + TypeScript</a-descriptions-item
              >
              <a-descriptions-item label="UI组件库"
                >Arco Design Vue</a-descriptions-item
              >
              <a-descriptions-item label="图形库"
                >AntV G6 4.x</a-descriptions-item
              >
              <a-descriptions-item label="后端框架"
                >FastAPI + SQLAlchemy</a-descriptions-item
              >
              <a-descriptions-item label="数据库"
                >PostgreSQL / SQLite</a-descriptions-item
              >
            </a-descriptions>

            <a-divider />

            <h3>核心特性</h3>
            <a-row :gutter="16">
              <a-col :span="8">
                <a-card title="动态属性" size="small">
                  <p>根据模型定义动态生成表单，支持多种数据类型和校验规则。</p>
                </a-card>
              </a-col>
              <a-col :span="8">
                <a-card title="关系图谱" size="small">
                  <p>基于G6的高性能图谱，支持复杂关系网络的可视化展示。</p>
                </a-card>
              </a-col>
              <a-col :span="8">
                <a-card title="智能交互" size="small">
                  <p>丰富的交互功能，包括筛选、搜索、布局切换等。</p>
                </a-card>
              </a-col>
            </a-row>

            <a-divider />

            <h3>API接口</h3>
            <a-collapse>
              <a-collapse-item key="1" header="配置仓库API">
                <pre><code>GET /api/config-repository/items/{id}/topology  # 获取拓扑关系
GET /api/config-repository/models/{id}/attributes  # 获取模型属性
POST /api/config-repository/attributes/validate  # 校验属性值
GET /api/config-repository/categories/tree  # 获取分类树</code></pre>
              </a-collapse-item>
              <a-collapse-item key="2" header="CMDB模型API">
                <pre><code>GET /api/cmdb/models  # 查询模型列表
GET /api/cmdb/model-attributes  # 查询模型属性
POST /api/cmdb/validation-rules  # 创建校验规则
GET /api/cmdb/relation-rules/active  # 获取活跃关系规则</code></pre>
              </a-collapse-item>
            </a-collapse>
          </div>
        </a-tab-pane>
      </a-tabs>
    </a-card>

    <!-- 节点详情弹窗 -->
    <a-modal
      v-model:visible="nodeDetailVisible"
      title="配置项详情"
      :width="600"
      :footer="false"
    >
      <div v-if="selectedNode">
        <a-descriptions :column="2" bordered>
          <a-descriptions-item label="CI编号">{{
            selectedNode.ci_id
          }}</a-descriptions-item>
          <a-descriptions-item label="名称">{{
            selectedNode.name
          }}</a-descriptions-item>
          <a-descriptions-item label="模型">{{
            selectedNode.model?.display_name
          }}</a-descriptions-item>
          <a-descriptions-item label="状态">
            <a-tag :color="getStatusColor(selectedNode.status)">
              {{ getStatusText(selectedNode.status) }}
            </a-tag>
          </a-descriptions-item>
          <a-descriptions-item label="描述" :span="2">
            {{ selectedNode.description || '无' }}
          </a-descriptions-item>
        </a-descriptions>
      </div>
    </a-modal>
  </div>
</template>

<script lang="ts" setup>
  import { ref, reactive } from 'vue';
  import { Message } from '@arco-design/web-vue';
  import Breadcrumb from '@/components/breadcrumb/index.vue';
  import EnhancedRelationGraph from './components/EnhancedRelationGraph.vue';

  const activeTab = ref('attributes');
  const showAttributeForm = ref(false);
  const showGraph = ref(false);
  const graphLoading = ref(false);
  const nodeDetailVisible = ref(false);
  const selectedNode = ref<any>(null);

  // 演示数据
  const demoValues = reactive<Record<string, any>>({});

  const demoAttributes = ref([
    {
      id: '1',
      name: 'hostname',
      display_name: '主机名',
      description: '服务器的主机名，用于网络标识',
      data_type: 'string',
      is_required: true,
      is_unique: true,
      is_indexed: true,
      validation_rule: { name: '主机名格式校验' },
    },
    {
      id: '2',
      name: 'ip_address',
      display_name: 'IP地址',
      description: '服务器的IP地址',
      data_type: 'string',
      is_required: true,
      is_unique: true,
      is_indexed: true,
      validation_rule: { name: 'IP地址格式校验' },
    },
    {
      id: '3',
      name: 'cpu_cores',
      display_name: 'CPU核数',
      description: '服务器CPU核心数量',
      data_type: 'integer',
      is_required: true,
      is_unique: false,
      is_indexed: false,
    },
    {
      id: '4',
      name: 'memory_gb',
      display_name: '内存大小(GB)',
      description: '服务器内存大小，单位GB',
      data_type: 'integer',
      is_required: true,
      is_unique: false,
      is_indexed: false,
    },
    {
      id: '5',
      name: 'os_type',
      display_name: '操作系统',
      description: '服务器操作系统类型',
      data_type: 'enum',
      enum_values: ['Linux', 'Windows', 'Unix', 'MacOS'],
      is_required: true,
      is_unique: false,
      is_indexed: true,
    },
    {
      id: '6',
      name: 'environment',
      display_name: '环境类型',
      description: '服务器所属环境',
      data_type: 'enum',
      enum_values: ['生产', '测试', '开发', '预发布'],
      is_required: true,
      is_unique: false,
      is_indexed: true,
    },
  ]);

  const demoConfigItem = ref({
    id: 'server-001',
    ci_id: 'SRV-001',
    name: 'Web服务器-01',
    description: '主要的Web应用服务器',
    model: {
      id: 'server-model',
      display_name: '服务器',
    },
    status: 'active',
  });

  const demoRelations = ref([
    {
      id: 'rel-001',
      source_ci_id: 'server-001',
      target_ci_id: 'app-001',
      source_ci: {
        id: 'app-001',
        ci_id: 'APP-001',
        name: 'Web应用',
        model: { display_name: '应用' },
        status: 'active',
      },
      relation_type: { display_name: '部署' },
    },
    {
      id: 'rel-002',
      source_ci_id: 'server-001',
      target_ci_id: 'db-001',
      target_ci: {
        id: 'db-001',
        ci_id: 'DB-001',
        name: 'MySQL数据库',
        model: { display_name: '数据库' },
        status: 'active',
      },
      relation_type: { display_name: '连接' },
    },
    {
      id: 'rel-003',
      source_ci_id: 'server-001',
      target_ci_id: 'lb-001',
      source_ci: {
        id: 'lb-001',
        ci_id: 'LB-001',
        name: '负载均衡器',
        model: { display_name: '网络设备' },
        status: 'active',
      },
      relation_type: { display_name: '负载均衡' },
    },
  ]);

  // 演示操作
  const showAttributeDemo = () => {
    showAttributeForm.value = true;
    Message.success('属性配置演示已展开');
  };

  const showValidationDemo = () => {
    Message.info(
      '校验规则演示：请在属性输入框中输入值，系统会自动进行格式校验'
    );
  };

  const showGraphDemo = () => {
    showGraph.value = true;
    activeTab.value = 'graph';
    Message.success('关系图谱演示已展开');
  };

  const generateDemoData = () => {
    graphLoading.value = true;
    setTimeout(() => {
      // 模拟生成更多演示数据
      const newRelations = [
        {
          id: 'rel-004',
          source_ci_id: 'server-001',
          target_ci_id: 'monitor-001',
          target_ci: {
            id: 'monitor-001',
            ci_id: 'MON-001',
            name: '监控系统',
            model: { display_name: '监控' },
            status: 'active',
          },
          relation_type: { display_name: '监控' },
        },
        {
          id: 'rel-005',
          source_ci_id: 'server-001',
          target_ci_id: 'backup-001',
          target_ci: {
            id: 'backup-001',
            ci_id: 'BAK-001',
            name: '备份系统',
            model: { display_name: '存储' },
            status: 'active',
          },
          relation_type: { display_name: '备份' },
        },
      ];

      demoRelations.value = [...demoRelations.value, ...newRelations];
      graphLoading.value = false;
      Message.success('演示数据已生成');
    }, 1000);
  };

  const resetGraph = () => {
    demoRelations.value = demoRelations.value.slice(0, 3);
    Message.success('图谱已重置');
  };

  const handleNodeClick = (node: any) => {
    selectedNode.value = node;
    nodeDetailVisible.value = true;
  };

  const handleNodeEdit = (node: any) => {
    Message.info(`编辑配置项: ${node.name}`);
  };

  const refreshGraph = () => {
    graphLoading.value = true;
    setTimeout(() => {
      graphLoading.value = false;
      Message.success('图谱已刷新');
    }, 500);
  };

  // 图谱操作
  const fitView = () => {
    Message.info('适应画布');
  };

  const zoomIn = () => {
    Message.info('放大图谱');
  };

  const zoomOut = () => {
    Message.info('缩小图谱');
  };

  const changeLayout = (layout: string) => {
    Message.info(`切换到${layout}布局`);
  };

  // 工具函数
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
</script>

<style lang="less" scoped>
  .demo-container {
    padding: 0 20px 20px 20px;
  }

  .demo-section {
    padding: 20px 0;
  }

  .attributes-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
    gap: 16px;
    margin-top: 16px;
  }

  .attribute-card {
    border: 1px solid var(--color-border-2);
    border-radius: 6px;
    padding: 16px;
    background-color: var(--color-bg-1);
    transition: all 0.2s;

    &:hover {
      border-color: var(--color-border-3);
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
    }
  }

  .attribute-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 8px;
  }

  .attribute-name {
    font-weight: 500;
    color: var(--color-text-1);

    .required-mark {
      color: var(--color-danger);
      margin-left: 2px;
    }
  }

  .attribute-description {
    font-size: 12px;
    color: var(--color-text-3);
    margin-bottom: 12px;
    line-height: 1.4;
  }

  .attribute-input {
    margin-bottom: 12px;
  }

  .attribute-meta {
    display: flex;
    justify-content: flex-end;
  }

  .demo-form {
    margin-top: 20px;
    padding: 20px;
    border: 1px solid var(--color-border-2);
    border-radius: 6px;
    background-color: var(--color-bg-1);
  }

  .demo-graph {
    margin-top: 20px;
    height: 500px;
  }

  .interaction-demo {
    margin-top: 16px;
  }

  pre {
    background-color: var(--color-fill-2);
    padding: 12px;
    border-radius: 4px;
    font-family: 'Monaco', 'Consolas', monospace;
    font-size: 12px;
    line-height: 1.5;
  }
</style>
