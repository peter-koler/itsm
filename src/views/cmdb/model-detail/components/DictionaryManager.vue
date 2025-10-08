<template>
  <a-modal
    v-model:visible="visible"
    title="数据字典管理"
    width="900px"
    :footer="false"
    @cancel="handleCancel"
  >
    <div class="dictionary-manager">
      <div class="manager-header">
        <a-input-search
          v-model="searchKeyword"
          placeholder="搜索数据字典"
          style="width: 300px"
        />
        <a-button type="primary" @click="showCreateDialog = true">
          <icon-plus />
          新建字典
        </a-button>
      </div>

      <div class="dictionaries-list">
        <a-table
          :data="filteredDictionaries"
          :pagination="{ pageSize: 10 }"
          :loading="loading"
        >
          <template #columns>
            <a-table-column title="字典名称" data-index="name" />
            <a-table-column title="字典编码" data-index="code" />
            <a-table-column title="描述" data-index="description" />
            <a-table-column title="选项数量" data-index="optionsCount">
              <template #cell="{ record }">
                {{ record.options?.length || 0 }}
              </template>
            </a-table-column>
            <a-table-column title="创建时间" data-index="createdAt">
              <template #cell="{ record }">
                {{ formatDate(record.createdAt) }}
              </template>
            </a-table-column>
            <a-table-column title="操作" width="180">
              <template #cell="{ record }">
                <a-button-group size="small">
                  <a-button @click="selectDictionary(record)">选择</a-button>
                  <a-button @click="viewOptions(record)">查看</a-button>
                  <a-button @click="editDictionary(record)">编辑</a-button>
                  <a-button
                    status="danger"
                    @click="deleteDictionary(record.id)"
                  >
                    删除
                  </a-button>
                </a-button-group>
              </template>
            </a-table-column>
          </template>
        </a-table>
      </div>
    </div>

    <!-- 创建/编辑字典对话框 -->
    <a-modal
      v-model:visible="showCreateDialog"
      :title="editingDictionary ? '编辑数据字典' : '新建数据字典'"
      width="700px"
      @ok="saveDictionary"
      @cancel="resetForm"
    >
      <a-form :model="dictionaryForm" layout="vertical">
        <a-row :gutter="16">
          <a-col :span="12">
            <a-form-item
              field="name"
              label="字典名称"
              :rules="[{ required: true, message: '请输入字典名称' }]"
            >
              <a-input
                v-model="dictionaryForm.name"
                placeholder="请输入字典名称"
              />
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item
              field="code"
              label="字典编码"
              :rules="[{ required: true, message: '请输入字典编码' }]"
            >
              <a-input
                v-model="dictionaryForm.code"
                placeholder="请输入字典编码"
              />
            </a-form-item>
          </a-col>
        </a-row>

        <a-form-item field="description" label="字典描述">
          <a-textarea
            v-model="dictionaryForm.description"
            placeholder="请输入字典描述"
            :rows="2"
          />
        </a-form-item>

        <a-form-item field="options" label="字典选项">
          <div class="options-config">
            <div class="options-header">
              <span>配置字典选项</span>
              <a-button size="small" type="dashed" @click="addOption">
                <icon-plus />
                添加选项
              </a-button>
            </div>

            <div class="options-list">
              <div
                v-for="(option, index) in dictionaryForm.options"
                :key="index"
                class="option-item"
              >
                <a-input
                  v-model="option.label"
                  placeholder="显示文本"
                  style="flex: 1"
                />
                <a-input
                  v-model="option.value"
                  placeholder="选项值"
                  style="flex: 1"
                />
                <a-input-number
                  v-model="option.sort"
                  placeholder="排序"
                  :min="0"
                  style="width: 80px"
                />
                <a-switch
                  v-model="option.enabled"
                  checked-text="启用"
                  unchecked-text="禁用"
                />
                <a-button
                  size="mini"
                  type="text"
                  status="danger"
                  @click="removeOption(index)"
                >
                  <icon-delete />
                </a-button>
              </div>
            </div>

            <!-- 批量导入 -->
            <div class="batch-import">
              <a-button
                size="small"
                @click="showBatchImport = !showBatchImport"
              >
                <icon-import />
                批量导入
              </a-button>

              <div v-if="showBatchImport" class="import-area">
                <a-textarea
                  v-model="batchImportText"
                  placeholder="每行一个选项，格式：显示文本,选项值 或 显示文本:选项值"
                  :rows="5"
                />
                <div class="import-actions">
                  <a-button size="small" @click="processBatchImport">
                    导入
                  </a-button>
                  <a-button size="small" @click="clearBatchImport">
                    清空
                  </a-button>
                </div>
              </div>
            </div>
          </div>
        </a-form-item>
      </a-form>
    </a-modal>

    <!-- 查看选项对话框 -->
    <a-modal
      v-model:visible="showOptionsDialog"
      :title="`${viewingDictionary?.name} - 选项列表`"
      width="600px"
      :footer="false"
    >
      <div class="options-view">
        <a-table
          :data="viewingDictionary?.options || []"
          :pagination="false"
          size="small"
        >
          <template #columns>
            <a-table-column title="显示文本" data-index="label" />
            <a-table-column title="选项值" data-index="value" />
            <a-table-column title="排序" data-index="sort" width="80" />
            <a-table-column title="状态" data-index="enabled" width="80">
              <template #cell="{ record }">
                <a-tag :color="record.enabled ? 'green' : 'red'">
                  {{ record.enabled ? '启用' : '禁用' }}
                </a-tag>
              </template>
            </a-table-column>
          </template>
        </a-table>
      </div>
    </a-modal>
  </a-modal>
</template>

<script setup lang="ts">
  import { ref, reactive, computed, onMounted } from 'vue';
  import { Message, Modal } from '@arco-design/web-vue';
  import { useDictionaryStore } from '@/store/modules/dictionary';

  // Props & Emits
  interface Props {
    visible: boolean;
  }

  const props = defineProps<Props>();

  const emit = defineEmits<{
    'update:visible': [visible: boolean];
    'dictionarySelected': [dictionary: any];
  }>();

  // Store
  const dictionaryStore = useDictionaryStore();

  // 响应式数据
  const searchKeyword = ref('');
  const loading = ref(false);
  const showCreateDialog = ref(false);
  const showOptionsDialog = ref(false);
  const showBatchImport = ref(false);
  const editingDictionary = ref<any>(null);
  const viewingDictionary = ref<any>(null);
  const batchImportText = ref('');

  const dictionaryForm = reactive({
    name: '',
    code: '',
    description: '',
    options: [] as Array<{
      label: string;
      value: string;
      sort: number;
      enabled: boolean;
    }>,
  });

  // 计算属性
  const visible = computed({
    get: () => props.visible,
    set: (value) => emit('update:visible', value),
  });

  const filteredDictionaries = computed(() => {
    const { dictionaries } = dictionaryStore;
    if (!searchKeyword.value) return dictionaries;

    return dictionaries.filter(
      (dict) =>
        dict.name.toLowerCase().includes(searchKeyword.value.toLowerCase()) ||
        dict.code.toLowerCase().includes(searchKeyword.value.toLowerCase()) ||
        dict.description
          ?.toLowerCase()
          .includes(searchKeyword.value.toLowerCase())
    );
  });

  // 方法
  const handleCancel = () => {
    visible.value = false;
  };

  const selectDictionary = (dictionary: any) => {
    emit('dictionarySelected', dictionary);
    visible.value = false;
  };

  const viewOptions = (dictionary: any) => {
    viewingDictionary.value = dictionary;
    showOptionsDialog.value = true;
  };

  const editDictionary = (dictionary: any) => {
    editingDictionary.value = dictionary;
    Object.assign(dictionaryForm, {
      ...dictionary,
      options: [...(dictionary.options || [])],
    });
    showCreateDialog.value = true;
  };

  const deleteDictionary = (dictionaryId: string) => {
    Modal.confirm({
      title: '确认删除',
      content:
        '确定要删除这个数据字典吗？删除后相关的表单控件将无法正常显示选项。',
      onOk: async () => {
        try {
          await dictionaryStore.deleteDictionary(dictionaryId);
          Message.success('数据字典删除成功');
        } catch (error) {
          Message.error('数据字典删除失败');
        }
      },
    });
  };

  const resetForm = () => {
    editingDictionary.value = null;
    Object.assign(dictionaryForm, {
      name: '',
      code: '',
      description: '',
      options: [],
    });
    showBatchImport.value = false;
    batchImportText.value = '';
  };

  const saveDictionary = async () => {
    if (!dictionaryForm.name || !dictionaryForm.code) {
      Message.error('请填写必填字段');
      return;
    }

    try {
      if (editingDictionary.value) {
        await dictionaryStore.updateDictionary(
          editingDictionary.value.id,
          dictionaryForm
        );
        Message.success('数据字典更新成功');
      } else {
        await dictionaryStore.createDictionary(dictionaryForm);
        Message.success('数据字典创建成功');
      }

      resetForm();
      showCreateDialog.value = false;
    } catch (error) {
      Message.error('保存失败');
    }
  };

  const addOption = () => {
    dictionaryForm.options.push({
      label: '',
      value: '',
      sort: dictionaryForm.options.length,
      enabled: true,
    });
  };

  const removeOption = (index: number) => {
    dictionaryForm.options.splice(index, 1);
  };

  const clearBatchImport = () => {
    batchImportText.value = '';
    showBatchImport.value = false;
  };

  const processBatchImport = () => {
    if (!batchImportText.value.trim()) {
      Message.warning('请输入要导入的选项');
      return;
    }

    const lines = batchImportText.value.trim().split('\n');
    const newOptions: any[] = [];

    lines.forEach((line, index) => {
      const trimmedLine = line.trim();
      if (!trimmedLine) return;

      let label = '';
      let value = '';

      // 支持多种分隔符
      if (trimmedLine.includes(',')) {
        [label, value] = trimmedLine.split(',').map((s) => s.trim());
      } else if (trimmedLine.includes(':')) {
        [label, value] = trimmedLine.split(':').map((s) => s.trim());
      } else if (trimmedLine.includes('|')) {
        [label, value] = trimmedLine.split('|').map((s) => s.trim());
      } else {
        // 如果没有分隔符，label和value相同
        label = trimmedLine;
        value = trimmedLine;
      }

      if (label && value) {
        newOptions.push({
          label,
          value,
          sort: dictionaryForm.options.length + index,
          enabled: true,
        });
      }
    });

    if (newOptions.length > 0) {
      dictionaryForm.options.push(...newOptions);
      Message.success(`成功导入 ${newOptions.length} 个选项`);
      clearBatchImport();
    } else {
      Message.warning('没有有效的选项数据');
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString();
  };

  // 生命周期
  onMounted(() => {
    dictionaryStore.loadDictionaries();
  });
</script>

<style lang="less" scoped>
  .dictionary-manager {
    .manager-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 20px;
    }
  }

  .options-config {
    .options-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 12px;
      font-weight: 500;
    }

    .options-list {
      .option-item {
        display: flex;
        gap: 8px;
        margin-bottom: 8px;
        align-items: center;
      }
    }

    .batch-import {
      margin-top: 16px;
      padding-top: 16px;
      border-top: 1px solid #e5e6eb;

      .import-area {
        margin-top: 12px;

        .import-actions {
          display: flex;
          gap: 8px;
          margin-top: 8px;
        }
      }
    }
  }

  .options-view {
    max-height: 400px;
    overflow-y: auto;
  }
</style>
