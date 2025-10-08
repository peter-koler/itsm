<template>
  <div class="config-item-detail-final">
    <a-spin :loading="loading" style="width: 100%">
      <!-- 基本信息卡片 -->
      <a-card
        class="info-card"
        :title="$t('cmdb.configRepository.detail.basicInfo')"
      >
        <a-descriptions :column="2" bordered>
          <a-descriptions-item :label="$t('cmdb.configRepository.detail.name')">
            {{ itemDetail?.name }}
          </a-descriptions-item>
          <a-descriptions-item :label="$t('cmdb.configRepository.detail.ciId')">
            {{ itemDetail?.ci_id }}
          </a-descriptions-item>
          <a-descriptions-item
            :label="$t('cmdb.configRepository.detail.model')"
          >
            <a-tag color="blue">{{ itemDetail?.model?.name }}</a-tag>
          </a-descriptions-item>
          <a-descriptions-item
            :label="$t('cmdb.configRepository.detail.status')"
          >
            <a-tag :color="getStatusColor(itemDetail?.status)">
              {{ $t(`cmdb.configRepository.${itemDetail?.status}`) }}
            </a-tag>
          </a-descriptions-item>
          <a-descriptions-item
            :label="$t('cmdb.configRepository.detail.description')"
            :span="2"
          >
            {{
              itemDetail?.description ||
              $t('cmdb.configRepository.noDescription')
            }}
          </a-descriptions-item>
          <a-descriptions-item
            :label="$t('cmdb.configRepository.detail.createdAt')"
          >
            {{ $formatTime(itemDetail?.created_at) }}
          </a-descriptions-item>
          <a-descriptions-item
            :label="$t('cmdb.configRepository.detail.updatedAt')"
          >
            {{ $formatTime(itemDetail?.updated_at) }}
          </a-descriptions-item>
        </a-descriptions>
      </a-card>

      <!-- 动态表单区域 -->
      <a-card
        v-if="modelAttributes.length > 0"
        class="form-card"
        :title="$t('cmdb.configRepository.detail.attributes')"
      >
        <!-- 动态表单 -->
        <a-form
          ref="formRef"
          :model="formData"
          layout="vertical"
          :disabled="!editMode"
        >
          <a-row :gutter="16">
            <a-col
              v-for="attribute in modelAttributes"
              :key="attribute.id"
              :span="getColSpan(attribute)"
            >
              <a-form-item
                :field="attribute.code"
                :label="attribute.name"
                :rules="getFieldRules(attribute)"
              >
                <!-- 文本输入 -->
                <a-input
                  v-if="attribute.type === 'text'"
                  v-model="formData[attribute.code]"
                  :placeholder="attribute.placeholder"
                  :disabled="!editMode"
                />

                <!-- 多行文本 -->
                <a-textarea
                  v-else-if="attribute.type === 'textarea'"
                  v-model="formData[attribute.code]"
                  :placeholder="attribute.placeholder"
                  :disabled="!editMode"
                  :rows="3"
                />

                <!-- 数字输入 -->
                <a-input-number
                  v-else-if="attribute.type === 'number'"
                  v-model="formData[attribute.code]"
                  :placeholder="attribute.placeholder"
                  :disabled="!editMode"
                  style="width: 100%"
                />

                <!-- 单选下拉 -->
                <a-select
                  v-else-if="attribute.type === 'select'"
                  v-model="formData[attribute.code]"
                  :placeholder="attribute.placeholder"
                  :disabled="!editMode"
                  allow-clear
                >
                  <a-option
                    v-for="option in attribute.options"
                    :key="option.value"
                    :value="option.value"
                  >
                    {{ option.label }}
                  </a-option>
                </a-select>

                <!-- 多选下拉 -->
                <a-select
                  v-else-if="attribute.type === 'multiselect'"
                  v-model="formData[attribute.code]"
                  :placeholder="attribute.placeholder"
                  :disabled="!editMode"
                  multiple
                  allow-clear
                >
                  <a-option
                    v-for="option in attribute.options"
                    :key="option.value"
                    :value="option.value"
                  >
                    {{ option.label }}
                  </a-option>
                </a-select>

                <!-- 日期选择 -->
                <a-date-picker
                  v-else-if="attribute.type === 'date'"
                  v-model="formData[attribute.code]"
                  :placeholder="attribute.placeholder"
                  :disabled="!editMode"
                  style="width: 100%"
                />

                <!-- 日期时间选择 -->
                <a-date-picker
                  v-else-if="attribute.type === 'datetime'"
                  v-model="formData[attribute.code]"
                  :placeholder="attribute.placeholder"
                  :disabled="!editMode"
                  show-time
                  style="width: 100%"
                />

                <!-- 布尔值开关 -->
                <a-switch
                  v-else-if="attribute.type === 'boolean'"
                  v-model="formData[attribute.code]"
                  :disabled="!editMode"
                />

                <!-- 默认文本输入 -->
                <a-input
                  v-else
                  v-model="formData[attribute.code]"
                  :placeholder="attribute.placeholder"
                  :disabled="!editMode"
                />
              </a-form-item>
            </a-col>
          </a-row>
        </a-form>

        <!-- 操作按钮 -->
        <div class="form-actions">
          <a-space>
            <a-button v-if="!editMode" type="primary" @click="handleEdit">
              <template #icon>
                <icon-edit />
              </template>
              {{ $t('cmdb.configRepository.detail.edit') }}
            </a-button>
            <template v-else>
              <a-button type="primary" :loading="saving" @click="handleSave">
                <template #icon>
                  <icon-save />
                </template>
                {{ $t('cmdb.configRepository.detail.save') }}
              </a-button>
              <a-button @click="handleCancel">
                {{ $t('cmdb.configRepository.detail.cancel') }}
              </a-button>
            </template>
            <a-button @click="handleExport">
              <template #icon>
                <icon-download />
              </template>
              {{ $t('cmdb.configRepository.detail.export') }}
            </a-button>
          </a-space>
        </div>
      </a-card>

      <!-- 关系图谱卡片 -->
      <a-card
        class="relation-card"
        :title="$t('cmdb.configRepository.detail.relations')"
      >
        <div class="relation-actions">
          <a-space>
            <a-button type="primary" @click="handleViewTopology">
              <template #icon>
                <icon-relation />
              </template>
              {{ $t('cmdb.configRepository.detail.viewTopology') }}
            </a-button>
            <a-button @click="handleManageRelations">
              <template #icon>
                <icon-settings />
              </template>
              {{ $t('cmdb.configRepository.detail.manageRelations') }}
            </a-button>
          </a-space>
        </div>

        <!-- 关系列表 -->
        <div v-if="relationList.length > 0" class="relation-list">
          <a-table
            :data="relationList"
            :pagination="false"
            :bordered="false"
            size="small"
          >
            <template #columns>
              <a-table-column
                :title="$t('cmdb.configRepository.detail.relationType')"
                data-index="relation_type"
                :width="120"
              >
                <template #cell="{ record }">
                  <a-tag>{{ record.relation_type }}</a-tag>
                </template>
              </a-table-column>

              <a-table-column
                :title="$t('cmdb.configRepository.detail.targetItem')"
                data-index="target_name"
              >
                <template #cell="{ record }">
                  <a-link @click="handleViewRelatedItem(record.target_id)">
                    {{ record.target_name }}
                  </a-link>
                </template>
              </a-table-column>

              <a-table-column
                :title="$t('cmdb.configRepository.detail.direction')"
                data-index="direction"
                :width="100"
                align="center"
              >
                <template #cell="{ record }">
                  <icon-arrow-right v-if="record.direction === 'outgoing'" />
                  <icon-arrow-left
                    v-else-if="record.direction === 'incoming'"
                  />
                  <icon-swap v-else />
                </template>
              </a-table-column>
            </template>
          </a-table>
        </div>
        <div v-else class="no-relations">
          <a-empty
            :description="$t('cmdb.configRepository.detail.noRelations')"
          />
        </div>
      </a-card>
    </a-spin>

    <!-- 关系管理弹窗 -->
    <RelationModal
      v-model:visible="relationModalVisible"
      :config-item="itemDetail"
      @success="handleRelationSuccess"
    />

    <!-- 关系图谱弹窗 -->
    <TopologyModal
      v-model:visible="topologyModalVisible"
      :config-item="itemDetail"
    />
  </div>
</template>

<script lang="ts" setup>
  import { ref, onMounted, watch } from 'vue';
  import { useI18n } from 'vue-i18n';
  import { Message } from '@arco-design/web-vue';

  import useLoading from '@/hooks/loading';
  import {
    getConfigurationItem,
    updateConfigurationItem,
    getModelAttributes,
    getItemRelations,
    exportConfigurationItem,
    type ConfigurationItem,
    type ModelAttribute,
    type ItemRelation,
  } from '@/api/cmdb/enhanced-model';

  import RelationModal from './RelationModal.vue';
  import TopologyModal from './TopologyModal.vue';

  interface Props {
    itemId: string;
    modelId?: string;
  }

  interface Emits {
    (e: 'back'): void;
  }

  const props = defineProps<Props>();
  defineEmits<Emits>();

  const { loading, setLoading } = useLoading(true);
  const { t } = useI18n();

  // 数据状态
  const itemDetail = ref<ConfigurationItem | null>(null);
  const modelAttributes = ref<ModelAttribute[]>([]);
  const relationList = ref<ItemRelation[]>([]);

  // 表单状态
  const editMode = ref(false);
  const saving = ref(false);
  const formRef = ref();
  const formData = ref<Record<string, any>>({});
  const originalFormData = ref<Record<string, any>>({});

  // 弹窗状态
  const relationModalVisible = ref(false);
  const topologyModalVisible = ref(false);

  // 获取配置项详情
  const fetchItemDetail = async () => {
    try {
      setLoading(true);
      const { data } = await getConfigurationItem(props.itemId);
      itemDetail.value = data;

      // 初始化表单数据
      formData.value = { ...data.attributes };
      originalFormData.value = { ...data.attributes };
    } catch (err) {
      console.error('获取配置项详情失败:', err);
      Message.error(t('cmdb.configRepository.detail.fetchItemFailed'));
    } finally {
      setLoading(false);
    }
  };

  // 获取模型属性
  const fetchModelAttributes = async () => {
    if (!itemDetail.value?.model?.id) return;

    try {
      const { data } = await getModelAttributes(itemDetail.value.model.id);
      modelAttributes.value = data;
    } catch (err) {
      console.error('获取模型属性失败:', err);
    }
  };

  // 获取关系列表
  const fetchRelations = async () => {
    try {
      const { data } = await getItemRelations(props.itemId);
      relationList.value = data;
    } catch (err) {
      console.error('获取关系列表失败:', err);
    }
  };

  // 获取字段栅格跨度
  const getColSpan = (attribute: ModelAttribute) => {
    if (attribute.type === 'textarea') return 24;
    return 12;
  };

  // 获取字段验证规则
  const getFieldRules = (attribute: ModelAttribute) => {
    const rules: any[] = [];

    if (attribute.required) {
      rules.push({
        required: true,
        message: t('cmdb.configRepository.detail.fieldRequired', {
          field: attribute.name,
        }),
      });
    }

    if (attribute.validation_rules) {
      attribute.validation_rules.forEach((rule) => {
        if (rule.startsWith('regex:')) {
          const pattern = rule.replace('regex:', '');
          rules.push({
            pattern: new RegExp(pattern),
            message: t('cmdb.configRepository.detail.fieldInvalid', {
              field: attribute.name,
            }),
          });
        }
      });
    }

    return rules;
  };

  // 编辑模式
  const handleEdit = () => {
    editMode.value = true;
  };

  // 保存
  const handleSave = async () => {
    try {
      // 表单验证
      const valid = await formRef.value?.validate();
      if (!valid) return;

      saving.value = true;
      await updateConfigurationItem(props.itemId, {
        attributes: formData.value,
      });

      Message.success(t('cmdb.configRepository.detail.saveSuccess'));
      editMode.value = false;
      originalFormData.value = { ...formData.value };

      // 刷新数据
      await fetchItemDetail();
    } catch (err) {
      console.error('保存失败:', err);
      Message.error(t('cmdb.configRepository.detail.saveFailed'));
    } finally {
      saving.value = false;
    }
  };

  // 取消编辑
  const handleCancel = () => {
    formData.value = { ...originalFormData.value };
    editMode.value = false;
  };

  // 导出
  const handleExport = async () => {
    try {
      await exportConfigurationItem(props.itemId);
      Message.success(t('cmdb.configRepository.detail.exportSuccess'));
    } catch (err) {
      console.error('导出失败:', err);
      Message.error(t('cmdb.configRepository.detail.exportFailed'));
    }
  };

  // 查看关系图谱
  const handleViewTopology = () => {
    topologyModalVisible.value = true;
  };

  // 管理关系
  const handleManageRelations = () => {
    relationModalVisible.value = true;
  };

  // 查看关联配置项
  const handleViewRelatedItem = (itemId: string) => {
    // 可以通过路由跳转或弹窗显示
    console.log('查看关联配置项:', itemId);
  };

  // 关系管理成功回调
  const handleRelationSuccess = () => {
    relationModalVisible.value = false;
    fetchRelations();
  };

  // 获取状态颜色
  const getStatusColor = (status?: string) => {
    const colors = {
      active: 'green',
      inactive: 'orange',
      deprecated: 'red',
    };
    return colors[status as keyof typeof colors] || 'gray';
  };

  // 监听itemId变化
  watch(
    () => props.itemId,
    () => {
      if (props.itemId) {
        fetchItemDetail();
      }
    }
  );

  // 监听itemDetail变化
  watch(itemDetail, () => {
    if (itemDetail.value) {
      fetchModelAttributes();
      fetchRelations();
    }
  });

  onMounted(() => {
    if (props.itemId) {
      fetchItemDetail();
    }
  });
</script>

<style scoped lang="less">
  .config-item-detail-final {
    .info-card,
    .form-card,
    .relation-card {
      margin-bottom: 16px;
    }

    .form-actions {
      margin-top: 24px;
      padding-top: 16px;
      border-top: 1px solid var(--color-border);
      text-align: right;
    }

    .relation-actions {
      margin-bottom: 16px;
    }

    .relation-list {
      margin-top: 16px;
    }

    .no-relations {
      text-align: center;
      padding: 40px 20px;
    }
  }
</style>
