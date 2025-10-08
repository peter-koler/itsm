<template>
  <a-modal
    v-model:visible="visible"
    title="编辑模型基本信息"
    width="600px"
    @ok="handleSubmit"
    @cancel="handleCancel"
  >
    <a-form
      ref="formRef"
      :model="formData"
      layout="vertical"
      :rules="formRules"
    >
      <a-form-item field="name" label="模型名称" required>
        <a-input v-model="formData.name" placeholder="请输入模型名称" />
      </a-form-item>

      <a-form-item field="code" label="模型标识" required>
        <a-input v-model="formData.code" placeholder="请输入模型标识" />
      </a-form-item>

      <a-form-item field="description" label="模型描述">
        <a-textarea
          v-model="formData.description"
          placeholder="请输入模型描述"
          :rows="3"
        />
      </a-form-item>

      <a-form-item field="category" label="模型分类">
        <a-select v-model="formData.category" placeholder="选择模型分类">
          <a-option value="infrastructure">基础设施</a-option>
          <a-option value="application">应用系统</a-option>
          <a-option value="business">业务资源</a-option>
        </a-select>
      </a-form-item>

      <a-form-item field="icon" label="模型图标">
        <a-input v-model="formData.icon" placeholder="请输入图标名称" />
      </a-form-item>
    </a-form>
  </a-modal>
</template>

<script setup lang="ts">
  import { ref, reactive, watch, computed } from 'vue';

  interface Props {
    visible: boolean;
    modelInfo: any;
  }

  const props = defineProps<Props>();

  const emit = defineEmits<{
    'update:visible': [visible: boolean];
    'submit': [data: any];
  }>();

  const formRef = ref();
  const formData = reactive({
    name: '',
    code: '',
    description: '',
    category: '',
    icon: '',
  });

  const formRules = {
    name: [{ required: true, message: '请输入模型名称' }],
    code: [{ required: true, message: '请输入模型标识' }],
  };

  const visible = computed({
    get: () => props.visible,
    set: (value) => emit('update:visible', value),
  });

  const handleSubmit = async () => {
    try {
      const valid = await formRef.value?.validate();
      if (!valid) return;

      emit('submit', { ...formData });
      visible.value = false;
    } catch (error) {
      console.error('提交失败:', error);
    }
  };

  const handleCancel = () => {
    visible.value = false;
  };

  watch(
    () => props.modelInfo,
    (newInfo) => {
      if (newInfo) {
        Object.assign(formData, newInfo);
      }
    },
    { immediate: true, deep: true }
  );
</script>
