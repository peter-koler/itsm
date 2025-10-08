<template>
  <a-modal
    v-model:visible="modalVisible"
    :title="isEdit ? $t('dictionary.edit') : $t('dictionary.create')"
    @ok="handleSubmit"
    @cancel="handleCancel"
  >
    <a-form ref="formRef" :model="form" :rules="rules" layout="vertical">
      <a-form-item
        field="category_id"
        :label="$t('dictionary.fields.category')"
      >
        <a-select
          v-model="form.category_id"
          :placeholder="$t('dictionary.fields.category.placeholder')"
        >
          <a-option
            v-for="category in categories"
            :key="category.id"
            :value="category.id"
            :label="category.name"
          />
        </a-select>
      </a-form-item>

      <a-form-item field="name" :label="$t('dictionary.fields.name')">
        <a-input
          v-model="form.name"
          :placeholder="$t('dictionary.fields.name.placeholder')"
        />
      </a-form-item>

      <a-form-item field="code" :label="$t('dictionary.fields.code')">
        <a-input
          v-model="form.code"
          :placeholder="$t('dictionary.fields.code.placeholder')"
        />
      </a-form-item>

      <a-form-item
        field="description"
        :label="$t('dictionary.fields.description')"
      >
        <a-textarea
          v-model="form.description"
          :placeholder="$t('dictionary.fields.description.placeholder')"
          :auto-size="{ minRows: 2, maxRows: 4 }"
        />
      </a-form-item>

      <a-form-item
        field="sort_order"
        :label="$t('dictionary.fields.sort_order')"
      >
        <a-input-number
          v-model="form.sort_order"
          :min="0"
          :placeholder="$t('dictionary.fields.sort_order.placeholder')"
        />
      </a-form-item>

      <a-form-item field="is_active" :label="$t('dictionary.fields.is_active')">
        <a-switch v-model="form.is_active" />
      </a-form-item>

      <a-form-item field="is_system" :label="$t('dictionary.fields.is_system')">
        <a-switch v-model="form.is_system" :disabled="isEdit" />
        <div class="form-item-help">
          {{ $t('dictionary.fields.is_system.help') }}
        </div>
      </a-form-item>
    </a-form>
  </a-modal>
</template>

<script lang="ts" setup>
  import { ref, reactive, computed, watch } from 'vue';
  import { useI18n } from 'vue-i18n';
  import { Message } from '@arco-design/web-vue';
  import { dictionaryApi } from '@/api/dictionary';
  import type {
    Dictionary,
    DictionaryCreate,
    DictionaryUpdate,
    DictionaryCategory,
  } from '@/api/dictionary';

  const { t } = useI18n();

  // Props
  interface Props {
    visible: boolean;
    formData?: Partial<Dictionary>;
    categories: DictionaryCategory[];
  }

  const props = withDefaults(defineProps<Props>(), {
    visible: false,
    formData: () => ({}),
    categories: () => [],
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

  const form = reactive<DictionaryCreate & { id?: number }>({
    category_id: 0,
    name: '',
    code: '',
    description: '',
    sort_order: 0,
    is_active: true,
    is_system: false,
  });

  // 表单验证规则
  const rules = {
    category_id: [
      { required: true, message: t('dictionary.fields.category.required') },
    ],
    name: [
      { required: true, message: t('dictionary.fields.name.required') },
      { max: 100, message: t('dictionary.fields.name.maxLength') },
    ],
    code: [
      { required: true, message: t('dictionary.fields.code.required') },
      { max: 50, message: t('dictionary.fields.code.maxLength') },
      {
        match: /^[a-zA-Z][a-zA-Z0-9_]*$/,
        message: t('dictionary.fields.code.pattern'),
      },
    ],
    description: [
      { max: 500, message: t('dictionary.fields.description.maxLength') },
    ],
    sort_order: [
      {
        type: 'number',
        min: 0,
        message: t('dictionary.fields.sort_order.min'),
      },
    ],
  };

  // 监听表单数据变化
  watch(
    () => props.formData,
    (newData) => {
      if (newData) {
        Object.assign(form, {
          category_id: newData.category_id || 0,
          name: newData.name || '',
          code: newData.code || '',
          description: newData.description || '',
          sort_order: newData.sort_order || 0,
          is_active: newData.is_active !== undefined ? newData.is_active : true,
          is_system: newData.is_system || false,
          id: newData.id,
        });
      }
    },
    { immediate: true, deep: true }
  );

  const handleCancel = () => {
    formRef.value?.resetFields();
    modalVisible.value = false;
  };

  const handleSubmit = async () => {
    try {
      if (!formRef.value) return;

      const valid = await formRef.value.validate();
      if (!valid) return;

      if (form.id) {
        // 更新字典
        const updateData: DictionaryUpdate = {
          category_id: form.category_id,
          name: form.name,
          code: form.code,
          description: form.description,
          sort_order: form.sort_order,
          is_active: form.is_active,
          is_system: form.is_system,
        };
        // 修复非空断言警告，使用更安全的检查方式
        await dictionaryApi.updateDictionary(form.id, updateData);
        Message.success(t('dictionary.updateSuccess'));
      } else {
        // 创建字典
        const createData: DictionaryCreate = {
          category_id: form.category_id,
          name: form.name,
          code: form.code,
          description: form.description,
          sort_order: form.sort_order,
          is_active: form.is_active,
          is_system: form.is_system,
        };
        await dictionaryApi.createDictionary(createData);
        Message.success(t('dictionary.createSuccess'));
      }

      emit('success');
      handleCancel();
    } catch (error) {
      // console.error('保存字典失败:', error);
      Message.error(t('dictionary.saveError'));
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
