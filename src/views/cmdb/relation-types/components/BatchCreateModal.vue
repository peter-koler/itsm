<template>
  <a-modal
    v-model:visible="modalVisible"
    :title="$t('cmdb.relation_types.batch_create')"
    :width="800"
    :mask-closable="false"
    :esc-to-close="false"
    @cancel="handleCancel"
    @before-ok="handleSubmit"
  >
    <div class="batch-create-container">
      <!-- 操作说明 -->
      <a-alert
        :message="$t('cmdb.relation_types.batch_create.tip')"
        type="info"
        show-icon
        style="margin-bottom: 16px"
      />

      <!-- 快速添加预设类型 -->
      <a-card
        :title="$t('cmdb.relation_types.preset_types')"
        size="small"
        style="margin-bottom: 16px"
      >
        <div class="preset-actions">
          <a-button size="small" @click="addAllPresets">
            {{ $t('cmdb.relation_types.add_all_presets') }}
          </a-button>
          <a-button size="small" @click="clearAll">
            {{ $t('cmdb.relation_types.clear_all') }}
          </a-button>
        </div>

        <div class="preset-grid">
          <div
            v-for="preset in presetTypes"
            :key="preset.code"
            class="preset-item"
            :class="{ selected: isPresetSelected(preset) }"
            @click="togglePreset(preset)"
          >
            <div class="preset-name">{{ preset.name }}</div>
            <div class="preset-code">{{ preset.code }}</div>
            <div class="preset-desc">{{ preset.description }}</div>
            <div class="preset-bidirectional">
              <a-tag
                :color="preset.is_bidirectional ? 'green' : 'gray'"
                size="small"
              >
                {{
                  preset.is_bidirectional
                    ? $t('cmdb.relation_types.bidirectional')
                    : $t('cmdb.relation_types.unidirectional')
                }}
              </a-tag>
            </div>
          </div>
        </div>
      </a-card>

      <!-- 关系类型列表 -->
      <a-card :title="$t('cmdb.relation_types.to_create_list')" size="small">
        <template #extra>
          <a-button type="primary" size="small" @click="addCustomType">
            <template #icon>
              <icon-plus />
            </template>
            {{ $t('cmdb.relation_types.add_custom') }}
          </a-button>
        </template>

        <div v-if="relationTypes.length === 0" class="empty-state">
          <a-empty
            :description="$t('cmdb.relation_types.no_types_to_create')"
          />
        </div>

        <div v-else class="relation-types-list">
          <div
            v-for="(item, index) in relationTypes"
            :key="index"
            class="relation-type-item"
          >
            <a-form :model="item" layout="inline" size="small">
              <a-form-item
                :field="`name_${index}`"
                :label="$t('cmdb.relation_types.name')"
                :rules="[
                  {
                    required: true,
                    message: $t('cmdb.relation_types.name.required'),
                  },
                ]"
              >
                <a-input
                  v-model="item.name"
                  :placeholder="$t('cmdb.relation_types.name.placeholder')"
                  style="width: 150px"
                />
              </a-form-item>

              <a-form-item
                :field="`code_${index}`"
                :label="$t('cmdb.relation_types.code')"
                :rules="[
                  {
                    required: true,
                    message: $t('cmdb.relation_types.code.required'),
                  },
                  {
                    pattern: /^[a-zA-Z][a-zA-Z0-9_]*$/,
                    message: $t('cmdb.relation_types.code.pattern'),
                  },
                ]"
              >
                <a-input
                  v-model="item.code"
                  :placeholder="$t('cmdb.relation_types.code.placeholder')"
                  style="width: 120px"
                />
              </a-form-item>

              <a-form-item :label="$t('cmdb.relation_types.is_bidirectional')">
                <a-switch v-model="item.is_bidirectional" size="small" />
              </a-form-item>

              <a-form-item>
                <a-button
                  type="text"
                  size="small"
                  status="danger"
                  @click="removeType(index)"
                >
                  <template #icon>
                    <icon-delete />
                  </template>
                </a-button>
              </a-form-item>
            </a-form>

            <div class="relation-type-desc">
              <a-textarea
                v-model="item.description"
                :placeholder="$t('cmdb.relation_types.description.placeholder')"
                :auto-size="{ minRows: 1, maxRows: 3 }"
                size="small"
              />
            </div>
          </div>
        </div>
      </a-card>
    </div>
  </a-modal>
</template>

<script lang="ts" setup>
  import { ref, computed } from 'vue';
  import { useI18n } from 'vue-i18n';
  import { Message } from '@arco-design/web-vue';
  import { IconPlus, IconDelete } from '@arco-design/web-vue/es/icon';
  import {
    batchCreateRelationTypes,
    type RelationTypeCreate,
  } from '@/api/cmdb/relation-type';

  interface Props {
    visible: boolean;
  }

  interface Emits {
    (e: 'update:visible', visible: boolean): void;
    (e: 'success'): void;
  }

  const props = withDefaults(defineProps<Props>(), {
    visible: false,
  });

  const emit = defineEmits<Emits>();
  const { t } = useI18n();

  const modalVisible = computed({
    get() {
      return props.visible;
    },
    set(value) {
      emit('update:visible', value);
    },
  });

  // 预设关系类型
  const presetTypes = [
    {
      name: '调用-被调用',
      code: 'call',
      description: '表示一个配置项调用另一个配置项的服务',
      is_bidirectional: false,
    },
    {
      name: '包含-属于',
      code: 'contain',
      description: '表示一个配置项包含另一个配置项',
      is_bidirectional: false,
    },
    {
      name: '运行-运行于',
      code: 'run_on',
      description: '表示一个配置项运行在另一个配置项上',
      is_bidirectional: false,
    },
    {
      name: '部署-部署于',
      code: 'deploy_on',
      description: '表示一个配置项部署在另一个配置项上',
      is_bidirectional: false,
    },
    {
      name: '连接',
      code: 'connect',
      description: '表示两个配置项之间的连接关系',
      is_bidirectional: true,
    },
    {
      name: '依赖',
      code: 'depend',
      description: '表示一个配置项依赖另一个配置项',
      is_bidirectional: false,
    },
    {
      name: '管理',
      code: 'manage',
      description: '表示一个配置项管理另一个配置项',
      is_bidirectional: false,
    },
    {
      name: '监控',
      code: 'monitor',
      description: '表示一个配置项监控另一个配置项',
      is_bidirectional: false,
    },
  ];

  // 要创建的关系类型列表
  const relationTypes = ref<RelationTypeCreate[]>([]);

  // 检查预设类型是否已选择
  const isPresetSelected = (preset: any) => {
    return relationTypes.value.some((item) => item.code === preset.code);
  };

  // 切换预设类型选择
  const togglePreset = (preset: any) => {
    const index = relationTypes.value.findIndex(
      (item) => item.code === preset.code
    );
    if (index >= 0) {
      relationTypes.value.splice(index, 1);
    } else {
      relationTypes.value.push({
        name: preset.name,
        code: preset.code,
        description: preset.description,
        is_bidirectional: preset.is_bidirectional,
        is_active: true,
      });
    }
  };

  // 添加所有预设类型
  const addAllPresets = () => {
    presetTypes.forEach((preset) => {
      if (!isPresetSelected(preset)) {
        relationTypes.value.push({
          name: preset.name,
          code: preset.code,
          description: preset.description,
          is_bidirectional: preset.is_bidirectional,
          is_active: true,
        });
      }
    });
  };

  // 清空所有
  const clearAll = () => {
    relationTypes.value = [];
  };

  // 添加自定义类型
  const addCustomType = () => {
    relationTypes.value.push({
      name: '',
      code: '',
      description: '',
      is_bidirectional: false,
      is_active: true,
    });
  };

  // 移除类型
  const removeType = (index: number) => {
    relationTypes.value.splice(index, 1);
  };

  // 验证数据
  const validateData = () => {
    if (relationTypes.value.length === 0) {
      Message.warning(t('cmdb.relation_types.no_types_to_create'));
      return false;
    }

    // 检查必填字段
    for (let i = 0; i < relationTypes.value.length; i += 1) {
      const item = relationTypes.value[i];
      if (!item.name || !item.code) {
        Message.warning(
          t('cmdb.relation_types.incomplete_data', { index: i + 1 })
        );
        return false;
      }
    }

    // 检查编码格式
    for (let i = 0; i < relationTypes.value.length; i += 1) {
      const item = relationTypes.value[i];
      if (!/^[a-zA-Z][a-zA-Z0-9_]*$/.test(item.code)) {
        Message.warning(
          t('cmdb.relation_types.invalid_code', {
            index: i + 1,
            code: item.code,
          })
        );
        return false;
      }
    }

    // 检查重复编码
    const codes = relationTypes.value.map((item) => item.code);
    const uniqueCodes = [...new Set(codes)];
    if (codes.length !== uniqueCodes.length) {
      Message.warning(t('cmdb.relation_types.duplicate_codes'));
      return false;
    }

    return true;
  };

  // 取消
  const handleCancel = () => {
    relationTypes.value = [];
    modalVisible.value = false;
  };

  // 提交
  const handleSubmit = async () => {
    if (!validateData()) {
      return false;
    }

    try {
      const { data } = await batchCreateRelationTypes(relationTypes.value);

      if (data.error_count > 0) {
        Message.warning(
          t('cmdb.relation_types.batch_create.partial_success', {
            created: data.created_count,
            failed: data.error_count,
          })
        );

        // 显示错误信息
        data.errors.forEach((error: string) => {
          Message.error(error);
        });
      } else {
        Message.success(
          t('cmdb.relation_types.batch_create.success', {
            count: data.created_count,
          })
        );
      }

      emit('success');
      relationTypes.value = [];
      modalVisible.value = false;
      return true;
    } catch (err) {
      // console.error(err);
      return false;
    }
  };
</script>

<style scoped lang="less">
  .batch-create-container {
    max-height: 600px;
    overflow-y: auto;
  }

  .preset-actions {
    display: flex;
    gap: 8px;
    margin-bottom: 12px;
  }

  .preset-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
    gap: 8px;
  }

  .preset-item {
    padding: 8px;
    border: 1px solid var(--color-border-2);
    border-radius: 4px;
    cursor: pointer;
    transition: all 0.2s;

    &:hover {
      border-color: var(--color-primary-light-4);
      background-color: var(--color-primary-light-1);
    }

    &.selected {
      border-color: var(--color-primary-6);
      background-color: var(--color-primary-light-1);
    }
  }

  .preset-name {
    font-weight: 500;
    margin-bottom: 4px;
  }

  .preset-code {
    font-size: 12px;
    color: var(--color-text-3);
    font-family: monospace;
    margin-bottom: 4px;
  }

  .preset-desc {
    font-size: 12px;
    color: var(--color-text-2);
    line-height: 1.4;
    margin-bottom: 4px;
  }

  .preset-bidirectional {
    display: flex;
    justify-content: flex-end;
  }

  .empty-state {
    padding: 40px 0;
  }

  .relation-types-list {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .relation-type-item {
    padding: 12px;
    border: 1px solid var(--color-border-2);
    border-radius: 4px;
    background-color: var(--color-fill-1);
  }

  .relation-type-desc {
    margin-top: 8px;
  }
</style>
