<template>
  <a-modal
    v-model:visible="modalVisible"
    :title="
      isEdit ? $t('dictionary.items.edit') : $t('dictionary.items.create')
    "
    @ok="handleSubmit"
    @cancel="handleCancel"
  >
    <a-form ref="formRef" :model="form" :rules="rules" layout="vertical">
      <a-form-item field="label" :label="$t('dictionary.items.fields.label')">
        <a-input
          v-model="form.label"
          :placeholder="$t('dictionary.items.fields.label.placeholder')"
        />
      </a-form-item>

      <a-form-item field="value" :label="$t('dictionary.items.fields.value')">
        <a-input
          v-model="form.value"
          :placeholder="$t('dictionary.items.fields.value.placeholder')"
        />
      </a-form-item>

      <a-form-item
        field="description"
        :label="$t('dictionary.items.fields.description')"
      >
        <a-textarea
          v-model="form.description"
          :placeholder="$t('dictionary.items.fields.description.placeholder')"
          :auto-size="{ minRows: 2, maxRows: 4 }"
        />
      </a-form-item>

      <a-form-item
        field="sort_order"
        :label="$t('dictionary.items.fields.sort_order')"
      >
        <a-input-number
          v-model="form.sort_order"
          :min="0"
          :placeholder="$t('dictionary.items.fields.sort_order.placeholder')"
        />
      </a-form-item>

      <a-form-item
        field="is_active"
        :label="$t('dictionary.items.fields.is_active')"
      >
        <a-switch v-model="form.is_active" />
      </a-form-item>

      <a-form-item
        field="is_default"
        :label="$t('dictionary.items.fields.is_default')"
      >
        <a-switch v-model="form.is_default" />
        <div class="form-item-help">
          {{ $t('dictionary.items.fields.is_default.help') }}
        </div>
      </a-form-item>

      <a-form-item
        field="extra_data"
        :label="$t('dictionary.items.fields.extra_data')"
      >
        <a-textarea
          v-model="form.extra_data"
          :placeholder="$t('dictionary.items.fields.extra_data.placeholder')"
          :auto-size="{ minRows: 3, maxRows: 6 }"
        />
        <div class="form-item-help">
          {{ $t('dictionary.items.fields.extra_data.help') }}
        </div>
      </a-form-item>
    </a-form>
  </a-modal>
</template>

<script lang="ts" setup>
  import { ref, reactive, computed, watch } from 'vue';
  import { useI18n } from 'vue-i18n';
  import { Message } from '@arco-design/web-vue';
  import { dictionaryItemApi } from '@/api/dictionary';
  import type {
    DictionaryItem,
    DictionaryItemCreate,
    DictionaryItemUpdate,
  } from '@/api/dictionary';

  const { t } = useI18n();

  // Props
  interface Props {
    visible: boolean;
    formData?: Partial<DictionaryItem>;
    dictionaryId?: number;
  }

  const props = withDefaults(defineProps<Props>(), {
    visible: false,
    formData: () => ({}),
    dictionaryId: undefined,
  });

  // Emits
  const emit = defineEmits<{
    'update:visible': [value: boolean];
    'success': [];
  }>();

  // 响应式数据
  const formRef = ref();
  const modalVisible = computed({
    get: () => props.visible,
    set: (value) => emit('update:visible', value),
  });

  const isEdit = computed(() => !!props.formData?.id);

  const form = reactive<DictionaryItemCreate & { id?: number }>({
    dictionary_id: 0,
    label: '',
    value: '',
    description: '',
    sort_order: 0,
    is_active: true,
    is_default: false,
    parent_id: undefined,
    extra_data: '',
  });

  // 表单验证规则
  const rules = {
    label: [
      { required: true, message: t('dictionary.items.fields.label.required') },
      { max: 100, message: t('dictionary.items.fields.label.maxLength') },
    ],
    value: [
      { required: true, message: t('dictionary.items.fields.value.required') },
      { max: 100, message: t('dictionary.items.fields.value.maxLength') },
    ],
    description: [
      { max: 500, message: t('dictionary.items.fields.description.maxLength') },
    ],
    sort_order: [
      {
        type: 'number',
        min: 0,
        message: t('dictionary.items.fields.sort_order.min'),
      },
    ],
    extra_data: [
      {
        validator: (value: string, callback: (error?: string) => void) => {
          if (value && value.trim()) {
            try {
              JSON.parse(value);
              callback();
            } catch (error) {
              callback(t('dictionary.items.fields.extra_data.invalidJson'));
            }
          } else {
            callback();
          }
        },
      },
    ],
  };

  // 监听表单数据变化
  watch(
    () => [props.formData, props.dictionaryId],
    ([newData, dictionaryId]) => {
      if (newData) {
        Object.assign(form, {
          dictionary_id: dictionaryId || newData.dictionary_id || 0,
          label: newData.label || '',
          value: newData.value || '',
          description: newData.description || '',
          sort_order: newData.sort_order || 0,
          is_active: newData.is_active !== undefined ? newData.is_active : true,
          is_default: newData.is_default || false,
          parent_id: newData.parent_id,
          extra_data: newData.extra_data || '',
          id: newData.id,
        });
      }
    },
    { immediate: true, deep: true }
  );

  // 方法
  const handleCancel = () => {
    formRef.value?.resetFields();
    modalVisible.value = false;
  };

  const handleSubmit = async () => {
    try {
      const valid = await formRef.value?.validate();
      if (!valid) {
        return;
      }

      if (isEdit.value) {
        // 更新字典项
        const updateData: DictionaryItemUpdate = {
          dictionary_id: form.dictionary_id,
          label: form.label,
          value: form.value,
          description: form.description,
          sort_order: form.sort_order,
          is_active: form.is_active,
          is_default: form.is_default,
          parent_id: form.parent_id,
          extra_data: form.extra_data || undefined,
        };
        await dictionaryItemApi.updateDictionaryItem(form.id, updateData);
        Message.success(t('dictionary.items.updateSuccess'));
      } else {
        // 创建字典项
        const createData: DictionaryItemCreate = {
          dictionary_id: form.dictionary_id,
          label: form.label,
          value: form.value,
          description: form.description,
          sort_order: form.sort_order,
          is_active: form.is_active,
          is_default: form.is_default,
          parent_id: form.parent_id,
          extra_data: form.extra_data || undefined,
        };
        await dictionaryItemApi.createDictionaryItem(
          form.dictionary_id,
          createData
        );
        Message.success(t('dictionary.items.createSuccess'));
      }

      emit('success');
      handleCancel();
    } catch (error) {
      console.error('保存字典项失败:', error);
      Message.error(t('dictionary.items.saveError'));
    }
  };
</script>

<style lang="less" scoped>
  .form-item-help {
    margin-top: 4px;
    font-size: 12px;
    color: var(--color-text-3);
  }
</style>
