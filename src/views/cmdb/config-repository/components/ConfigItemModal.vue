<template>
  <a-modal
    v-model:visible="modalVisible"
    :title="modalTitle"
    :width="800"
    :mask-closable="false"
    @cancel="handleCancel"
    @before-ok="handleSubmit"
  >
    <a-form
      ref="formRef"
      :model="formData"
      :rules="formRules"
      layout="vertical"
    >
      <a-row :gutter="16">
        <a-col :span="12">
          <a-form-item field="name" :label="$t('configRepository.form.name')">
            <a-input
              v-model="formData.name"
              :placeholder="$t('configRepository.form.name.placeholder')"
              :disabled="isView"
            />
          </a-form-item>
        </a-col>
        <a-col :span="12">
          <a-form-item
            field="model_id"
            :label="$t('configRepository.form.model')"
          >
            <a-select
              v-model="formData.model_id"
              :placeholder="$t('configRepository.form.model.placeholder')"
              :disabled="isView || isEdit"
              @change="handleModelChange"
            >
              <a-option
                v-for="model in modelList"
                :key="model.id"
                :value="model.id"
              >
                {{ model.display_name }}
              </a-option>
            </a-select>
          </a-form-item>
        </a-col>
      </a-row>

      <a-row :gutter="16">
        <a-col :span="12">
          <a-form-item
            field="status"
            :label="$t('configRepository.form.status')"
          >
            <a-select
              v-model="formData.status"
              :placeholder="$t('configRepository.form.status.placeholder')"
              :disabled="isView"
            >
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
        <a-col :span="12">
          <a-form-item field="ci_id" label="CI编号">
            <a-input
              v-model="formData.ci_id"
              placeholder="系统自动生成"
              disabled
            />
          </a-form-item>
        </a-col>
      </a-row>

      <a-form-item
        field="description"
        :label="$t('configRepository.form.description')"
      >
        <a-textarea
          v-model="formData.description"
          :placeholder="$t('configRepository.form.description.placeholder')"
          :disabled="isView"
          :rows="3"
        />
      </a-form-item>

      <!-- 属性配置 -->
      <a-form-item :label="$t('configRepository.form.attributes')">
        <div class="attributes-container">
          <div
            v-for="attr in modelAttributes"
            :key="attr.id"
            class="attribute-item"
          >
            <a-row :gutter="16" align="center">
              <a-col :span="6">
                <span class="attribute-label">
                  {{ attr.display_name }}
                  <span v-if="attr.is_required" class="required-mark">*</span>
                </span>
              </a-col>
              <a-col :span="18">
                <!-- 根据数据类型渲染不同的输入组件 -->
                <a-input
                  v-if="attr.data_type === 'string'"
                  v-model="attributeValues[attr.id]"
                  :placeholder="`请输入${attr.display_name}`"
                  :disabled="isView"
                />
                <a-input-number
                  v-else-if="attr.data_type === 'integer'"
                  v-model="attributeValues[attr.id]"
                  :placeholder="`请输入${attr.display_name}`"
                  :disabled="isView"
                  style="width: 100%"
                />
                <a-input-number
                  v-else-if="attr.data_type === 'float'"
                  v-model="attributeValues[attr.id]"
                  :placeholder="`请输入${attr.display_name}`"
                  :disabled="isView"
                  :precision="2"
                  style="width: 100%"
                />
                <a-select
                  v-else-if="attr.data_type === 'boolean'"
                  v-model="attributeValues[attr.id]"
                  :placeholder="`请选择${attr.display_name}`"
                  :disabled="isView"
                >
                  <a-option :value="true">是</a-option>
                  <a-option :value="false">否</a-option>
                </a-select>
                <a-date-picker
                  v-else-if="attr.data_type === 'date'"
                  v-model="attributeValues[attr.id]"
                  :placeholder="`请选择${attr.display_name}`"
                  :disabled="isView"
                  style="width: 100%"
                />
                <a-date-picker
                  v-else-if="attr.data_type === 'datetime'"
                  v-model="attributeValues[attr.id]"
                  :placeholder="`请选择${attr.display_name}`"
                  :disabled="isView"
                  show-time
                  style="width: 100%"
                />
                <a-select
                  v-else-if="attr.data_type === 'enum' && attr.enum_values"
                  v-model="attributeValues[attr.id]"
                  :placeholder="`请选择${attr.display_name}`"
                  :disabled="isView"
                >
                  <a-option
                    v-for="enumValue in attr.enum_values"
                    :key="enumValue"
                    :value="enumValue"
                  >
                    {{ enumValue }}
                  </a-option>
                </a-select>
                <a-textarea
                  v-else-if="attr.data_type === 'text'"
                  v-model="attributeValues[attr.id]"
                  :placeholder="`请输入${attr.display_name}`"
                  :disabled="isView"
                  :rows="2"
                />
                <a-input
                  v-else
                  v-model="attributeValues[attr.id]"
                  :placeholder="`请输入${attr.display_name}`"
                  :disabled="isView"
                />
              </a-col>
            </a-row>
          </div>
        </div>
      </a-form-item>
    </a-form>

    <template #footer>
      <a-space>
        <a-button @click="handleCancel">
          {{ $t('configRepository.cancel') }}
        </a-button>
        <a-button
          v-if="!isView"
          type="primary"
          :loading="submitLoading"
          @click="handleSubmit"
        >
          {{ $t('configRepository.save') }}
        </a-button>
      </a-space>
    </template>
  </a-modal>
</template>

<script lang="ts" setup>
  import { ref, reactive, computed, watch } from 'vue';
  import { useI18n } from 'vue-i18n';
  import { Message } from '@arco-design/web-vue';
  import type { FormInstance } from '@arco-design/web-vue/es/form';
  import {
    createConfigItem,
    updateConfigItem,
    // getConfigItem,
    getConfigItemAttributes,
  } from '@/api/config-repository';
  import { queryModelAttributes } from '@/api/cmdb';
  import type {
    ConfigItem,
    Model,
    ConfigItemCreate,
    ConfigItemUpdate,
  } from '@/api/config-repository';

  interface Props {
    visible: boolean;
    configItem?: ConfigItem | null;
    modelList: Model[];
  }

  interface Emits {
    (e: 'update:visible', visible: boolean): void;
    (e: 'success'): void;
  }

  const props = withDefaults(defineProps<Props>(), {
    configItem: null,
  });

  const emit = defineEmits<Emits>();
  const { t } = useI18n();

  const formRef = ref<FormInstance>();
  const submitLoading = ref(false);
  const modelAttributes = ref<any[]>([]);
  const attributeValues = reactive<Record<string, any>>({});

  // 表单数据
  const formData = reactive<ConfigItemCreate & { ci_id?: string }>({
    name: '',
    description: '',
    model_id: '',
    status: 'active',
  });

  // 表单验证规则
  const formRules = {
    name: [
      {
        required: true,
        message: t('cmdb.configRepository.form.name.required'),
      },
    ],
    model_id: [
      {
        required: true,
        message: t('cmdb.configRepository.form.model.required'),
      },
    ],
  };

  // 计算属性
  const modalVisible = computed({
    get: () => props.visible,
    set: (value) => emit('update:visible', value),
  });

  const isEdit = computed(() => !!props.configItem?.id);
  const isView = computed(() => false); // 可以根据需要添加查看模式

  const modalTitle = computed(() => {
    if (isView.value) return t('cmdb.configRepository.modal.view.title');
    if (isEdit.value) return t('cmdb.configRepository.modal.edit.title');
    return t('cmdb.configRepository.modal.create.title');
  });

  // 加载模型属性
  const loadModelAttributes = async (modelId: string) => {
    try {
      const { data } = await queryModelAttributes({ model_id: modelId });
      modelAttributes.value = data;

      // 初始化属性值
      data.forEach((attr: any) => {
        if (!(attr.id in attributeValues)) {
          attributeValues[attr.id] = attr.default_value || '';
        }
      });
    } catch (err) {
      // console.error('Failed to load model attributes:', err);
    }
  };

  // 处理模型变化
  const handleModelChange = async (modelId: string) => {
    if (modelId) {
      await loadModelAttributes(modelId);
    } else {
      modelAttributes.value = [];
      Object.keys(attributeValues).forEach((key) => {
        delete attributeValues[key];
      });
    }
  };

  // 加载配置项属性值
  const loadConfigItemAttributes = async (configItemId: string) => {
    try {
      const { data } = await getConfigItemAttributes(configItemId);
      data.forEach((attr: any) => {
        attributeValues[attr.attribute_id] = attr.value;
      });
    } catch (err) {
      // console.error('Failed to load config item attributes:', err);
    }
  };

  // 监听配置项变化
  watch(
    () => props.configItem,
    async (newItem) => {
      if (newItem) {
        // 填充基础信息
        Object.assign(formData, {
          name: newItem.name,
          description: newItem.description,
          model_id: newItem.model_id,
          status: newItem.status,
          ci_id: newItem.ci_id,
        });

        // 加载模型属性
        await loadModelAttributes(newItem.model_id);

        // 加载配置项属性值
        if (newItem.id) {
          await loadConfigItemAttributes(newItem.id);
        }
      } else {
        // 重置表单
        Object.assign(formData, {
          name: '',
          description: '',
          model_id: '',
          status: 'active',
          ci_id: '',
        });
        modelAttributes.value = [];
        Object.keys(attributeValues).forEach((key) => {
          delete attributeValues[key];
        });
      }
    },
    { immediate: true }
  );

  // 提交表单
  const handleSubmit = async () => {
    if (!formRef.value) return false;

    const valid = await formRef.value.validate();
    if (!valid) return false;

    submitLoading.value = true;

    try {
      // 准备属性数据
      const attributes = modelAttributes.value
        .filter(
          (attr) =>
            attributeValues[attr.id] !== undefined &&
            attributeValues[attr.id] !== ''
        )
        .map((attr) => ({
          attribute_id: attr.id,
          value: String(attributeValues[attr.id]),
        }));

      const submitData = {
        ...formData,
        attributes,
      };

      if (isEdit.value && props.configItem?.id) {
        await updateConfigItem({
          id: props.configItem.id,
          ...submitData,
        } as ConfigItemUpdate);
        Message.success('更新成功');
      } else {
        await createConfigItem(submitData);
        Message.success('创建成功');
      }

      emit('success');
      return true;
    } catch (err) {
      // console.error('Submit failed:', err);
      return false;
    } finally {
      submitLoading.value = false;
    }
  };

  // 取消操作
  const handleCancel = () => {
    modalVisible.value = false;
  };
</script>

<style lang="less" scoped>
  .attributes-container {
    border: 1px solid var(--color-border-2);
    border-radius: 4px;
    padding: 16px;
    background-color: var(--color-bg-1);
  }

  .attribute-item {
    margin-bottom: 16px;

    &:last-child {
      margin-bottom: 0;
    }
  }

  .attribute-label {
    font-weight: 500;
    color: var(--color-text-1);

    .required-mark {
      color: var(--color-danger);
      margin-left: 2px;
    }
  }
</style>
