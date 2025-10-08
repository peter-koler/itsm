<template>
  <div class="model-relation-view">
    <div class="relation-header">
      <h3>模型关系图</h3>
      <div class="header-actions">
        <a-button type="outline" @click="refreshRelations">
          <icon-refresh />
          刷新
        </a-button>
        <a-button type="primary" @click="showAddRelationModal">
          <icon-plus />
          添加关系
        </a-button>
      </div>
    </div>

    <div class="relation-content">
      <!-- 关系图表区域 -->
      <div ref="graphContainer" class="relation-graph">
        <div v-if="relations.length === 0" class="empty-state">
          <div class="empty-icon">
            <icon-relation />
          </div>
          <div class="empty-text">
            <h4>暂无关系配置</h4>
            <p>当前模型还没有配置与其他模型的关系</p>
            <a-button type="primary" @click="showAddRelationModal">
              <icon-plus />
              添加第一个关系
            </a-button>
          </div>
        </div>

        <!-- 关系图 -->
        <div v-else id="relation-graph" class="graph-canvas"></div>
      </div>

      <!-- 关系列表 -->
      <div class="relation-list">
        <h4>关系列表</h4>
        <a-table
          :data="relations"
          :columns="relationColumns"
          :pagination="false"
          size="small"
        >
          <template #relationType="{ record }">
            <a-tag :color="getRelationTypeColor(record.relationType)">
              {{ getRelationTypeText(record.relationType) }}
            </a-tag>
          </template>

          <template #targetModel="{ record }">
            <div class="target-model">
              <icon-apps />
              {{ record.targetModel.name }}
            </div>
          </template>

          <template #actions="{ record }">
            <a-button type="text" size="mini" @click="editRelation(record)">
              编辑
            </a-button>
            <a-popconfirm
              content="确定要删除这个关系吗？"
              @ok="deleteRelation(record.id)"
            >
              <a-button type="text" size="mini" status="danger">
                删除
              </a-button>
            </a-popconfirm>
          </template>
        </a-table>
      </div>
    </div>

    <!-- 添加/编辑关系弹窗 -->
    <a-modal
      v-model:visible="relationModalVisible"
      :title="editingRelation ? '编辑关系' : '添加关系'"
      width="600px"
      @ok="handleRelationSubmit"
      @cancel="handleRelationCancel"
    >
      <a-form
        ref="relationFormRef"
        :model="relationForm"
        layout="vertical"
        :rules="relationFormRules"
      >
        <a-form-item field="targetModelId" label="目标模型" required>
          <a-select
            v-model="relationForm.targetModelId"
            placeholder="选择目标模型"
            @change="handleTargetModelChange"
          >
            <a-option
              v-for="model in availableModels"
              :key="model.id"
              :value="model.id"
            >
              <div class="model-option">
                <icon-apps />
                <span>{{ model.name }}</span>
                <span class="model-code">({{ model.code }})</span>
              </div>
            </a-option>
          </a-select>
        </a-form-item>

        <a-form-item field="relationType" label="关系类型" required>
          <a-select
            v-model="relationForm.relationType"
            placeholder="选择关系类型"
          >
            <a-option value="one-to-one">一对一</a-option>
            <a-option value="one-to-many">一对多</a-option>
            <a-option value="many-to-one">多对一</a-option>
            <a-option value="many-to-many">多对多</a-option>
          </a-select>
        </a-form-item>

        <a-form-item field="relationName" label="关系名称" required>
          <a-input
            v-model="relationForm.relationName"
            placeholder="请输入关系名称"
          />
          <template #extra>
            <div class="form-extra"> 例如：服务器-应用部署关系 </div>
          </template>
        </a-form-item>

        <a-form-item field="description" label="关系描述">
          <a-textarea
            v-model="relationForm.description"
            placeholder="请输入关系描述"
            :rows="3"
          />
        </a-form-item>

        <a-form-item field="sourceField" label="源字段">
          <a-select
            v-model="relationForm.sourceField"
            placeholder="选择当前模型的关联字段"
          >
            <a-option
              v-for="field in currentModelFields"
              :key="field.code"
              :value="field.code"
            >
              {{ field.name }} ({{ field.code }})
            </a-option>
          </a-select>
        </a-form-item>

        <a-form-item field="targetField" label="目标字段">
          <a-select
            v-model="relationForm.targetField"
            placeholder="选择目标模型的关联字段"
          >
            <a-option
              v-for="field in targetModelFields"
              :key="field.code"
              :value="field.code"
            >
              {{ field.name }} ({{ field.code }})
            </a-option>
          </a-select>
        </a-form-item>

        <a-form-item field="cascadeDelete" label="级联删除">
          <a-switch v-model="relationForm.cascadeDelete" />
          <template #extra>
            <div class="form-extra">
              删除当前模型实例时，是否同时删除关联的目标模型实例
            </div>
          </template>
        </a-form-item>
      </a-form>
    </a-modal>
  </div>
</template>

<script setup lang="ts">
  import { ref, reactive, onMounted, nextTick } from 'vue';
  import * as d3 from 'd3';

  interface Props {
    modelId: string;
    modelName: string;
    modelFields: any[];
  }

  const props = defineProps<Props>();

  // 响应式数据
  const relations = ref([
    {
      id: '1',
      targetModel: { id: 'server', name: '服务器', code: 'server' },
      relationType: 'one-to-many',
      relationName: '应用部署关系',
      description: '应用部署在服务器上',
      sourceField: 'server_id',
      targetField: 'id',
      cascadeDelete: false,
    },
    {
      id: '2',
      targetModel: { id: 'database', name: '数据库', code: 'database' },
      relationType: 'many-to-one',
      relationName: '数据库依赖关系',
      description: '应用依赖数据库',
      sourceField: 'database_id',
      targetField: 'id',
      cascadeDelete: false,
    },
  ]);

  const availableModels = ref([
    { id: 'server', name: '服务器', code: 'server' },
    { id: 'database', name: '数据库', code: 'database' },
    { id: 'network', name: '网络设备', code: 'network' },
    { id: 'storage', name: '存储设备', code: 'storage' },
  ]);

  const currentModelFields = ref(props.modelFields || []);
  const targetModelFields = ref([]);

  const relationModalVisible = ref(false);
  const editingRelation = ref(null);
  const relationFormRef = ref();

  const relationForm = reactive({
    targetModelId: '',
    relationType: '',
    relationName: '',
    description: '',
    sourceField: '',
    targetField: '',
    cascadeDelete: false,
  });

  const relationFormRules = {
    targetModelId: [{ required: true, message: '请选择目标模型' }],
    relationType: [{ required: true, message: '请选择关系类型' }],
    relationName: [{ required: true, message: '请输入关系名称' }],
  };

  const relationColumns = [
    {
      title: '目标模型',
      dataIndex: 'targetModel',
      slotName: 'targetModel',
    },
    {
      title: '关系类型',
      dataIndex: 'relationType',
      slotName: 'relationType',
    },
    {
      title: '关系名称',
      dataIndex: 'relationName',
    },
    {
      title: '描述',
      dataIndex: 'description',
      ellipsis: true,
      tooltip: true,
    },
    {
      title: '操作',
      slotName: 'actions',
      width: 120,
    },
  ];

  const graphContainer = ref();

  // 方法
  const handleTargetModelChange = (modelId: string) => {
    // 模拟获取目标模型字段
    console.log('Selected model:', modelId);
    targetModelFields.value = [
      { code: 'id', name: 'ID' },
      { code: 'name', name: '名称' },
      { code: 'code', name: '编码' },
    ];
  };

  const renderRelationGraph = () => {
    if (relations.value.length === 0) return;

    const container = d3.select('#relation-graph');
    container.selectAll('*').remove();

    const width = 800;
    const height = 400;

    const svg = container
      .append('svg')
      .attr('width', width)
      .attr('height', height);

    // 创建节点数据
    const nodes = [
      {
        id: props.modelId,
        name: props.modelName,
        type: 'current',
        x: width / 2,
        y: height / 2,
      },
    ];

    // 添加关联模型节点
    relations.value.forEach((relation, index) => {
      const angle = (index * 2 * Math.PI) / relations.value.length;
      const radius = 150;
      nodes.push({
        id: relation.targetModel.id,
        name: relation.targetModel.name,
        type: 'target',
        x: width / 2 + Math.cos(angle) * radius,
        y: height / 2 + Math.sin(angle) * radius,
      });
    });

    // 创建连线数据
    const links = relations.value.map((relation) => ({
      source: props.modelId,
      target: relation.targetModel.id,
      relation,
    }));

    // 绘制连线
    svg
      .selectAll('.link')
      .data(links)
      .enter()
      .append('line')
      .attr('class', 'link')
      .attr('x1', () => nodes[0].x)
      .attr('y1', () => nodes[0].y)
      .attr('x2', (d: any) => nodes.find(n => n.id === d.target)?.x)
      .attr('y2', (d: any) => nodes.find(n => n.id === d.target)?.y)
      .attr('stroke', '#1890ff')
      .attr('stroke-width', 2)
      .attr('marker-end', 'url(#arrowhead)');

    // 绘制节点
    const node = svg
      .selectAll('.node')
      .data(nodes)
      .enter()
      .append('g')
      .attr('class', 'node')
      .attr('transform', (d: any) => `translate(${d.x}, ${d.y})`);

    node
      .append('circle')
      .attr('r', 30)
      .attr('fill', (d: any) => (d.type === 'current' ? '#1890ff' : '#52c41a'));

    node
      .append('text')
      .attr('dy', 4)
      .attr('text-anchor', 'middle')
      .attr('fill', 'white')
      .style('font-size', '12px')
      .text((d: any) => d.name.substring(0, 4));

    // 添加箭头标记
    svg
      .append('defs')
      .append('marker')
      .attr('id', 'arrowhead')
      .attr('viewBox', '-0 -5 10 10')
      .attr('refX', 25)
      .attr('refY', 0)
      .attr('orient', 'auto')
      .attr('markerWidth', 8)
      .attr('markerHeight', 8)
      .attr('xoverflow', 'visible')
      .append('svg:path')
      .attr('d', 'M 0,-5 L 10,0 L 0,5')
      .attr('fill', '#1890ff')
      .attr('stroke', 'none');
  };

  const resetRelationForm = () => {
    Object.assign(relationForm, {
      targetModelId: '',
      relationType: '',
      relationName: '',
      description: '',
      sourceField: '',
      targetField: '',
      cascadeDelete: false,
    });
  };

  const refreshRelations = async () => {
    // 刷新关系数据
    console.log('刷新关系数据');
    await nextTick();
    renderRelationGraph();
  };

  const showAddRelationModal = () => {
    editingRelation.value = null;
    resetRelationForm();
    relationModalVisible.value = true;
  };

  const editRelation = (relation: any) => {
    editingRelation.value = relation;
    Object.assign(relationForm, relation);
    relationForm.targetModelId = relation.targetModel.id;
    relationModalVisible.value = true;
  };

  const deleteRelation = (relationId: string) => {
    const index = relations.value.findIndex((r) => r.id === relationId);
    if (index > -1) {
      relations.value.splice(index, 1);
      renderRelationGraph();
    }
  };

  const handleRelationSubmit = async () => {
    try {
      const valid = await relationFormRef.value?.validate();
      if (!valid) return;

      const targetModel = availableModels.value.find(
        (m) => m.id === relationForm.targetModelId
      );

      if (editingRelation.value) {
        // 编辑
        const index = relations.value.findIndex(
          (r) => r.id === editingRelation.value.id
        );
        if (index > -1) {
          relations.value[index] = {
            ...relations.value[index],
            ...relationForm,
            targetModel,
          };
        }
      } else {
        // 新增
        relations.value.push({
          id: Date.now().toString(),
          ...relationForm,
          targetModel,
        });
      }

      relationModalVisible.value = false;
      renderRelationGraph();
    } catch (error) {
      console.error('提交关系失败:', error);
    }
  };

  const handleRelationCancel = () => {
    relationModalVisible.value = false;
    resetRelationForm();
  };

  const getRelationTypeColor = (type: string) => {
    const colors = {
      'one-to-one': 'blue',
      'one-to-many': 'green',
      'many-to-one': 'orange',
      'many-to-many': 'red',
    };
    return colors[type] || 'gray';
  };

  const getRelationTypeText = (type: string) => {
    const texts = {
      'one-to-one': '一对一',
      'one-to-many': '一对多',
      'many-to-one': '多对一',
      'many-to-many': '多对多',
    };
    return texts[type] || type;
  };

  // 生命周期
  onMounted(() => {
    nextTick(() => {
      renderRelationGraph();
    });
  });
</script>

<style lang="less" scoped>
  .model-relation-view {
    height: 100%;
    display: flex;
    flex-direction: column;
  }

  .relation-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 20px;
    border-bottom: 1px solid #e5e6eb;

    h3 {
      margin: 0;
      font-size: 16px;
      font-weight: 600;
      color: #1d2129;
    }

    .header-actions {
      display: flex;
      gap: 12px;
    }
  }

  .relation-content {
    flex: 1;
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }

  .relation-graph {
    flex: 1;
    min-height: 400px;
    background: #f7f8fa;
    border-bottom: 1px solid #e5e6eb;
    position: relative;
    overflow: hidden;

    .empty-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      height: 100%;
      color: #86909c;

      .empty-icon {
        font-size: 64px;
        margin-bottom: 16px;
        opacity: 0.5;
      }

      .empty-text {
        text-align: center;

        h4 {
          margin: 0 0 8px 0;
          font-size: 16px;
          color: #4e5969;
        }

        p {
          margin: 0 0 24px 0;
          font-size: 14px;
        }
      }
    }

    .graph-canvas {
      width: 100%;
      height: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
    }
  }

  .relation-list {
    padding: 20px;
    background: #fff;

    h4 {
      margin: 0 0 16px 0;
      font-size: 14px;
      font-weight: 600;
      color: #1d2129;
    }
  }

  .target-model {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .model-option {
    display: flex;
    align-items: center;
    gap: 8px;

    .model-code {
      color: #86909c;
      font-size: 12px;
    }
  }

  .form-extra {
    font-size: 12px;
    color: #86909c;
    margin-top: 4px;
  }

  :deep(.arco-table-th) {
    background: #f7f8fa;
  }

  :deep(.arco-form-item) {
    margin-bottom: 16px;
  }
</style>
