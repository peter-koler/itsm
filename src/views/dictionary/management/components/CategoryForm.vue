<template>
  <a-modal
    v-model:visible="modalVisible"
    :title="
      isEdit ? $t('dictionary.category.edit') : $t('dictionary.category.create')
    "
    @ok="handleSubmit"
    @cancel="handleCancel"
  >
    <a-form ref="formRef" :model="form" :rules="rules" layout="vertical">
      <a-form-item field="name" :label="$t('dictionary.category.fields.name')">
        <a-input
          v-model="form.name"
          :placeholder="$t('dictionary.category.fields.name.placeholder')"
        />
      </a-form-item>

      <a-form-item field="code" :label="$t('dictionary.category.fields.code')">
        <a-input
          v-model="form.code"
          :placeholder="$t('dictionary.category.fields.code.placeholder')"
        />
      </a-form-item>

      <a-form-item
        field="description"
        :label="$t('dictionary.category.fields.description')"
      >
        <a-textarea
          v-model="form.description"
          :placeholder="
            $t('dictionary.category.fields.description.placeholder')
          "
          :auto-size="{ minRows: 2, maxRows: 4 }"
        />
      </a-form-item>

      <a-form-item
        field="sort_order"
        :label="$t('dictionary.category.fields.sort_order')"
      >
        <a-input-number
          v-model="form.sort_order"
          :min="0"
          :placeholder="$t('dictionary.category.fields.sort_order.placeholder')"
        />
      </a-form-item>

      <a-form-item
        field="is_active"
        :label="$t('dictionary.category.fields.is_active')"
      >
        <a-switch v-model="form.is_active" />
      </a-form-item>
    </a-form>
  </a-modal>
</template>

<script lang="ts" setup>
  import { ref, reactive, computed, watch } from 'vue';
  import { useI18n } from 'vue-i18n';
  import { Message } from '@arco-design/web-vue';
  import { dictionaryCategoryApi } from '@/api/dictionary';
  import type {
    DictionaryCategory,
    DictionaryCategoryCreate,
    DictionaryCategoryUpdate,
  } from '@/api/dictionary';

  const { t } = useI18n();

  // Props
  interface Props {
    visible: boolean;
    formData?: Partial<DictionaryCategory>;
  }

  const props = withDefaults(defineProps<Props>(), {
    visible: false,
    formData: () => ({}),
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

  const form = reactive<DictionaryCategoryCreate & { id?: number }>({
    name: '',
    code: '',
    description: '',
    sort_order: 0,
    is_active: true,
  });

  // 表单验证规则
  const rules = {
    name: [
      {
        required: true,
        message: t('dictionary.category.fields.name.required'),
      },
      { max: 100, message: t('dictionary.category.fields.name.maxLength') },
    ],
    code: [
      {
        required: true,
        message: t('dictionary.category.fields.code.required'),
      },
      { max: 50, message: t('dictionary.category.fields.code.maxLength') },
      {
        match: /^[a-zA-Z][a-zA-Z0-9_]*$/,
        message: t('dictionary.category.fields.code.pattern'),
      },
    ],
    description: [
      {
        max: 500,
        message: t('dictionary.category.fields.description.maxLength'),
      },
    ],
    sort_order: [
      {
        type: 'number',
        min: 0,
        message: t('dictionary.category.fields.sort_order.min'),
      },
    ],
  };

  // 监听表单数据变化
  watch(
    () => props.formData,
    (newData) => {
      if (newData) {
        Object.assign(form, {
          name: newData.name || '',
          code: newData.code || '',
          description: newData.description || '',
          sort_order: newData.sort_order || 0,
          is_active: newData.is_active !== undefined ? newData.is_active : true,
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
        // 更新分类
        const updateData: DictionaryCategoryUpdate = {
          name: form.name,
          code: form.code,
          description: form.description,
          sort_order: form.sort_order,
          is_active: form.is_active,
        };
        await dictionaryCategoryApi.updateCategory(form.id, updateData);
        Message.success(t('dictionary.category.updateSuccess'));
      } else {
        // 创建分类
        const createData: DictionaryCategoryCreate = {
          name: form.name,
          code: form.code,
          description: form.description,
          sort_order: form.sort_order,
          is_active: form.is_active,
        };
        await dictionaryCategoryApi.createCategory(createData);
        Message.success(t('dictionary.category.createSuccess'));
      }

      emit('success');
      handleCancel();
    } catch (error) {
      console.error('保存分类失败:', error);
      Message.error(t('dictionary.category.saveError'));
    }
  };
</script>
