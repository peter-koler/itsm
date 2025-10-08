<template>
  <a-modal
    v-model:visible="modalVisible"
    :title="$t('dictionary.items.manage')"
    width="80%"
    :footer="false"
  >
    <div v-if="dictionary">
      <a-card
        :title="`${dictionary.name} (${dictionary.code})`"
        class="dictionary-info"
      >
        <template #extra>
          <a-space>
            <a-button type="primary" @click="handleCreateItem">
              <template #icon>
                <icon-plus />
              </template>
              {{ $t('dictionary.items.create') }}
            </a-button>
            <a-button @click="handleBatchImport">
              <template #icon>
                <icon-import />
              </template>
              {{ $t('dictionary.items.batchImport') }}
            </a-button>
          </a-space>
        </template>

        <a-table
          row-key="id"
          :loading="loading"
          :data="itemsList"
          :pagination="false"
          :bordered="false"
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
            <a-table-column
              :title="$t('dictionary.items.fields.sort_order')"
              data-index="sort_order"
            />
            <a-table-column :title="$t('common.status')" data-index="is_active">
              <template #cell="{ record }">
                <a-tag :color="record.is_active ? 'green' : 'red'">
                  {{
                    record.is_active
                      ? $t('common.active')
                      : $t('common.inactive')
                  }}
                </a-tag>
              </template>
            </a-table-column>
            <a-table-column
              :title="$t('dictionary.items.fields.is_default')"
              data-index="is_default"
            >
              <template #cell="{ record }">
                <a-tag v-if="record.is_default" color="blue">
                  {{ $t('dictionary.items.default') }}
                </a-tag>
              </template>
            </a-table-column>
            <a-table-column
              :title="$t('common.operations')"
              data-index="operations"
            >
              <template #cell="{ record }">
                <a-button
                  type="text"
                  size="small"
                  @click="handleEditItem(record)"
                >
                  {{ $t('common.edit') }}
                </a-button>
                <a-button
                  type="text"
                  size="small"
                  status="danger"
                  @click="handleDeleteItem(record)"
                >
                  {{ $t('common.delete') }}
                </a-button>
              </template>
            </a-table-column>
          </template>
        </a-table>
      </a-card>
    </div>

    <!-- 字典项表单弹窗 -->
    <DictionaryItemForm
      v-model:visible="itemFormVisible"
      :form-data="itemFormData"
      :dictionary-id="dictionary?.id"
      @success="handleItemFormSuccess"
    />

    <!-- 批量导入弹窗 -->
    <BatchImportModal
      v-model:visible="batchImportVisible"
      :dictionary-id="dictionary?.id"
      @success="handleBatchImportSuccess"
    />
  </a-modal>
</template>

<script lang="ts" setup>
  import { ref, computed, watch } from 'vue';
  import { useI18n } from 'vue-i18n';
  import { Message, Modal } from '@arco-design/web-vue';
  import { dictionaryItemApi } from '@/api/dictionary';
  import type { Dictionary, DictionaryItem } from '@/api/dictionary';
  import DictionaryItemForm from './DictionaryItemForm.vue';
  import BatchImportModal from './BatchImportModal.vue';

  const { t } = useI18n();

  // Props
  interface Props {
    visible: boolean;
    dictionary?: Dictionary | null;
  }

  const props = withDefaults(defineProps<Props>(), {
    visible: false,
    dictionary: null,
  });

  // Emits
  const emit = defineEmits<{
    'update:visible': [value: boolean];
    'success': [];
  }>();

  // 响应式数据
  const loading = ref(false);
  const itemsList = ref<DictionaryItem[]>([]);
  const itemFormVisible = ref(false);
  const itemFormData = ref<Partial<DictionaryItem>>({});
  const batchImportVisible = ref(false);

  const modalVisible = computed({
    get: () => props.visible,
    set: (value) => emit('update:visible', value),
  });

  // 方法
  const fetchItems = async () => {
    if (!props.dictionary) return;

    try {
      loading.value = true;
      const response = await dictionaryItemApi.getDictionaryItems(
        props.dictionary.id
      );
      itemsList.value = response.data;
    } catch (error) {
      // console.error('获取字典项失败:', error);
    } finally {
      loading.value = false;
    }
  };

  // 监听字典变化
  watch(
    () => props.dictionary,
    (newDictionary) => {
      if (newDictionary && props.visible) {
        fetchItems();
      }
    },
    { immediate: true }
  );

  watch(
    () => props.visible,
    (visible) => {
      if (visible && props.dictionary) {
        fetchItems();
      }
    }
  );

  const handleCreateItem = () => {
    itemFormData.value = {};
    itemFormVisible.value = true;
  };

  const handleEditItem = (item: DictionaryItem) => {
    itemFormData.value = { ...item };
    itemFormVisible.value = true;
  };

  const handleDeleteItem = (item: DictionaryItem) => {
    Modal.confirm({
      title: t('common.deleteConfirm'),
      content: t('dictionary.items.deleteConfirm', { label: item.label }),
      onOk: async () => {
        try {
          await dictionaryItemApi.deleteDictionaryItem(item.id);
          Message.success(t('common.deleteSuccess'));
          fetchItems();
        } catch (error) {
          // console.error('删除字典项失败:', error);
        }
      },
    });
  };

  const handleItemFormSuccess = () => {
    fetchItems();
  };

  const handleBatchImport = () => {
    batchImportVisible.value = true;
  };

  const handleBatchImportSuccess = () => {
    fetchItems();
  };
</script>

<style lang="less" scoped>
  .dictionary-info {
    margin-bottom: 16px;
  }
</style>
