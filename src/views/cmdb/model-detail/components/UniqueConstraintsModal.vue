<template>
  <a-modal
    v-model:visible="modalVisible"
    title="唯一性约束管理"
    width="800px"
    @ok="handleSubmit"
    @cancel="handleCancel"
  >
    <div class="constraints-container">
      <!-- 现有约束列表 -->
      <div class="constraints-list">
        <div class="list-header">
          <h4>现有约束</h4>
          <a-button type="primary" size="small" @click="addConstraint">
            <template #icon><icon-plus /></template>
            添加约束
          </a-button>
        </div>

        <div v-if="constraints.length === 0" class="empty-state">
          <icon-info-circle :size="32" />
          <p>暂无唯一性约束</p>
        </div>

        <div v-else class="constraint-items">
          <div
            v-for="(constraint, index) in constraints"
            :key="constraint.id || index"
            class="constraint-item"
          >
            <div class="constraint-header">
              <div class="constraint-info">
                <span class="constraint-name">{{ constraint.name }}</span>
                <a-tag v-if="constraint.is_system" color="blue" size="small"
                  >系统</a-tag
                >
              </div>
              <div class="constraint-actions">
                <a-button size="mini" @click="editConstraint(index)">
                  <icon-edit :size="12" />
                </a-button>
                <a-button
                  size="mini"
                  status="danger"
                  :disabled="constraint.is_system"
                  @click="deleteConstraint(index)"
                >
                  <icon-delete :size="12" />
                </a-button>
              </div>
            </div>
            <div class="constraint-fields">
              <a-tag
                v-for="fieldId in constraint.field_ids"
                :key="fieldId"
                size="small"
              >
                {{ getFieldName(fieldId) }}
              </a-tag>
            </div>
            <div v-if="constraint.description" class="constraint-description">
              {{ constraint.description }}
            </div>
          </div>
        </div>
      </div>

      <!-- 约束编辑表单 -->
      <div v-if="editingIndex !== -1" class="constraint-form">
        <div class="form-header">
          <h4
            >{{ editingIndex === constraints.length ? '添加' : '编辑' }}约束</h4
          >
          <a-button size="small" @click="cancelEdit">
            <icon-close />
          </a-button>
        </div>

        <a-form
          ref="formRef"
          :model="editingConstraint"
          :rules="rules"
          layout="vertical"
        >
          <a-form-item label="约束名称" field="name">
            <a-input
              v-model="editingConstraint.name"
              placeholder="请输入约束名称"
            />
          </a-form-item>

          <a-form-item label="字段组合" field="field_ids">
            <a-select
              v-model="editingConstraint.field_ids"
              placeholder="请选择字段"
              multiple
              :max-tag-count="3"
            >
              <a-option
                v-for="attr in attributes"
                :key="attr.id"
                :value="attr.id"
                :label="attr.name"
              />
            </a-select>
          </a-form-item>

          <a-form-item label="描述" field="description">
            <a-textarea
              v-model="editingConstraint.description"
              placeholder="请输入约束描述"
              :rows="2"
            />
          </a-form-item>

          <div class="form-actions">
            <a-button @click="cancelEdit">取消</a-button>
            <a-button type="primary" @click="saveConstraint">保存</a-button>
          </div>
        </a-form>
      </div>
    </div>
  </a-modal>
</template>

<script setup lang="ts">
  import { ref, reactive, computed, watch, onMounted } from 'vue';
  import { Message, Modal } from '@arco-design/web-vue';
  import { useModelDesignerStore } from '@/store/modules/model-designer';

  interface Props {
    visible: boolean;
    modelId: number;
    attributes: any[];
  }

  interface Emits {
    (e: 'update:visible', visible: boolean): void;
  }

  const props = defineProps<Props>();
  const emit = defineEmits<Emits>();

  const formRef = ref();
  const constraints = ref<any[]>([]);
  const editingIndex = ref(-1);
  const loading = ref(false);
  const designerStore = useModelDesignerStore();

  const modalVisible = computed({
    get: () => props.visible,
    set: (value) => emit('update:visible', value),
  });

  const editingConstraint = reactive({
    id: '',
    name: '',
    field_ids: [],
    description: '',
    is_system: false,
    enabled: true,
  });

  const rules = {
    name: [
      { required: true, message: '请输入约束名称' },
      { minLength: 2, message: '约束名称至少2个字符' },
    ],
    field_ids: [
      { required: true, message: '请选择至少一个字段' },
      { type: 'array', minLength: 1, message: '请选择至少一个字段' },
    ],
  };

  const getFieldName = (fieldId: string | number) => {
    const field = props.attributes.find(
      (attr) => attr.id === fieldId || attr.code === fieldId
    );
    return field?.name || `${fieldId}`;
  };

  // 重置编辑状态
  const resetEditingConstraint = () => {
    Object.assign(editingConstraint, {
      name: '',
      field_ids: [],
      description: '',
      is_system: false,
    });
  };

  // 取消编辑
  const cancelEdit = () => {
    editingIndex.value = -1;
    resetEditingConstraint();
  };

  const mapFromStore = (c: any) => ({
    id: c.id,
    name: c.name,
    description: c.description || '',
    field_ids: Array.isArray(c.fields) ? [...c.fields] : [],
    is_system: !!c.isSystem,
    enabled: c.enabled !== false,
  });

  const fetchConstraints = async () => {
    try {
      loading.value = true;
      const list = designerStore.modelSchema.uniqueConstraints || [];
      constraints.value = list.map(mapFromStore);
    } catch (error) {
      Message.error('获取约束列表失败');
    } finally {
      loading.value = false;
    }
  };

  const addConstraint = () => {
    editingIndex.value = constraints.value.length;
    resetEditingConstraint();
  };

  const editConstraint = (index: number) => {
    editingIndex.value = index;
    const constraint = constraints.value[index];
    Object.assign(editingConstraint, {
      id: constraint.id || '',
      name: constraint.name,
      field_ids: [...constraint.field_ids],
      description: constraint.description || '',
      is_system: constraint.is_system || false,
      enabled: constraint.enabled !== false,
    });
  };

  const deleteConstraint = (index: number) => {
    const constraint = constraints.value[index];

    Modal.confirm({
      title: '确认删除约束？',
      content: `删除约束"${constraint.name}"后不可恢复`,
      onOk: async () => {
        try {
          if (constraint.id) {
            designerStore.deleteUniqueConstraint(constraint.id);
          }
          constraints.value.splice(index, 1);
          Message.success('删除成功');
        } catch (error) {
          Message.error('删除失败');
        }
      },
    });
  };

  const saveConstraint = async () => {
    try {
      const valid = await formRef.value?.validate();
      if (!valid) return;

      if (editingIndex.value === constraints.value.length) {
        // 新增
        const created = designerStore.addUniqueConstraint({
          name: editingConstraint.name,
          description: editingConstraint.description,
          fields: [...editingConstraint.field_ids],
          enabled: editingConstraint.enabled !== false,
        });
        constraints.value.push(mapFromStore(created));
        Message.success('添加成功');
      } else {
        // 编辑
        const current = constraints.value[editingIndex.value];
        designerStore.updateUniqueConstraint(current.id, {
          name: editingConstraint.name,
          description: editingConstraint.description,
          fields: [...editingConstraint.field_ids],
          enabled: editingConstraint.enabled !== false,
        });
        // 同步到本地展示
        constraints.value[editingIndex.value] = {
          ...current,
          name: editingConstraint.name,
          description: editingConstraint.description,
          field_ids: [...editingConstraint.field_ids],
          enabled: editingConstraint.enabled !== false,
        };
        Message.success('更新成功');
      }

      cancelEdit();
    } catch (error) {
      Message.error('保存失败');
    }
  };

  const handleSubmit = () => {
    emit('update:visible', false);
  };

  const handleCancel = () => {
    if (editingIndex.value !== -1) {
      cancelEdit();
    } else {
      emit('update:visible', false);
    }
  };

  watch(
    () => props.visible,
    (visible) => {
      if (visible) {
        fetchConstraints();
      }
    }
  );

  // 组件挂载时初始化数据
  onMounted(() => {
    if (props.visible) {
      fetchConstraints();
    }
  });
</script>

<style scoped>
  .constraints-container {
    display: flex;
    gap: 24px;
    min-height: 400px;
  }

  .constraints-list {
    flex: 1;
  }

  .list-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 16px;
  }

  .list-header h4 {
    margin: 0;
    font-size: 16px;
    font-weight: 600;
  }

  .empty-state {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    height: 200px;
    color: var(--color-text-3);
  }

  .empty-state p {
    margin: 12px 0 0 0;
  }

  .constraint-items {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .constraint-item {
    border: 1px solid var(--color-border-2);
    border-radius: 8px;
    padding: 12px;
  }

  .constraint-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 8px;
  }

  .constraint-info {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .constraint-name {
    font-weight: 500;
  }

  .constraint-actions {
    display: flex;
    gap: 4px;
  }

  .constraint-fields {
    display: flex;
    flex-wrap: wrap;
    gap: 4px;
    margin-bottom: 8px;
  }

  .constraint-description {
    font-size: 12px;
    color: var(--color-text-3);
  }

  .constraint-form {
    width: 320px;
    border-left: 1px solid var(--color-border-2);
    padding-left: 24px;
  }

  .form-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 16px;
  }

  .form-header h4 {
    margin: 0;
    font-size: 16px;
    font-weight: 600;
  }

  .form-actions {
    display: flex;
    justify-content: flex-end;
    gap: 8px;
    margin-top: 16px;
  }
</style>
