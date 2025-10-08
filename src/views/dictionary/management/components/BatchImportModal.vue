<template>
  <a-modal
    v-model:visible="modalVisible"
    :title="$t('dictionary.items.batchImport')"
    width="60%"
    @ok="handleSubmit"
    @cancel="handleCancel"
  >
    <a-tabs v-model:active-key="activeTab">
      <a-tab-pane key="manual" :title="$t('dictionary.items.import.manual')">
        <a-form layout="vertical">
          <a-form-item :label="$t('dictionary.items.import.format')">
            <a-alert type="info" :show-icon="false">
              <template #title>
                {{ $t('dictionary.items.import.formatTip') }}
              </template>
              <div class="format-example">
                <pre>{{ formatExample }}</pre>
              </div>
            </a-alert>
          </a-form-item>

          <a-form-item :label="$t('dictionary.items.import.data')">
            <a-textarea
              v-model="manualData"
              :placeholder="$t('dictionary.items.import.dataPlaceholder')"
              :auto-size="{ minRows: 8, maxRows: 15 }"
            />
          </a-form-item>
        </a-form>
      </a-tab-pane>

      <a-tab-pane key="file" :title="$t('dictionary.items.import.file')">
        <a-form layout="vertical">
          <a-form-item :label="$t('dictionary.items.import.uploadFile')">
            <a-upload
              :custom-request="handleFileUpload"
              :show-file-list="false"
              accept=".json,.csv,.xlsx"
            >
              <template #upload-button>
                <a-button>
                  <template #icon>
                    <icon-upload />
                  </template>
                  {{ $t('dictionary.items.import.selectFile') }}
                </a-button>
              </template>
            </a-upload>
            <div v-if="uploadedFileName" class="uploaded-file">
              <icon-file />
              {{ uploadedFileName }}
              <a-button type="text" size="mini" @click="clearFile">
                <icon-close />
              </a-button>
            </div>
          </a-form-item>

          <a-form-item
            v-if="fileData"
            :label="$t('dictionary.items.import.preview')"
          >
            <a-table
              :data="previewData"
              :pagination="{ pageSize: 5 }"
              size="small"
            >
              <template #columns>
                <a-table-column
                  :title="$t('dictionary.items.fields.label')"
                  data-index="label"
                />
                <a-table-column
                  :title="$t('dictionary.items.fields.value')"
                  data-index="value"
                />
                <a-table-column
                  :title="$t('dictionary.items.fields.description')"
                  data-index="description"
                />
              </template>
            </a-table>
          </a-form-item>
        </a-form>
      </a-tab-pane>
    </a-tabs>

    <template #footer>
      <a-button @click="handleCancel">{{ $t('common.cancel') }}</a-button>
      <a-button type="primary" :loading="importing" @click="handleSubmit">
        {{ $t('dictionary.items.import.confirm') }}
      </a-button>
    </template>
  </a-modal>
</template>

<script lang="ts" setup>
  import { ref, computed } from 'vue';
  import { useI18n } from 'vue-i18n';
  import { Message } from '@arco-design/web-vue';
  import { dictionaryItemApi } from '@/api/dictionary';
  import type { DictionaryItemCreate } from '@/api/dictionary';

  const { t } = useI18n();

  // Props
  interface Props {
    visible: boolean;
    dictionaryId?: number;
  }

  const props = withDefaults(defineProps<Props>(), {
    visible: false,
    dictionaryId: undefined,
  });

  // Emits
  const emit = defineEmits<{
    'update:visible': [value: boolean];
    'success': [];
  }>();

  // 响应式数据
  const activeTab = ref('manual');
  const importing = ref(false);
  const manualData = ref('');
  const fileData = ref('');
  const uploadedFileName = ref('');
  const previewData = ref<any[]>([]);

  const modalVisible = computed({
    get: () => props.visible,
    set: (value) => emit('update:visible', value),
  });

  // 格式示例
  const formatExample = `[
  {
    "label": "选项1",
    "value": "option1",
    "description": "选项1的描述",
    "sort_order": 1,
    "is_active": true,
    "is_default": false
  },
  {
    "label": "选项2",
    "value": "option2",
    "description": "选项2的描述",
    "sort_order": 2,
    "is_active": true,
    "is_default": true
  }
]`;

  // 方法
  const clearFile = () => {
    fileData.value = '';
    uploadedFileName.value = '';
    previewData.value = [];
  };

  const handleCancel = () => {
    activeTab.value = 'manual';
    manualData.value = '';
    clearFile();
    modalVisible.value = false;
  };

  const parseData = (data: string): DictionaryItemCreate[] => {
    try {
      const parsed = JSON.parse(data);
      if (!Array.isArray(parsed)) {
        throw new Error('数据必须是数组格式');
      }

      return parsed.map((item, index) => ({
        dictionary_id: props.dictionaryId || 0,
        label: item.label || `选项${index + 1}`,
        value: item.value || `option${index + 1}`,
        description: item.description || '',
        sort_order: item.sort_order || index,
        is_active: item.is_active !== undefined ? item.is_active : true,
        is_default: item.is_default || false,
        parent_id: item.parent_id,
        extra_data: item.extra_data,
      }));
    } catch (error) {
      throw new Error(`数据格式错误: ${error}`);
    }
  };

  const handleFileUpload = (option: any) => {
    const { file } = option;
    uploadedFileName.value = file.name;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const content = e.target?.result as string;

        if (file.name.endsWith('.json')) {
          fileData.value = content;
          const items = parseData(content);
          previewData.value = items.slice(0, 10); // 预览前10条
        } else if (file.name.endsWith('.csv')) {
          // 简单的CSV解析
          const lines = content.split('\n').filter((line) => line.trim());
          lines[0].split(',');
          const items = lines.slice(1).map((line, index) => {
            const values = line.split(',');
            return {
              label: values[0] || `选项${index + 1}`,
              value: values[1] || `option${index + 1}`,
              description: values[2] || '',
              sort_order: parseInt(values[3], 10) || index,
              is_active: values[4] !== 'false',
              is_default: values[5] === 'true',
            };
          });

          fileData.value = JSON.stringify(
            items.map((item) => ({
              ...item,
              dictionary_id: props.dictionaryId,
            }))
          );
          previewData.value = items.slice(0, 10);
        }
      } catch (error) {
        Message.error(`文件解析失败: ${error}`);
        clearFile();
      }
    };

    reader.readAsText(file);
  };

  const handleSubmit = async () => {
    try {
      importing.value = true;

      let dataToImport = '';
      if (activeTab.value === 'manual') {
        dataToImport = manualData.value;
      } else {
        dataToImport = fileData.value;
      }

      if (!dataToImport.trim()) {
        Message.warning(t('dictionary.items.import.noData'));
        return;
      }

      const items = parseData(dataToImport);

      if (items.length === 0) {
        Message.warning(t('dictionary.items.import.noValidData'));
        return;
      }

      await dictionaryItemApi.batchCreateDictionaryItems(
        props.dictionaryId || 0,
        {
          items,
        }
      );

      Message.success(
        t('dictionary.items.import.success', { count: items.length })
      );
      emit('success');
      handleCancel();
    } catch (error) {
      console.error('批量导入失败:', error);
      Message.error(t('dictionary.items.import.error'));
    } finally {
      importing.value = false;
    }
  };
</script>

<style lang="less" scoped>
  .format-example {
    margin-top: 8px;

    pre {
      background: var(--color-fill-2);
      padding: 12px;
      border-radius: 4px;
      font-size: 12px;
      line-height: 1.4;
      overflow-x: auto;
    }
  }

  .uploaded-file {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-top: 8px;
    padding: 8px;
    background: var(--color-fill-1);
    border-radius: 4px;
    font-size: 14px;
  }
</style>
