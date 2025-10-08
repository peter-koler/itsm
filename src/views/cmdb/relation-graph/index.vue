<template>
  <div class="container">
    <Breadcrumb :items="['menu.cmdb', 'menu.cmdb.relationGraph']" />
    <a-card class="general-card" :title="$t('menu.cmdb.relationGraph')">
      <!-- 搜索和筛选区域 -->
      <div class="search-container">
        <a-row :gutter="16">
          <a-col :span="8">
            <a-select
              v-model="searchForm.configItemId"
              :placeholder="$t('relationGraph.search.selectConfigItem')"
              allow-search
              allow-clear
              :loading="searchLoading"
              @search="handleSearchConfigItems"
              @change="handleConfigItemChange"
            >
              <a-option
                v-for="item in searchResults"
                :key="item.id"
                :value="item.id"
              >
                {{ item.name }} ({{ item.ci_id }})
              </a-option>
            </a-select>
          </a-col>
          <a-col :span="6">
            <a-select
              v-model="searchForm.depth"
              :placeholder="$t('relationGraph.search.selectDepth')"
            >
              <a-option :value="1">1层关系</a-option>
              <a-option :value="2">2层关系</a-option>
              <a-option :value="3">3层关系</a-option>
            </a-select>
          </a-col>
          <a-col :span="6">
            <a-select
              v-model="searchForm.relationTypes"
              :placeholder="$t('relationGraph.search.selectRelationType')"
              multiple
              allow-clear
            >
              <a-option
                v-for="type in relationTypes"
                :key="type.id"
                :value="type.id"
              >
                {{ type.display_name }}
              </a-option>
            </a-select>
          </a-col>
          <a-col :span="4">
            <a-button type="primary" :loading="loading" @click="handleSearch">
              <template #icon>
                <icon-search />
              </template>
              {{ $t('relationGraph.search.button') }}
            </a-button>
          </a-col>
        </a-row>
      </div>

      <!-- 图谱工具栏 -->
      <div class="graph-toolbar">
        <a-space>
          <a-button @click="handleFullscreen">
            <template #icon>
              <icon-fullscreen />
            </template>
            {{ $t('relationGraph.fullscreen') }}
          </a-button>
          <a-button @click="handleExportImage">
            <template #icon>
              <icon-camera />
            </template>
            {{ $t('relationGraph.exportImage') }}
          </a-button>
          <a-button @click="handleExportData">
            <template #icon>
              <icon-download />
            </template>
            {{ $t('relationGraph.exportData') }}
          </a-button>
          <a-divider direction="vertical" />
          <span class="toolbar-label"
            >{{ $t('relationGraph.statistics') }}:</span
          >
          <a-tag color="blue">节点: {{ graphStats.nodeCount }}</a-tag>
          <a-tag color="green">关系: {{ graphStats.edgeCount }}</a-tag>
        </a-space>
      </div>

      <!-- 关系图谱 -->
      <div class="graph-wrapper" :class="{ fullscreen: isFullscreen }">
        <RelationGraph
          v-if="currentConfigItem"
          :config-item="currentConfigItem"
          :relations="relationList"
          :loading="loading"
          class="main-graph"
          @node-click="handleNodeClick"
          @node-edit="handleNodeEdit"
          @refresh="handleSearch"
        />
        <div v-else class="empty-graph">
          <a-empty :description="$t('relationGraph.empty.description')">
            <template #image>
              <icon-relation />
            </template>
          </a-empty>
        </div>
      </div>

      <!-- 节点信息面板 -->
      <div v-if="selectedNode" class="node-info-panel">
        <div class="panel-header">
          <span class="panel-title">{{
            $t('relationGraph.nodeInfo.title')
          }}</span>
          <a-button type="text" size="small" @click="selectedNode = null">
            <template #icon>
              <icon-close />
            </template>
          </a-button>
        </div>
        <div class="panel-content">
          <a-descriptions :column="1" size="small">
            <a-descriptions-item :label="$t('relationGraph.nodeInfo.ciId')">
              {{ selectedNode.ci_id }}
            </a-descriptions-item>
            <a-descriptions-item :label="$t('relationGraph.nodeInfo.name')">
              {{ selectedNode.name }}
            </a-descriptions-item>
            <a-descriptions-item :label="$t('relationGraph.nodeInfo.model')">
              {{ selectedNode.model?.display_name }}
            </a-descriptions-item>
            <a-descriptions-item :label="$t('relationGraph.nodeInfo.status')">
              <a-tag :color="getStatusColor(selectedNode.status)">
                {{ $t(`configRepository.status.${selectedNode.status}`) }}
              </a-tag>
            </a-descriptions-item>
            <a-descriptions-item
              :label="$t('relationGraph.nodeInfo.description')"
            >
              {{ selectedNode.description || '无' }}
            </a-descriptions-item>
          </a-descriptions>
        </div>
        <div class="panel-actions">
          <a-space>
            <a-button size="small" @click="handleViewDetails(selectedNode)">
              {{ $t('relationGraph.nodeInfo.viewDetails') }}
            </a-button>
            <a-button size="small" @click="handleEditNode(selectedNode)">
              {{ $t('relationGraph.nodeInfo.edit') }}
            </a-button>
            <a-button size="small" @click="handleSetAsCenter(selectedNode)">
              {{ $t('relationGraph.nodeInfo.setAsCenter') }}
            </a-button>
          </a-space>
        </div>
      </div>
    </a-card>

    <!-- 配置项编辑弹窗 -->
    <ConfigItemModal
      v-model:visible="modalVisible"
      :config-item="editingConfigItem"
      :model-list="modelList"
      @success="handleModalSuccess"
    />
  </div>
</template>

<script lang="ts" setup>
  import { ref, reactive, onMounted, computed } from 'vue';
  import { Message } from '@arco-design/web-vue';
  import { debounce } from 'lodash';
  import useLoading from '@/hooks/loading';
  import Breadcrumb from '@/components/breadcrumb/index.vue';
  import {
    searchConfigItems,
    getConfigItemRelations,
    queryRelationTypes,
    queryModels,
  } from '@/api/config-repository';
  import type {
    ConfigItem,
    ConfigItemRelation,
    RelationType,
    Model,
  } from '@/api/config-repository';
  import RelationGraph from '../config-repository/components/RelationGraph.vue';
  import ConfigItemModal from '../config-repository/components/ConfigItemModal.vue';

  const { loading, setLoading } = useLoading(false);
  // const { t } = useI18n();

  // 搜索表单
  const searchForm = reactive({
    configItemId: '',
    depth: 1,
    relationTypes: [] as string[],
  });

  // 数据
  const currentConfigItem = ref<ConfigItem | null>(null);
  const relationList = ref<ConfigItemRelation[]>([]);
  const relationTypes = ref<RelationType[]>([]);
  const modelList = ref<Model[]>([]);
  const searchResults = ref<ConfigItem[]>([]);
  const selectedNode = ref<ConfigItem | null>(null);
  const editingConfigItem = ref<ConfigItem | null>(null);

  // 状态
  const searchLoading = ref(false);
  const modalVisible = ref(false);
  const isFullscreen = ref(false);

  // 图谱统计
  const graphStats = computed(() => ({
    nodeCount:
      relationList.value.length > 0 ? relationList.value.length + 1 : 0,
    edgeCount: relationList.value.length,
  }));

  // 搜索配置项
  const handleSearchConfigItems = debounce(async (keyword: string) => {
    if (!keyword) {
      searchResults.value = [];
      return;
    }

    searchLoading.value = true;
    try {
      const { data } = await searchConfigItems({
        keyword,
        limit: 20,
      });
      searchResults.value = data;
    } catch (err) {
      // Handle search error silently
    } finally {
      searchLoading.value = false;
    }
  }, 300);

  // 加载关系数据
  const loadRelations = async (configItemId: string) => {
    setLoading(true);
    try {
      const { data } = await getConfigItemRelations(configItemId);
      relationList.value = data;
    } catch (err) {
      // Handle load relations error silently
    } finally {
      setLoading(false);
    }
  };

  // 配置项选择变化
  const handleConfigItemChange = async (configItemId: string) => {
    if (!configItemId) {
      currentConfigItem.value = null;
      relationList.value = [];
      return;
    }

    const configItem = searchResults.value.find(
      (item) => item.id === configItemId
    );
    if (configItem) {
      currentConfigItem.value = configItem;
      await loadRelations(configItemId);
    }
  };

  // 搜索关系图谱
  const handleSearch = () => {
    if (searchForm.configItemId) {
      loadRelations(searchForm.configItemId);
    }
  };

  // 节点点击事件
  const handleNodeClick = (node: ConfigItem) => {
    selectedNode.value = node;
  };

  // 节点编辑事件
  const handleNodeEdit = (node: ConfigItem) => {
    editingConfigItem.value = node;
    modalVisible.value = true;
  };

  // 查看详情
  const handleViewDetails = (node: ConfigItem) => {
    editingConfigItem.value = node;
    modalVisible.value = true;
  };

  // 设置为中心节点
  const handleSetAsCenter = (node: ConfigItem) => {
    searchForm.configItemId = node.id;
    currentConfigItem.value = node;
    loadRelations(node.id);
    selectedNode.value = null;
  };

  // 全屏切换
  const handleFullscreen = () => {
    isFullscreen.value = !isFullscreen.value;
    if (isFullscreen.value) {
      document.documentElement.requestFullscreen?.();
    } else {
      document.exitFullscreen?.();
    }
  };

  // 导出图片
  const handleExportImage = () => {
    // 这里可以实现图片导出功能
    Message.info('图片导出功能开发中...');
  };

  // 导出数据
  const handleExportData = () => {
    if (!currentConfigItem.value || relationList.value.length === 0) {
      Message.warning('暂无数据可导出');
      return;
    }

    const exportData = {
      centerNode: currentConfigItem.value,
      relations: relationList.value,
      exportTime: new Date().toISOString(),
    };

    const blob = new Blob([JSON.stringify(exportData, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `relation-graph-${
      currentConfigItem.value.ci_id
    }-${Date.now()}.json`;
    link.click();
    URL.revokeObjectURL(url);

    Message.success('数据导出成功');
  };

  // 获取状态颜色
  const getStatusColor = (status: string) => {
    const colorMap: Record<string, string> = {
      active: 'green',
      inactive: 'orange',
      deprecated: 'red',
    };
    return colorMap[status] || 'gray';
  };

  // 弹窗成功回调
  const handleModalSuccess = () => {
    modalVisible.value = false;
    if (currentConfigItem.value) {
      loadRelations(currentConfigItem.value.id);
    }
  };

  // 加载基础数据
  const loadBaseData = async () => {
    try {
      const [relationTypesRes, modelsRes] = await Promise.all([
        queryRelationTypes(),
        queryModels(),
      ]);
      relationTypes.value = relationTypesRes.data;
      modelList.value = modelsRes.data;
    } catch (err) {
      // Handle load base data error silently
    }
  };

  onMounted(() => {
    loadBaseData();
  });
</script>

<style lang="less" scoped>
  .container {
    padding: 0 20px 20px 20px;
  }

  .search-container {
    margin-bottom: 16px;
  }

  .graph-toolbar {
    margin-bottom: 16px;
    padding: 12px;
    background-color: var(--color-bg-2);
    border-radius: 6px;

    .toolbar-label {
      font-size: 14px;
      color: var(--color-text-2);
    }
  }

  .graph-wrapper {
    position: relative;
    height: 600px;

    &.fullscreen {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      z-index: 1000;
      background-color: var(--color-bg-1);
      height: 100vh;
    }

    .main-graph {
      height: 100%;
    }

    .empty-graph {
      height: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
      border: 1px solid var(--color-border-2);
      border-radius: 6px;
      background-color: var(--color-bg-1);
    }
  }

  .node-info-panel {
    position: absolute;
    top: 80px;
    right: 20px;
    width: 300px;
    background-color: var(--color-bg-1);
    border: 1px solid var(--color-border-2);
    border-radius: 6px;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
    z-index: 10;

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
    }

    .panel-actions {
      padding: 12px 16px;
      border-top: 1px solid var(--color-border-2);
    }
  }

  // 全屏模式下的样式调整
  .fullscreen {
    .node-info-panel {
      position: fixed;
    }
  }
</style>
