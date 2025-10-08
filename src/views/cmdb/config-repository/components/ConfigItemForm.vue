<template>
  <div class="config-item-form">
    <a-form
      ref="formRef"
      :model="formData"
      :rules="formRules"
      layout="vertical"
      @submit="handleSubmit"
    >
      <!-- 基本信息 -->
      <a-card
        class="form-card"
        :title="$t('configRepository.itemForm.basicInfo')"
      >
        <a-row :gutter="16">
          <a-col :span="12">
            <a-form-item
              field="name"
              :label="$t('configRepository.itemForm.name')"
              required
            >
              <a-input
                v-model="formData.name"
                :placeholder="$t('configRepository.itemForm.namePlaceholder')"
              />
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item
              field="status"
              :label="$t('configRepository.itemForm.status')"
              required
            >
              <a-select v-model="formData.status">
                <a-option value="active">{{
                  $t('configRepository.status.active')
                }}</a-option>
                <a-option value="inactive">{{
                  $t('configRepository.status.inactive')
                }}</a-option>
                <a-option value="deprecated">{{
                  $t('configRepository.status.deprecated')
                }}</a-option>
              </a-select>
            </a-form-item>
          </a-col>
        </a-row>
        <a-form-item
          field="description"
          :label="$t('configRepository.itemForm.description')"
        >
          <a-textarea
            v-model="formData.description"
            :placeholder="
              $t('configRepository.itemForm.descriptionPlaceholder')
            "
            :rows="3"
          />
        </a-form-item>
      </a-card>

      <!-- 动态属性表单 -->
      <a-card
        class="form-card"
        :title="$t('configRepository.itemForm.attributes')"
      >
        <DynamicForm
          v-if="modelAttributes.length > 0"
          ref="dynamicFormRef"
          :attributes="modelAttributes"
          :values="attributeValues"
          @change="handleAttributeChange"
        />
        <a-empty
          v-else
          :description="$t('configRepository.itemForm.noAttributes')"
        />
      </a-card>

      <!-- 操作按钮 -->
      <div class="form-actions">
        <a-space>
          <a-button type="primary" html-type="submit" :loading="loading">
            {{ $t('configRepository.itemForm.save') }}
          </a-button>
          <a-button @click="handleCancel">
            {{ $t('configRepository.itemForm.cancel') }}
          </a-button>
        </a-space>
      </div>
    </a-form>
  </div>
</template>

<script lang="ts" setup>
  import { ref, reactive, onMounted, watch } from 'vue';
  import { useI18n } from 'vue-i18n';
  import { Message } from '@arco-design/web-vue';
  import useLoading from '@/hooks/loading';
  import {
    getModelAttributes,
    createConfigurationItem,
    updateConfigurationItem,
    getConfigurationItemDetail,
    type ModelAttribute,
    type ConfigurationItemCreate,
  } from '@/api/cmdb/enhanced-model';
  import DynamicForm from '@/components/DynamicForm/index.vue';

  interface Props {
    modelId: string;
    itemId?: string; // 编辑时传入
  }

  interface Emits {
    (e: 'success'): void;
    (e: 'cancel'): void;
  }

  const props = defineProps<Props>();
  const emit = defineEmits<Emits>();

  const { loading, setLoading } = useLoading(false);
  const { t } = useI18n();

  const formRef = ref();
  const dynamicFormRef = ref();
  const modelAttributes = ref<ModelAttribute[]>([]);

  // 表单数据
  const formData = reactive({
    name: '',
    description: '',
    status: 'active',
  });

  // 属性值
  const attributeValues = ref<Record<string, any>>({});

  // 表单验证规则
  const formRules = {
    name: [
      {
        required: true,
        message: t('cmdb.configRepository.itemForm.nameRequired'),
      },
      {
        minLength: 2,
        message: t('cmdb.configRepository.itemForm.nameMinLength'),
      },
    ],
    status: [
      {
        required: true,
        message: t('cmdb.configRepository.itemForm.statusRequired'),
      },
    ],
  };

  // 获取模型属性
  const fetchModelAttributes = async () => {
    try {
      const { data } = await getModelAttributes(props.modelId);
      modelAttributes.value = data;

      // 初始化属性默认值
      const defaultValues: Record<string, any> = {};
      data.forEach((attr) => {
        if (attr.default_value) {
          defaultValues[attr.id] = attr.default_value;
        }
      });
      attributeValues.value = defaultValues;
    } catch (err) {
      console.error('获取模型属性失败:', err);
    }
  };

  // 获取配置项详情（编辑模式）
  const fetchItemDetail = async () => {
    if (!props.itemId) return;

    try {
      const { data } = await getConfigurationItemDetail(props.itemId);

      // 填充基本信息
      formData.name = data.name;
      formData.description = data.description || '';
      formData.status = data.status;

      // 填充属性值
      if (data.attribute_values) {
        const values: Record<string, any> = {};
        data.attribute_values.forEach((attr) => {
          values[attr.attribute_id] = attr.value;
        });
        attributeValues.value = values;
      }
    } catch (err) {
      console.error('获取配置项详情失败:', err);
    }
  };

  // 属性值变化处理
  const handleAttributeChange = (values: Record<string, any>) => {
    attributeValues.value = values;
  };

  // 表单提交
  const handleSubmit = async () => {
    try {
      // 验证基本表单
      const valid = await formRef.value?.validate();
      if (!valid) return;

      // 验证动态表单
      const dynamicValid = await dynamicFormRef.value?.validate();
      if (!dynamicValid) return;

      setLoading(true);

      const submitData: ConfigurationItemCreate = {
        model_id: props.modelId,
        name: formData.name,
        description: formData.description,
        status: formData.status,
        attribute_values: Object.entries(attributeValues.value).map(
          ([attributeId, value]) => ({
            attribute_id: attributeId,
            value,
          })
        ),
      };

      if (props.itemId) {
        // 编辑模式
        await updateConfigurationItem(props.itemId, submitData);
        Message.success(t('cmdb.configRepository.itemForm.updateSuccess'));
      } else {
        // 新增模式
        await createConfigurationItem(submitData);
        Message.success(t('cmdb.configRepository.itemForm.createSuccess'));
      }

      emit('success');
    } catch (err) {
      console.error('保存配置项失败:', err);
      Message.error(t('cmdb.configRepository.itemForm.saveError'));
    } finally {
      setLoading(false);
    }
  };

  // 取消操作
  const handleCancel = () => {
    emit('cancel');
  };

  // 监听modelId变化
  watch(
    () => props.modelId,
    () => {
      if (props.modelId) {
        fetchModelAttributes();
      }
    }
  );

  // 监听itemId变化
  watch(
    () => props.itemId,
    () => {
      if (props.itemId) {
        fetchItemDetail();
      }
    }
  );

  onMounted(() => {
    if (props.modelId) {
      fetchModelAttributes();
    }
    if (props.itemId) {
      fetchItemDetail();
    }
  });
</script>

<style scoped lang="less">
  .config-item-form {
    .form-card {
      margin-bottom: 16px;

      &:last-child {
        margin-bottom: 0;
      }
    }

    .form-actions {
      margin-top: 24px;
      text-align: center;
      padding-top: 16px;
      border-top: 1px solid #e8e8e8;
    }
  }
</style>
