<template>
  <a-modal
    v-model:visible="modalVisible"
    :title="
      isEdit ? $t('cmdb.relation_types.edit') : $t('cmdb.relation_types.add')
    "
    :width="600"
    :mask-closable="false"
    :esc-to-close="false"
    @cancel="handleCancel"
    @before-ok="handleSubmit"
  >
    <a-form
      ref="formRef"
      :model="form"
      :rules="rules"
      layout="vertical"
      auto-label-width
    >
      <a-form-item
        field="name"
        :label="$t('cmdb.relation_types.name')"
        required
      >
        <a-input
          v-model="form.name"
          :placeholder="$t('cmdb.relation_types.name.placeholder')"
          :max-length="100"
          show-word-limit
        />
      </a-form-item>

      <a-form-item
        field="code"
        :label="$t('cmdb.relation_types.code')"
        required
      >
        <a-input
          v-model="form.code"
          :placeholder="$t('cmdb.relation_types.code.placeholder')"
          :max-length="50"
          show-word-limit
          :disabled="isEdit"
        />
        <div class="form-item-help">
          {{ $t('cmdb.relation_types.code.help') }}
        </div>
      </a-form-item>

      <a-form-item
        field="description"
        :label="$t('cmdb.relation_types.description')"
      >
        <a-textarea
          v-model="form.description"
          :placeholder="$t('cmdb.relation_types.description.placeholder')"
          :auto-size="{ minRows: 3, maxRows: 6 }"
          :max-length="500"
          show-word-limit
        />
      </a-form-item>

      <a-form-item
        field="is_bidirectional"
        :label="$t('cmdb.relation_types.is_bidirectional')"
      >
        <a-switch v-model="form.is_bidirectional">
          <template #checked>{{ $t('common.yes') }}</template>
          <template #unchecked>{{ $t('common.no') }}</template>
        </a-switch>
        <div class="form-item-help">
          {{ $t('cmdb.relation_types.is_bidirectional.help') }}
        </div>
      </a-form-item>

      <a-form-item field="is_active" :label="$t('cmdb.relation_types.status')">
        <a-switch v-model="form.is_active">
          <template #checked>{{
            $t('cmdb.relation_types.status.active')
          }}</template>
          <template #unchecked>{{
            $t('cmdb.relation_types.status.inactive')
          }}</template>
        </a-switch>
      </a-form-item>

      <!-- 预设关系类型选择 -->
      <a-divider>{{ $t('cmdb.relation_types.preset_types') }}</a-divider>

      <a-form-item>
        <div class="preset-types">
          <a-space wrap>
            <a-button
              v-for="preset in presetTypes"
              :key="preset.code"
              size="small"
              @click="applyPreset(preset)"
            >
              {{ preset.name }}
            </a-button>
          </a-space>
        </div>
        <div class="form-item-help">
          {{ $t('cmdb.relation_types.preset_types.help') }}
        </div>
      </a-form-item>
    </a-form>
  </a-modal>
</template>

<script lang="ts" setup>
  import { ref, reactive, computed, watch } from 'vue';
  import { useI18n } from 'vue-i18n';
  import { Message } from '@arco-design/web-vue';
  import type { FormInstance } from '@arco-design/web-vue/es/form';
  import {
    createRelationType,
    updateRelationType,
    type RelationType,
  } from '@/api/cmdb/relation-type';

  interface Props {
    visible: boolean;
    formData: Partial<RelationType>;
    isEdit: boolean;
  }

  interface Emits {
    (e: 'update:visible', visible: boolean): void;
    (e: 'success'): void;
  }

  const props = withDefaults(defineProps<Props>(), {
    visible: false,
    formData: () => ({}),
    isEdit: false,
  });

  const emit = defineEmits<Emits>();
  const { t } = useI18n();

  const formRef = ref<FormInstance>();

  const modalVisible = computed({
    get() {
      return props.visible;
    },
    set(value) {
      emit('update:visible', value);
    },
  });

  // 表单数据
  const form = reactive({
    name: '',
    code: '',
    description: '',
    is_bidirectional: false,
    is_active: true,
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

  // 表单验证规则
  const rules = {
    name: [
      { required: true, message: t('cmdb.relation_types.name.required') },
      { minLength: 2, message: t('cmdb.relation_types.name.minLength') },
    ],
    code: [
      { required: true, message: t('cmdb.relation_types.code.required') },
      {
        pattern: /^[a-zA-Z][a-zA-Z0-9_]*$/,
        message: t('cmdb.relation_types.code.pattern'),
      },
    ],
  };

  // 应用预设类型
  const applyPreset = (preset: any) => {
    form.name = preset.name;
    form.code = preset.code;
    form.description = preset.description;
    form.is_bidirectional = preset.is_bidirectional;
  };

  // 监听表单数据变化
  watch(
    () => props.formData,
    (newData) => {
      if (newData && Object.keys(newData).length > 0) {
        Object.assign(form, {
          name: newData.name || '',
          code: newData.code || '',
          description: newData.description || '',
          is_bidirectional: newData.is_bidirectional || false,
          is_active: newData.is_active !== undefined ? newData.is_active : true,
        });
      } else {
        // 重置表单
        Object.assign(form, {
          name: '',
          code: '',
          description: '',
          is_bidirectional: false,
          is_active: true,
        });
      }
    },
    { immediate: true, deep: true }
  );

  // 取消
  const handleCancel = () => {
    formRef.value?.resetFields();
    modalVisible.value = false;
  };

  // 提交
  const handleSubmit = async () => {
    const res = await formRef.value?.validate();
    if (res) return false;

    try {
      if (props.isEdit) {
        // 修复非空断言警告，使用更安全的检查方式
        if (!props.formData.id) {
          Message.error(t('cmdb.relation_types.update.error'));
          return false;
        }

        await updateRelationType(props.formData.id, {
          name: form.name,
          description: form.description,
          is_bidirectional: form.is_bidirectional,
          is_active: form.is_active,
        });
        Message.success(t('cmdb.relation_types.update.success'));
      } else {
        await createRelationType(form);
        Message.success(t('cmdb.relation_types.create.success'));
      }

      emit('success');
      modalVisible.value = false;
      return true;
    } catch (err) {
      console.error(err);
      return false;
    }
  };
</script>

<style scoped lang="less">
  .form-item-help {
    margin-top: 4px;
    font-size: 12px;
    color: var(--color-text-3);
    line-height: 1.4;
  }

  .preset-types {
    padding: 12px;
    background-color: var(--color-fill-2);
    border-radius: 4px;
  }
</style>
