<template>
  <a-modal
    v-model:visible="modalVisible"
    :title="isEdit ? $t('cmdb.trigger.edit') : $t('cmdb.trigger.create')"
    :width="800"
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
      <a-row :gutter="16">
        <a-col :span="12">
          <a-form-item field="name" :label="$t('cmdb.trigger.name')" required>
            <a-input
              v-model="form.name"
              :placeholder="$t('cmdb.trigger.name.placeholder')"
            />
          </a-form-item>
        </a-col>
        <a-col :span="12">
          <a-form-item
            field="trigger_type"
            :label="$t('cmdb.trigger.type')"
            required
          >
            <a-select
              v-model="form.trigger_type"
              :placeholder="$t('cmdb.trigger.type.placeholder')"
              @change="handleTriggerTypeChange"
            >
              <a-option value="date_expiry">{{
                $t('cmdb.trigger.type.date_expiry')
              }}</a-option>
              <a-option value="value_change">{{
                $t('cmdb.trigger.type.value_change')
              }}</a-option>
              <a-option value="threshold">{{
                $t('cmdb.trigger.type.threshold')
              }}</a-option>
            </a-select>
          </a-form-item>
        </a-col>
      </a-row>

      <a-form-item field="description" :label="$t('cmdb.trigger.description')">
        <a-textarea
          v-model="form.description"
          :placeholder="$t('cmdb.trigger.description.placeholder')"
          :auto-size="{ minRows: 2, maxRows: 4 }"
        />
      </a-form-item>

      <a-row :gutter="16">
        <a-col :span="12">
          <a-form-item
            field="model_id"
            :label="$t('cmdb.trigger.model')"
            required
          >
            <a-select
              v-model="form.model_id"
              :placeholder="$t('cmdb.trigger.model.placeholder')"
              :loading="modelsLoading"
              @change="handleModelChange"
            >
              <a-option
                v-for="model in models"
                :key="model.id"
                :value="model.id"
              >
                {{ model.name }}
              </a-option>
            </a-select>
          </a-form-item>
        </a-col>
        <a-col :span="12">
          <a-form-item field="is_active" :label="$t('cmdb.trigger.status')">
            <a-switch v-model="form.is_active">
              <template #checked>{{
                $t('cmdb.trigger.status.active')
              }}</template>
              <template #unchecked>{{
                $t('cmdb.trigger.status.inactive')
              }}</template>
            </a-switch>
          </a-form-item>
        </a-col>
      </a-row>

      <!-- 触发条件配置 -->
      <a-divider>{{ $t('cmdb.trigger.conditions') }}</a-divider>
      <div class="conditions-section">
        <div
          v-for="(condition, index) in form.conditions"
          :key="condition._key || index"
          class="condition-item"
        >
          <a-card
            size="small"
            :title="`${$t('cmdb.trigger.condition')} ${index + 1}`"
          >
            <template #extra>
              <a-button
                type="text"
                size="small"
                status="danger"
                @click="removeCondition(index)"
              >
                <template #icon>
                  <icon-delete />
                </template>
              </a-button>
            </template>

            <a-row :gutter="16">
              <a-col :span="8">
                <a-form-item
                  :field="`conditions.${index}.attribute_id`"
                  :label="$t('cmdb.trigger.attribute')"
                  required
                >
                  <a-select
                    v-model="condition.attribute_id"
                    :placeholder="$t('cmdb.trigger.attribute.placeholder')"
                    :loading="attributesLoading"
                  >
                    <a-option
                      v-for="attr in attributes"
                      :key="attr.id"
                      :value="attr.id"
                    >
                      {{ attr.name }}
                    </a-option>
                  </a-select>
                </a-form-item>
              </a-col>
              <a-col :span="8">
                <a-form-item
                  :field="`conditions.${index}.operator`"
                  :label="$t('cmdb.trigger.operator')"
                  required
                >
                  <a-select
                    v-model="condition.operator"
                    :placeholder="$t('cmdb.trigger.operator.placeholder')"
                  >
                    <a-option value="equals">{{
                      $t('cmdb.trigger.operator.equals')
                    }}</a-option>
                    <a-option value="not_equals">{{
                      $t('cmdb.trigger.operator.not_equals')
                    }}</a-option>
                    <a-option value="contains">{{
                      $t('cmdb.trigger.operator.contains')
                    }}</a-option>
                    <a-option value="not_contains">{{
                      $t('cmdb.trigger.operator.not_contains')
                    }}</a-option>
                    <a-option value="greater_than">{{
                      $t('cmdb.trigger.operator.greater_than')
                    }}</a-option>
                    <a-option value="less_than">{{
                      $t('cmdb.trigger.operator.less_than')
                    }}</a-option>
                    <a-option value="is_null">{{
                      $t('cmdb.trigger.operator.is_null')
                    }}</a-option>
                    <a-option value="is_not_null">{{
                      $t('cmdb.trigger.operator.is_not_null')
                    }}</a-option>
                    <a-option value="expires_in_days">{{
                      $t('cmdb.trigger.operator.expires_in_days')
                    }}</a-option>
                  </a-select>
                </a-form-item>
              </a-col>
              <a-col :span="8">
                <a-form-item
                  :field="`conditions.${index}.value`"
                  :label="$t('cmdb.trigger.value')"
                >
                  <a-input
                    v-model="condition.value"
                    :placeholder="$t('cmdb.trigger.value.placeholder')"
                    :disabled="
                      ['is_null', 'is_not_null'].includes(condition.operator)
                    "
                  />
                </a-form-item>
              </a-col>
            </a-row>

            <!-- 条件组合关系 -->
            <div
              v-if="index < form.conditions.length - 1"
              class="condition-combine"
            >
              <a-radio-group v-model="condition.combine_with_next">
                <a-radio value="AND">{{
                  $t('cmdb.trigger.combine.and')
                }}</a-radio>
                <a-radio value="OR">{{
                  $t('cmdb.trigger.combine.or')
                }}</a-radio>
              </a-radio-group>
            </div>
          </a-card>
        </div>

        <a-button type="dashed" long @click="addCondition">
          <template #icon>
            <icon-plus />
          </template>
          {{ $t('cmdb.trigger.add_condition') }}
        </a-button>
      </div>

      <!-- 触发动作配置 -->
      <a-divider>{{ $t('cmdb.trigger.actions') }}</a-divider>
      <div class="actions-section">
        <div
          v-for="(action, index) in form.actions"
          :key="action._key || index"
          class="action-item"
        >
          <a-card
            size="small"
            :title="`${$t('cmdb.trigger.action')} ${index + 1}`"
          >
            <template #extra>
              <a-button
                type="text"
                size="small"
                status="danger"
                @click="removeAction(index)"
              >
                <template #icon>
                  <icon-delete />
                </template>
              </a-button>
            </template>

            <a-row :gutter="16">
              <a-col :span="8">
                <a-form-item
                  :field="`actions.${index}.action_type`"
                  :label="$t('cmdb.trigger.action_type')"
                  required
                >
                  <a-select
                    v-model="action.action_type"
                    :placeholder="$t('cmdb.trigger.action_type.placeholder')"
                    @change="handleActionTypeChange(action, index)"
                  >
                    <a-option value="email">{{
                      $t('cmdb.trigger.action_type.email')
                    }}</a-option>
                    <a-option value="webhook">{{
                      $t('cmdb.trigger.action_type.webhook')
                    }}</a-option>
                    <a-option value="notification">{{
                      $t('cmdb.trigger.action_type.notification')
                    }}</a-option>
                  </a-select>
                </a-form-item>
              </a-col>
              <a-col :span="16">
                <a-form-item
                  :field="`actions.${index}.config`"
                  :label="$t('cmdb.trigger.action_config')"
                  required
                >
                  <!-- 邮件配置 -->
                  <div
                    v-if="action.action_type === 'email'"
                    class="action-config"
                  >
                    <a-input
                      v-model="action.config.recipients"
                      :placeholder="
                        $t('cmdb.trigger.email.recipients.placeholder')
                      "
                      style="margin-bottom: 8px"
                    />
                    <a-input
                      v-model="action.config.subject"
                      :placeholder="
                        $t('cmdb.trigger.email.subject.placeholder')
                      "
                      style="margin-bottom: 8px"
                    />
                    <a-textarea
                      v-model="action.config.body"
                      :placeholder="$t('cmdb.trigger.email.body.placeholder')"
                      :auto-size="{ minRows: 2, maxRows: 4 }"
                    />
                  </div>

                  <!-- Webhook配置 -->
                  <div
                    v-else-if="action.action_type === 'webhook'"
                    class="action-config"
                  >
                    <a-input
                      v-model="action.config.url"
                      :placeholder="$t('cmdb.trigger.webhook.url.placeholder')"
                      style="margin-bottom: 8px"
                    />
                    <a-select
                      v-model="action.config.method"
                      :placeholder="
                        $t('cmdb.trigger.webhook.method.placeholder')
                      "
                      style="margin-bottom: 8px"
                    >
                      <a-option value="POST">POST</a-option>
                      <a-option value="PUT">PUT</a-option>
                      <a-option value="PATCH">PATCH</a-option>
                    </a-select>
                    <a-textarea
                      v-model="action.config.headers"
                      :placeholder="
                        $t('cmdb.trigger.webhook.headers.placeholder')
                      "
                      :auto-size="{ minRows: 2, maxRows: 4 }"
                    />
                  </div>

                  <!-- 通知配置 -->
                  <div
                    v-else-if="action.action_type === 'notification'"
                    class="action-config"
                  >
                    <a-input
                      v-model="action.config.title"
                      :placeholder="
                        $t('cmdb.trigger.notification.title.placeholder')
                      "
                      style="margin-bottom: 8px"
                    />
                    <a-textarea
                      v-model="action.config.message"
                      :placeholder="
                        $t('cmdb.trigger.notification.message.placeholder')
                      "
                      :auto-size="{ minRows: 2, maxRows: 4 }"
                    />
                  </div>
                </a-form-item>
              </a-col>
            </a-row>
          </a-card>
        </div>

        <a-button type="dashed" long @click="addAction">
          <template #icon>
            <icon-plus />
          </template>
          {{ $t('cmdb.trigger.add_action') }}
        </a-button>
      </div>
    </a-form>
  </a-modal>
</template>

<script lang="ts" setup>
  import { ref, reactive, computed, watch, onMounted } from 'vue';
  import { useI18n } from 'vue-i18n';
  import { Message } from '@arco-design/web-vue';
  import type { FormInstance } from '@arco-design/web-vue/es/form';
  import {
    createTrigger,
    updateTrigger,
    type TriggerRecord,
  } from '@/api/cmdb/trigger';
  import { queryModels } from '@/api/cmdb/model';
  import { queryModelAttributes } from '@/api/cmdb/model-attribute';

  interface Props {
    visible: boolean;
    formData: Partial<TriggerRecord>;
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
  const modelsLoading = ref(false);
  const attributesLoading = ref(false);
  const models = ref([]);
  const attributes = ref([]);

  const modalVisible = computed({
    get() {
      return props.visible;
    },
    set(value) {
      emit('update:visible', value);
    },
  });

  // 表单数据
  const genKey = () =>
    `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

  const form = reactive({
    name: '',
    description: '',
    trigger_type: 'date_expiry',
    model_id: '',
    is_active: true,
    conditions: [
      {
        _key: genKey(),
        attribute_id: '',
        operator: 'expires_in_days',
        value: '30',
        combine_with_next: 'AND',
      },
    ],
    actions: [
      {
        _key: genKey(),
        action_type: 'email',
        config: {
          recipients: '',
          subject: '',
          body: '',
        },
      },
    ],
  });

  // 表单验证规则
  const rules = {
    name: [
      { required: true, message: t('cmdb.trigger.name.required') },
      { minLength: 2, message: t('cmdb.trigger.name.minLength') },
    ],
    trigger_type: [
      { required: true, message: t('cmdb.trigger.type.required') },
    ],
    model_id: [{ required: true, message: t('cmdb.trigger.model.required') }],
  };

  // 监听表单数据变化
  watch(
    () => props.formData,
    (newData) => {
      if (newData && Object.keys(newData).length > 0) {
        Object.assign(form, {
          ...newData,
          conditions: (
            newData.conditions || [
              {
                attribute_id: '',
                operator: 'expires_in_days',
                value: '30',
                combine_with_next: 'AND',
              },
            ]
          ).map((c: any) => ({ _key: c._key || genKey(), ...c })), // eslint-disable-line no-underscore-dangle
          actions: (
            newData.actions || [
              {
                action_type: 'email',
                config: {
                  recipients: '',
                  subject: '',
                  body: '',
                },
              },
            ]
          ).map((a: any) => ({ _key: a._key || genKey(), ...a })), // eslint-disable-line no-underscore-dangle
        });
      } else {
        // 重置表单
        Object.assign(form, {
          name: '',
          description: '',
          trigger_type: 'date_expiry',
          model_id: '',
          is_active: true,
          conditions: [
            {
              _key: genKey(),
              attribute_id: '',
              operator: 'expires_in_days',
              value: '30',
              combine_with_next: 'AND',
            },
          ],
          actions: [
            {
              _key: genKey(),
              action_type: 'email',
              config: {
                recipients: '',
                subject: '',
                body: '',
              },
            },
          ],
        });
      }
    },
    { immediate: true, deep: true }
  );

  // 获取模型列表
  const fetchModels = async () => {
    try {
      modelsLoading.value = true;
      const { data } = await queryModels({ page: 1, size: 1000 });
      models.value = data.items;
    } catch (err) {
      // Handle error silently
    } finally {
      modelsLoading.value = false;
    }
  };

  // 获取模型属性
  const fetchModelAttributes = async (modelId: string) => {
    if (!modelId) {
      attributes.value = [];
      return;
    }

    try {
      attributesLoading.value = true;
      const { data } = await queryModelAttributes({
        model_id: modelId,
        page: 1,
        size: 1000,
      });
      attributes.value = data.items;
    } catch (err) {
      // Handle error silently
    } finally {
      attributesLoading.value = false;
    }
  };

  // 触发器类型变化
  const handleTriggerTypeChange = (value: string) => {
    // 根据触发器类型调整默认条件
    if (value === 'date_expiry') {
      form.conditions[0].operator = 'expires_in_days';
      form.conditions[0].value = '30';
    } else if (value === 'value_change') {
      form.conditions[0].operator = 'not_equals';
      form.conditions[0].value = '';
    } else if (value === 'threshold') {
      form.conditions[0].operator = 'greater_than';
      form.conditions[0].value = '';
    }
  };

  // 模型变化
  const handleModelChange = (modelId: string) => {
    fetchModelAttributes(modelId);
    // 清空已选择的属性
    form.conditions.forEach((condition) => {
      condition.attribute_id = '';
    });
  };

  // 动作类型变化
  const handleActionTypeChange = (action: any) => {
    // 重置配置
    if (action.action_type === 'email') {
      action.config = {
        recipients: '',
        subject: '',
        body: '',
      };
    } else if (action.action_type === 'webhook') {
      action.config = {
        url: '',
        method: 'POST',
        headers: '',
      };
    } else if (action.action_type === 'notification') {
      action.config = {
        title: '',
        message: '',
      };
    }
  };

  // 添加条件
  const addCondition = () => {
    form.conditions.push({
      _key: genKey(),
      attribute_id: '',
      operator: 'equals',
      value: '',
      combine_with_next: 'AND',
    });
  };

  // 删除条件
  const removeCondition = (index: number) => {
    if (form.conditions.length > 1) {
      form.conditions.splice(index, 1);
    }
  };

  // 添加动作
  const addAction = () => {
    form.actions.push({
      _key: genKey(),
      action_type: 'email',
      config: {
        recipients: '',
        subject: '',
        body: '',
      },
    });
  };

  // 删除动作
  const removeAction = (index: number) => {
    if (form.actions.length > 1) {
      form.actions.splice(index, 1);
    }
  };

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
      // 处理动作配置
      const processedActions = form.actions.map((action) => ({
        ...action,
        config:
          typeof action.config === 'string'
            ? action.config
            : JSON.stringify(action.config),
      }));

      const submitData = {
        ...form,
        actions: processedActions,
      };

      if (props.isEdit) {
        await updateTrigger(props.formData.id as string, submitData);
        Message.success(t('cmdb.trigger.update.success'));
      } else {
        await createTrigger(submitData);
        Message.success(t('cmdb.trigger.create.success'));
      }

      emit('success');
      modalVisible.value = false;
      return true;
    } catch (err) {
      // Handle error silently
      return false;
    }
  };

  onMounted(() => {
    fetchModels();
  });
</script>

<style scoped lang="less">
  .conditions-section,
  .actions-section {
    margin-bottom: 16px;
  }

  .condition-item,
  .action-item {
    margin-bottom: 16px;
  }

  .condition-combine {
    margin-top: 12px;
    text-align: center;
    padding: 8px;
    background-color: var(--color-fill-2);
    border-radius: 4px;
  }

  .action-config {
    width: 100%;
  }
</style>
