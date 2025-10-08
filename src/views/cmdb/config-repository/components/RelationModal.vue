<template>
  <a-modal
    v-model:visible="modalVisible"
    :title="$t('configRepository.relation.title')"
    :width="1000"
    :mask-closable="false"
    @cancel="handleCancel"
  >
    <div class="relation-container">
      <!-- 添加关系区域 -->
      <a-card
        :title="$t('configRepository.relation.add')"
        class="add-relation-card"
      >
        <a-form
          ref="formRef"
          :model="relationForm"
          :rules="relationRules"
          layout="inline"
        >
          <a-form-item
            field="target_ci_id"
            :label="$t('configRepository.relation.target')"
          >
            <a-select
              v-model="relationForm.target_ci_id"
              :placeholder="$t('configRepository.relation.target')"
              :loading="searchLoading"
              allow-search
              allow-clear
              style="width: 200px"
              @search="handleSearchConfigItems"
            >
              <a-option
                v-for="item in searchResults"
                :key="item.id"
                :value="item.id"
              >
                {{ item.name }} ({{ item.ci_id }})
              </a-option>
            </a-select>
          </a-form-item>

          <a-form-item
            field="relation_type_id"
            :label="$t('configRepository.relation.type')"
          >
            <a-select
              v-model="relationForm.relation_type_id"
              :placeholder="$t('configRepository.relation.type')"
              style="width: 150px"
            >
              <a-option
                v-for="type in relationTypes"
                :key="type.id"
                :value="type.id"
              >
                {{ type.display_name }}
              </a-option>
            </a-select>
          </a-form-item>

          <a-form-item>
            <a-button
              type="primary"
              :loading="addLoading"
              @click="handleAddRelation"
            >
              {{ $t('configRepository.relation.add') }}
            </a-button>
          </a-form-item>
        </a-form>
      </a-card>

      <!-- 关系列表 -->
      <a-card title="关系列表" class="relation-list-card">
        <a-table
          :columns="columns"
          :data="relationList"
          :loading="loading"
          :pagination="false"
          row-key="id"
        >
          <template #source_ci="{ record }">
            <div class="ci-info">
              <div class="ci-name">{{ record.source_ci?.name }}</div>
              <div class="ci-id">{{ record.source_ci?.ci_id }}</div>
            </div>
          </template>

          <template #relation_type="{ record }">
            <a-tag color="blue">
              {{ record.relation_type?.display_name }}
            </a-tag>
          </template>

          <template #target_ci="{ record }">
            <div class="ci-info">
              <div class="ci-name">{{ record.target_ci?.name }}</div>
              <div class="ci-id">{{ record.target_ci?.ci_id }}</div>
            </div>
          </template>

          <template #operations="{ record }">
            <a-popconfirm
              :content="$t('configRepository.relation.delete.confirm')"
              @ok="handleDeleteRelation(record)"
            >
              <a-button type="text" size="small" status="danger">
                {{ $t('configRepository.relation.delete') }}
              </a-button>
            </a-popconfirm>
          </template>
        </a-table>
      </a-card>

      <!-- 关系图谱 -->
      <a-card title="关系图谱" class="relation-graph-card">
        <RelationGraph
          :config-item="configItem"
          :relations="relationList"
          :loading="loading"
          @node-click="handleNodeClick"
          @node-edit="handleNodeEdit"
          @refresh="loadRelations"
        />
      </a-card>
    </div>

    <template #footer>
      <a-button @click="handleCancel">
        {{ $t('configRepository.cancel') }}
      </a-button>
    </template>
  </a-modal>
</template>

<script lang="ts" setup>
  import { ref, reactive, computed, watch, onMounted } from 'vue';
  import { useI18n } from 'vue-i18n';
  import { Message } from '@arco-design/web-vue';
  import { debounce } from 'lodash';
  import {
    getConfigItem,
    getConfigItemAttributes,
    getConfigItemRelations,
    createConfigItemRelation,
    deleteConfigItemRelation,
    searchConfigItems,
    queryRelationTypes,
  } from '@/api/config-repository';
  import type {
    ConfigItem,
    ConfigItemRelation,
    RelationType,
  } from '@/api/config-repository';
  import RelationGraph from './RelationGraph.vue';

  interface Props {
    visible: boolean;
    configItem?: ConfigItem | null;
  }

  interface Emits {
    (e: 'update:visible', visible: boolean): void;
    (e: 'success'): void;
    (e: 'nodeEdit', node: ConfigItem): void;
    (e: 'nodeSelected', node: ConfigItem): void;
  }

  const props = withDefaults(defineProps<Props>(), {
    configItem: null,
  });

  const emit = defineEmits<Emits>();
  const { t } = useI18n();

  const formRef = ref();
  const loading = ref(false);
  const addLoading = ref(false);
  const searchLoading = ref(false);
  const relationList = ref<ConfigItemRelation[]>([]);
  const relationTypes = ref<RelationType[]>([]);
  const searchResults = ref<ConfigItem[]>([]);
  const selectedNode = ref<ConfigItem | null>(null);

  // 关系表单
  const relationForm = reactive({
    target_ci_id: '',
    relation_type_id: '',
  });

  // 表单验证规则
  const relationRules = {
    target_ci_id: [{ required: true, message: '请选择目标配置项' }],
    relation_type_id: [{ required: true, message: '请选择关系类型' }],
  };

  // 计算属性
  const modalVisible = computed({
    get: () => props.visible,
    set: (value) => emit('update:visible', value),
  });

  // 表格列配置
  const columns = computed(() => [
    {
      title: t('configRepository.relation.source'),
      dataIndex: 'source_ci',
      slotName: 'source_ci',
      width: 200,
    },
    {
      title: t('configRepository.relation.type'),
      dataIndex: 'relation_type',
      slotName: 'relation_type',
      width: 150,
    },
    {
      title: t('configRepository.relation.target'),
      dataIndex: 'target_ci',
      slotName: 'target_ci',
      width: 200,
    },
    {
      title: t('cmdb.configRepository.detail.actions'),
      slotName: 'operations',
      width: 100,
      align: 'center',
    },
  ]);

  // 加载关系列表
  const loadRelations = async () => {
    if (!props.configItem?.id) return;

    loading.value = true;
    try {
      const { data } = await getConfigItemRelations(props.configItem.id);
      relationList.value = data;
    } catch (err) {
      console.error('Failed to load relations:', err);
    } finally {
      loading.value = false;
    }
  };

  // 监听配置项变化
  watch(
    () => props.configItem,
    (newItem) => {
      if (newItem) {
        loadRelations();
      } else {
        relationList.value = [];
      }
    },
    { immediate: true }
  );

  // 监听配置项变化
  watch(
    () => props.configItem,
    (newItem) => {
      if (newItem) {
        loadRelations();
      } else {
        relationList.value = [];
      }
    }
  );

  // 加载关系类型
  const loadRelationTypes = async () => {
    try {
      const { data } = await queryRelationTypes();
      relationTypes.value = data;
    } catch (err) {
      // console.error('Failed to load relation types:', err);
    }
  };

  // 搜索配置项
  const handleSearchConfigItems = debounce(async (keyword: string) => {
    if (!keyword) {
      searchResults.value = [];
      return;
    }

    searchLoading.value = true;
    try {
      const { data } = await searchConfigItems(keyword);
      searchResults.value = data.filter(
        (item) => item.id !== props.configItem?.id
      );
    } catch (err) {
      // console.error('Failed to search config items:', err);
    } finally {
      searchLoading.value = false;
    }
  }, 300);

  // 添加关系
  const handleAddRelation = async () => {
    if (!formRef.value) return;

    const valid = await formRef.value.validate();
    if (!valid) return;

    if (!props.configItem?.id) return;

    addLoading.value = true;
    try {
      await createConfigItemRelation({
        source_ci_id: props.configItem.id,
        target_ci_id: relationForm.target_ci_id,
        relation_type_id: relationForm.relation_type_id,
      });

      Message.success('关系添加成功');

      // 重置表单
      relationForm.target_ci_id = '';
      relationForm.relation_type_id = '';
      searchResults.value = [];

      // 重新加载关系列表
      await loadRelations();
    } catch (err) {
      // console.error('Failed to add relation:', err);
    } finally {
      addLoading.value = false;
    }
  };

  // 高亮显示相关连接
  const highlightRelatedConnections = (node: ConfigItem) => {
    // 在关系列表中高亮显示与该节点相关的关系
    const relatedRelations = relationList.value.filter(
      (relation) =>
        relation.source_ci?.id === node.id || relation.target_ci?.id === node.id
    );

    if (relatedRelations.length > 0) {
      // 可以在这里添加视觉效果来突出显示相关关系
      // 例如：添加CSS类、改变颜色、显示动画等
      Message.info(`找到 ${relatedRelations.length} 个与该节点相关的关系`);

      // 可以滚动到第一个相关关系的位置
      // scrollToRelation(relatedRelations[0]);
    } else {
      Message.info('该节点暂无相关关系');
    }

    // 可以触发图谱组件的高亮效果
    // emit('highlight-relations', relatedRelations);
  };

  // 删除关系
  const handleDeleteRelation = async (relation: ConfigItemRelation) => {
    try {
      await deleteConfigItemRelation(relation.id);
      Message.success('关系删除成功');
      await loadRelations();
    } catch (err) {
      // console.error('Failed to delete relation:', err);
    }
  };

  // 加载节点详细信息
  const loadNodeDetails = async (node: ConfigItem) => {
    try {
      // 设置选中的节点
      selectedNode.value = node;

      // 调用API获取节点的详细信息
      const { data: configItemData } = await getConfigItem(node.id);

      // 更新选中节点的详细信息
      Object.assign(selectedNode.value, configItemData);

      // 加载节点的属性信息
      const { data: attributesData } = await getConfigItemAttributes(node.id);

      // 将属性信息添加到选中节点
      selectedNode.value.attributes = attributesData;
      selectedNode.value.detailsLoaded = true;

      // 高亮显示与该节点相关的关系
      highlightRelatedConnections(node);

      // 可以触发事件通知父组件显示详情
      // emit('show-node-details', selectedNode.value);
    } catch (error) {
      // console.error('Failed to load node details:', error);
      Message.error('加载节点详情失败');
    }
  };

  // 图谱节点点击事件
  const handleNodeClick = (node: ConfigItem) => {
    // 处理节点点击事件，显示节点详情
    if (node && node.id) {
      // 显示节点选中信息
      Message.info(`已选中配置项: ${node.name} (${node.ci_id || node.id})`);

      // 加载该节点的详细信息
      loadNodeDetails(node);

      // 触发事件通知父组件节点被选中
      emit('nodeSelected', node);
    }
  };

  // 图谱节点编辑事件
  const handleNodeEdit = (node: ConfigItem) => {
    // 触发编辑事件到父组件
    emit('nodeEdit', node);
  };

  // 取消操作
  const handleCancel = () => {
    modalVisible.value = false;
  };

  onMounted(() => {
    loadRelationTypes();
  });
</script>

<style lang="less" scoped>
  .relation-container {
    .add-relation-card {
      margin-bottom: 16px;
    }

    .relation-list-card {
      margin-bottom: 16px;
    }

    .relation-graph-card {
      // RelationGraph组件自带样式
    }
  }

  .ci-info {
    .ci-name {
      font-weight: 500;
      color: var(--color-text-1);
    }

    .ci-id {
      font-size: 12px;
      color: var(--color-text-3);
      margin-top: 2px;
    }
  }
</style>
