<template>
  <a-modal
    v-model:visible="modalVisible"
    title="表单预览"
    width="900px"
    :footer="false"
    class="preview-modal"
  >
    <div class="preview-container">
      <!-- 预览工具栏 -->
      <div class="preview-toolbar">
        <div class="toolbar-left">
          <a-radio-group v-model="previewMode" type="button" size="small">
            <a-radio value="desktop">
              <template #radio="{ checked }">
                <a-button
                  :type="checked ? 'primary' : 'secondary'"
                  size="small"
                >
                  <template #icon><icon-desktop /></template>
                  桌面端
                </a-button>
              </template>
            </a-radio>
            <a-radio value="tablet">
              <template #radio="{ checked }">
                <a-button
                  :type="checked ? 'primary' : 'secondary'"
                  size="small"
                >
                  <template #icon><icon-mobile /></template>
                  平板
                </a-button>
              </template>
            </a-radio>
            <a-radio value="mobile">
              <template #radio="{ checked }">
                <a-button
                  :type="checked ? 'primary' : 'secondary'"
                  size="small"
                >
                  <template #icon><icon-phone /></template>
                  手机
                </a-button>
              </template>
            </a-radio>
          </a-radio-group>
        </div>
        <div class="toolbar-right">
          <a-switch
            v-model="showValidation"
            checked-text="显示验证"
            unchecked-text="隐藏验证"
            size="small"
          />
        </div>
      </div>

      <!-- 预览内容 -->
      <div class="preview-content" :class="`preview-${previewMode}`">
        <div class="form-preview">
          <div class="form-header">
            <h3>{{ modelName || '配置项表单' }}</h3>
            <p class="form-description">以下是根据属性配置生成的表单预览</p>
          </div>

          <a-form
            ref="previewFormRef"
            :model="previewData"
            :rules="validationRules"
            layout="vertical"
            class="preview-form"
          >
            <div class="form-grid">
              <div
                v-for="attribute in sortedAttributes"
                :key="attribute.id"
                class="form-item-wrapper"
                :class="getLayoutClass(attribute.layout)"
              >
                <a-form-item
                  :label="attribute.name"
                  :field="`field_${attribute.id}`"
                  :required="attribute.required"
                  :help="showValidation ? attribute.description : undefined"
                >
                  <!-- 文本输入 -->
                  <a-input
                    v-if="attribute.type === 'text'"
                    v-model="previewData[`field_${attribute.id}`]"
                    :placeholder="attribute.config?.placeholder || '请输入'"
                    :max-length="attribute.config?.maxLength"
                    :disabled="attribute.readonly"
                  />

                  <!-- 多行文本 -->
                  <a-textarea
                    v-else-if="attribute.type === 'textarea'"
                    v-model="previewData[`field_${attribute.id}`]"
                    :placeholder="attribute.config?.placeholder || '请输入'"
                    :rows="attribute.config?.rows || 3"
                    :max-length="attribute.config?.maxLength"
                    :disabled="attribute.readonly"
                  />

                  <!-- 下拉选择 -->
                  <a-select
                    v-else-if="attribute.type === 'select'"
                    v-model="previewData[`field_${attribute.id}`]"
                    :placeholder="attribute.config?.placeholder || '请选择'"
                    :multiple="attribute.config?.multiple"
                    :disabled="attribute.readonly"
                  >
                    <a-option
                      v-for="option in attribute.config?.options || []"
                      :key="option.value"
                      :value="option.value"
                      :label="option.label"
                    />
                  </a-select>

                  <!-- 单选框 -->
                  <a-radio-group
                    v-else-if="attribute.type === 'radio'"
                    v-model="previewData[`field_${attribute.id}`]"
                    :disabled="attribute.readonly"
                  >
                    <a-radio
                      v-for="option in attribute.config?.options || []"
                      :key="option.value"
                      :value="option.value"
                    >
                      {{ option.label }}
                    </a-radio>
                  </a-radio-group>

                  <!-- 复选框 -->
                  <a-checkbox-group
                    v-else-if="attribute.type === 'checkbox'"
                    v-model="previewData[`field_${attribute.id}`]"
                    :disabled="attribute.readonly"
                  >
                    <a-checkbox
                      v-for="option in attribute.config?.options || []"
                      :key="option.value"
                      :value="option.value"
                    >
                      {{ option.label }}
                    </a-checkbox>
                  </a-checkbox-group>

                  <!-- 开关 -->
                  <a-switch
                    v-else-if="attribute.type === 'switch'"
                    v-model="previewData[`field_${attribute.id}`]"
                    :checked-text="attribute.config?.checkedText || '是'"
                    :unchecked-text="attribute.config?.uncheckedText || '否'"
                    :disabled="attribute.readonly"
                  />

                  <!-- 数字输入 -->
                  <a-input-number
                    v-else-if="attribute.type === 'number'"
                    v-model="previewData[`field_${attribute.id}`]"
                    :placeholder="attribute.config?.placeholder || '请输入数字'"
                    :min="attribute.config?.min"
                    :max="attribute.config?.max"
                    :step="attribute.config?.step || 1"
                    :precision="attribute.config?.precision"
                    :disabled="attribute.readonly"
                  />

                  <!-- 日期选择 -->
                  <a-date-picker
                    v-else-if="attribute.type === 'date'"
                    v-model="previewData[`field_${attribute.id}`]"
                    :placeholder="attribute.config?.placeholder || '请选择日期'"
                    :format="attribute.config?.format || 'YYYY-MM-DD'"
                    :disabled="attribute.readonly"
                  />

                  <!-- 用户选择 -->
                  <a-select
                    v-else-if="attribute.type === 'user'"
                    v-model="previewData[`field_${attribute.id}`]"
                    placeholder="请选择用户"
                    :multiple="attribute.config?.multiple"
                    :disabled="attribute.readonly"
                  >
                    <a-option value="user1" label="张三" />
                    <a-option value="user2" label="李四" />
                    <a-option value="user3" label="王五" />
                  </a-select>

                  <!-- 引用选择 -->
                  <a-select
                    v-else-if="attribute.type === 'reference'"
                    v-model="previewData[`field_${attribute.id}`]"
                    placeholder="请选择关联项"
                    :disabled="attribute.readonly"
                  >
                    <a-option value="ref1" label="关联项1" />
                    <a-option value="ref2" label="关联项2" />
                  </a-select>

                  <!-- 图片上传 -->
                  <a-upload
                    v-else-if="attribute.type === 'image'"
                    :disabled="attribute.readonly"
                    list-type="picture-card"
                    :limit="attribute.config?.limit || 1"
                  >
                    <template #upload-button>
                      <div class="upload-placeholder">
                        <icon-plus />
                        <div>上传图片</div>
                      </div>
                    </template>
                  </a-upload>

                  <!-- 文件上传 -->
                  <a-upload
                    v-else-if="attribute.type === 'file'"
                    :disabled="attribute.readonly"
                    :limit="attribute.config?.limit || 5"
                  >
                    <template #upload-button>
                      <a-button>
                        <template #icon><icon-upload /></template>
                        上传文件
                      </a-button>
                    </template>
                  </a-upload>

                  <!-- 默认显示 -->
                  <a-input
                    v-else
                    v-model="previewData[`field_${attribute.id}`]"
                    :placeholder="`${attribute.type} 类型字段`"
                    disabled
                  />
                </a-form-item>
              </div>
            </div>

            <!-- 表单操作按钮 -->
            <div class="form-actions">
              <a-space>
                <a-button @click="resetPreviewForm">重置</a-button>
                <a-button type="primary" @click="validatePreviewForm"
                  >验证表单</a-button
                >
              </a-space>
            </div>
          </a-form>
        </div>
      </div>
    </div>
  </a-modal>
</template>

<script setup lang="ts">
  import { ref, reactive, computed, watch } from 'vue';
  import { Message } from '@arco-design/web-vue';

  interface Props {
    visible: boolean;
    attributes: any[];
    modelName?: string;
  }

  interface Emits {
    (e: 'update:visible', visible: boolean): void;
  }

  const props = defineProps<Props>();
  const emit = defineEmits<Emits>();

  const previewFormRef = ref();
  const previewMode = ref('desktop');
  const showValidation = ref(true);
  const previewData = reactive<Record<string, any>>({});

  const modalVisible = computed({
    get: () => props.visible,
    set: (value) => emit('update:visible', value),
  });

  const sortedAttributes = computed(() => {
    return [...props.attributes].sort(
      (a, b) => (a.order || 0) - (b.order || 0)
    );
  });

  const validationRules = computed(() => {
    const rules: Record<string, any[]> = {};

    props.attributes.forEach((attr) => {
      const fieldKey = `field_${attr.id}`;
      const fieldRules: any[] = [];

      if (attr.required) {
        fieldRules.push({
          required: true,
          message: `请输入${attr.name}`,
        });
      }

      if (attr.config?.minLength) {
        fieldRules.push({
          minLength: attr.config.minLength,
          message: `${attr.name}至少${attr.config.minLength}个字符`,
        });
      }

      if (attr.config?.maxLength) {
        fieldRules.push({
          maxLength: attr.config.maxLength,
          message: `${attr.name}最多${attr.config.maxLength}个字符`,
        });
      }

      if (attr.config?.pattern) {
        fieldRules.push({
          match: new RegExp(attr.config.pattern),
          message: attr.config.patternMessage || `${attr.name}格式不正确`,
        });
      }

      if (fieldRules.length > 0) {
        rules[fieldKey] = fieldRules;
      }
    });

    return rules;
  });

  const getLayoutClass = (layout: string) => {
    const layoutMap: Record<string, string> = {
      '1/1': 'col-span-12',
      '1/2': 'col-span-6',
      '1/3': 'col-span-4',
      '2/3': 'col-span-8',
      '1/4': 'col-span-3',
      '3/4': 'col-span-9',
    };

    return layoutMap[layout] || 'col-span-12';
  };

  const resetPreviewForm = () => {
    Object.keys(previewData).forEach((key) => {
      delete previewData[key];
    });

    // 设置默认值
    props.attributes.forEach((attr) => {
      const fieldKey = `field_${attr.id}`;
      if (attr.config?.defaultValue !== undefined) {
        previewData[fieldKey] = attr.config.defaultValue;
      }
    });

    Message.success('表单已重置');
  };

  const validatePreviewForm = async () => {
    try {
      const valid = await previewFormRef.value?.validate();
      if (valid) {
        Message.success('表单验证通过');
      }
    } catch (error) {
      Message.error('表单验证失败，请检查必填项');
    }
  };

  watch(
    () => props.visible,
    (visible) => {
      if (visible) {
        resetPreviewForm();
      }
    }
  );

  watch(
    () => props.attributes,
    () => {
      resetPreviewForm();
    },
    { deep: true }
  );
</script>

<style scoped>
  .preview-modal :deep(.arco-modal-body) {
    padding: 0;
  }

  .preview-container {
    height: 70vh;
    display: flex;
    flex-direction: column;
  }

  .preview-toolbar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 16px 24px;
    border-bottom: 1px solid var(--color-border-2);
    background: var(--color-fill-1);
  }

  .preview-content {
    flex: 1;
    overflow: auto;
    padding: 24px;
    background: var(--color-bg-1);
  }

  .preview-desktop {
    max-width: none;
  }

  .preview-tablet {
    max-width: 768px;
    margin: 0 auto;
  }

  .preview-mobile {
    max-width: 375px;
    margin: 0 auto;
  }

  .form-preview {
    background: white;
    border-radius: 8px;
    padding: 24px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  }

  .form-header {
    margin-bottom: 24px;
    text-align: center;
  }

  .form-header h3 {
    margin: 0 0 8px 0;
    font-size: 20px;
    font-weight: 600;
  }

  .form-description {
    margin: 0;
    color: var(--color-text-3);
    font-size: 14px;
  }

  .form-grid {
    display: grid;
    grid-template-columns: repeat(12, 1fr);
    gap: 16px;
    margin-bottom: 24px;
  }

  .form-item-wrapper.col-span-12 {
    grid-column: span 12;
  }

  .form-item-wrapper.col-span-6 {
    grid-column: span 6;
  }

  .form-item-wrapper.col-span-4 {
    grid-column: span 4;
  }

  .form-item-wrapper.col-span-8 {
    grid-column: span 8;
  }

  .form-item-wrapper.col-span-3 {
    grid-column: span 3;
  }

  .form-item-wrapper.col-span-9 {
    grid-column: span 9;
  }

  .form-actions {
    display: flex;
    justify-content: center;
    padding-top: 24px;
    border-top: 1px solid var(--color-border-2);
  }

  .upload-placeholder {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    width: 100px;
    height: 100px;
    color: var(--color-text-3);
  }

  /* 响应式调整 */
  @media (max-width: 768px) {
    .form-grid {
      grid-template-columns: 1fr;
    }

    .form-item-wrapper {
      grid-column: span 1 !important;
    }
  }

  /* 平板模式下的调整 */
  .preview-tablet .form-grid {
    grid-template-columns: repeat(8, 1fr);
  }

  .preview-tablet .form-item-wrapper.col-span-12 {
    grid-column: span 8;
  }

  .preview-tablet .form-item-wrapper.col-span-6 {
    grid-column: span 4;
  }

  .preview-tablet .form-item-wrapper.col-span-4 {
    grid-column: span 3;
  }

  .preview-tablet .form-item-wrapper.col-span-8 {
    grid-column: span 6;
  }

  .preview-tablet .form-item-wrapper.col-span-3 {
    grid-column: span 2;
  }

  .preview-tablet .form-item-wrapper.col-span-9 {
    grid-column: span 6;
  }

  /* 手机模式下的调整 */
  .preview-mobile .form-grid {
    grid-template-columns: 1fr;
    gap: 12px;
  }

  .preview-mobile .form-item-wrapper {
    grid-column: span 1 !important;
  }

  .preview-mobile .form-preview {
    padding: 16px;
  }
</style>
