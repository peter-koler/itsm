<template>
  <a-modal
    v-model:visible="modalVisible"
    title="编辑基本信息"
    width="600px"
    @ok="handleSubmit"
    @cancel="handleCancel"
  >
    <a-form ref="formRef" :model="formData" :rules="rules" layout="vertical">
      <a-row :gutter="16">
        <a-col :span="12">
          <a-form-item label="模型名称" field="name">
            <a-input v-model="formData.name" placeholder="请输入模型名称" />
          </a-form-item>
        </a-col>
        <a-col :span="12">
          <a-form-item label="模型ID" field="model_id">
            <a-input
              v-model="formData.model_id"
              placeholder="请输入模型ID"
              :disabled="!isNew"
            />
          </a-form-item>
        </a-col>
      </a-row>

      <a-row :gutter="16">
        <a-col :span="12">
          <a-form-item label="分类" field="category_id">
            <a-select
              v-model="formData.category_id"
              placeholder="请选择分类"
              :loading="categoriesLoading"
            >
              <a-option
                v-for="category in categories"
                :key="category.id"
                :value="category.id"
                :label="category.name"
              />
            </a-select>
          </a-form-item>
        </a-col>
        <a-col :span="12">
          <a-form-item label="图标" field="icon">
            <a-select
              v-model="formData.icon"
              placeholder="请选择图标"
              allow-search
            >
              <a-option
                v-for="icon in iconOptions"
                :key="icon.value"
                :value="icon.value"
                :label="icon.label"
              >
                <template #default>
                  <div class="icon-option">
                    <component :is="icon.value" :size="16" />
                    <span>{{ icon.label }}</span>
                  </div>
                </template>
              </a-option>
            </a-select>
          </a-form-item>
        </a-col>
      </a-row>

      <a-form-item label="描述" field="description">
        <a-textarea
          v-model="formData.description"
          placeholder="请输入模型描述"
          :rows="3"
        />
      </a-form-item>

      <a-form-item label="状态" field="is_active">
        <a-switch
          v-model="formData.is_active"
          checked-text="启用"
          unchecked-text="禁用"
        />
      </a-form-item>
    </a-form>
  </a-modal>
</template>

<script setup lang="ts">
  import { ref, reactive, computed, watch, onMounted } from 'vue';
  import { Message } from '@arco-design/web-vue';
  import { updateModel, queryModelCategories } from '@/api/cmdb';

  interface Props {
    visible: boolean;
    modelData: any;
  }

  interface Emits {
    (e: 'update:visible', visible: boolean): void;
    (e: 'success', data: any): void;
  }

  const props = defineProps<Props>();
  const emit = defineEmits<Emits>();

  const formRef = ref();
  const categories = ref<any[]>([]);
  const categoriesLoading = ref(false);

  const modalVisible = computed({
    get: () => props.visible,
    set: (value) => emit('update:visible', value),
  });

  const isNew = computed(() => !props.modelData?.id);

  const formData = reactive({
    name: '',
    model_id: '',
    category_id: null,
    icon: 'icon-storage',
    description: '',
    is_active: true,
  });

  const rules = {
    name: [
      { required: true, message: '请输入模型名称' },
      { minLength: 2, message: '模型名称至少2个字符' },
    ],
    model_id: [
      { required: true, message: '请输入模型ID' },
      {
        match: /^[a-zA-Z][a-zA-Z0-9_]*$/,
        message: '模型ID必须以字母开头，只能包含字母、数字和下划线',
      },
    ],
    category_id: [{ required: true, message: '请选择分类' }],
  };

  const iconOptions = [
    { value: 'icon-storage', label: '存储' },
    { value: 'icon-desktop', label: '桌面' },
    { value: 'icon-mobile', label: '移动设备' },
    { value: 'icon-wifi', label: '网络' },
    { value: 'icon-database', label: '数据库' },
    { value: 'icon-server', label: '服务器' },
    { value: 'icon-cloud', label: '云服务' },
    { value: 'icon-network', label: '网络设备' },
    { value: 'icon-computer', label: '计算机' },
    { value: 'icon-phone', label: '电话' },
    { value: 'icon-printer', label: '打印机' },
    { value: 'icon-camera', label: '摄像头' },
  ];

  const fetchCategories = async () => {
    try {
      categoriesLoading.value = true;
      const response = await queryModelCategories();
      categories.value = response.data;
    } catch (error) {
      Message.error('获取分类列表失败');
    } finally {
      categoriesLoading.value = false;
    }
  };

  const resetForm = () => {
    if (props.modelData) {
      Object.assign(formData, {
        name: props.modelData.name || '',
        model_id: props.modelData.model_id || '',
        category_id: props.modelData.category_id || null,
        icon: props.modelData.icon || 'icon-storage',
        description: props.modelData.description || '',
        is_active:
          props.modelData.is_active !== undefined
            ? props.modelData.is_active
            : true,
      });
    } else {
      Object.assign(formData, {
        name: '',
        model_id: '',
        category_id: null,
        icon: 'icon-storage',
        description: '',
        is_active: true,
      });
    }
  };

  const handleSubmit = async () => {
    try {
      const valid = await formRef.value?.validate();
      if (!valid) return;

      const response = await updateModel(props.modelData.id, formData);
      emit('success', response.data);
      emit('update:visible', false);
      Message.success('保存成功');
    } catch (error) {
      Message.error('保存失败');
    }
  };

  const handleCancel = () => {
    emit('update:visible', false);
    resetForm();
  };

  watch(
    () => props.visible,
    (visible) => {
      if (visible) {
        resetForm();
      }
    }
  );

  onMounted(() => {
    fetchCategories();
  });
</script>

<style scoped>
  .icon-option {
    display: flex;
    align-items: center;
    gap: 8px;
  }
</style>
