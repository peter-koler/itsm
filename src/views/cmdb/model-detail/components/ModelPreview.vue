<template>
  <div class="model-preview">
    <div class="preview-header">
      <h3>模型预览</h3>
      <div class="header-actions">
        <a-button type="outline" @click="resetForm">
          <icon-refresh />
          重置
        </a-button>
        <a-button type="primary" @click="validateForm">
          <icon-check />
          验证表单
        </a-button>
      </div>
    </div>

    <div class="preview-content">
      <div class="preview-form">
        <a-form
          ref="previewFormRef"
          :model="previewData"
          layout="vertical"
          :rules="formRules"
        >
          <!-- 渲染分组 -->
          <template v-for="group in groupedAttributes" :key="group.id">
            <div class="attribute-group">
              <div class="group-header">
                <h4>{{ group.name }}</h4>
                <div v-if="group.description" class="group-description">
                  {{ group.description }}
                </div>
              </div>

              <div class="group-content">
                <a-row :gutter="16">
                  <template
                    v-for="attribute in group.attributes"
                    :key="attribute.id"
                  >
                    <a-col
                      v-show="
                        !attribute.hidden && isAttributeVisible(attribute)
                      "
                      :span="getColSpan(attribute.layout)"
                    >
                      <a-form-item
                        :field="attribute.code"
                        :label="attribute.name"
                        :required="attribute.required"
                        :validate-status="getValidateStatus(attribute.code)"
                        :help="getValidateMessage(attribute.code) || attribute.description"
                      >
                        <!-- 单行文本 -->
                        <a-input
                          v-if="attribute.type === 'text'"
                          v-model="previewData[attribute.code]"
                          :placeholder="attribute.config?.placeholder"
                          :max-length="attribute.config?.maxLength"
                          :disabled="attribute.disabled"
                          @input="handleFieldChange(attribute)"
                        />

                        <!-- 多行文本 -->
                        <a-textarea
                          v-else-if="attribute.type === 'textarea'"
                          v-model="previewData[attribute.code]"
                          :placeholder="attribute.config?.placeholder"
                          :rows="attribute.config?.rows || 3"
                          :max-length="attribute.config?.maxLength"
                          :disabled="attribute.disabled"
                          @input="handleFieldChange(attribute)"
                        />

                        <!-- 数字 -->
                        <a-input-number
                          v-else-if="attribute.type === 'number'"
                          v-model="previewData[attribute.code]"
                          :placeholder="attribute.config?.placeholder"
                          :min="attribute.config?.min"
                          :max="attribute.config?.max"
                          :precision="attribute.config?.precision"
                          :step="attribute.config?.step"
                          :disabled="attribute.disabled"
                          @change="handleFieldChange(attribute)"
                        />

                        <!-- 数字范围 -->
                        <div
                          v-else-if="attribute.type === 'number-range'"
                          class="number-range"
                        >
                          <a-input-number
                            v-model="previewData[attribute.code + '_min']"
                            :placeholder="'最小值'"
                            :min="attribute.config?.min"
                            :max="attribute.config?.max"
                            :disabled="attribute.disabled"
                            @change="handleFieldChange(attribute)"
                          />
                          <span class="range-separator">-</span>
                          <a-input-number
                            v-model="previewData[attribute.code + '_max']"
                            :placeholder="'最大值'"
                            :min="attribute.config?.min"
                            :max="attribute.config?.max"
                            :disabled="attribute.disabled"
                            @change="handleFieldChange(attribute)"
                          />
                        </div>

                        <!-- 下拉选择 -->
                        <a-select
                          v-else-if="attribute.type === 'select'"
                          v-model="previewData[attribute.code]"
                          :placeholder="attribute.config?.placeholder"
                          :multiple="attribute.config?.multiple"
                          :disabled="attribute.disabled"
                          @change="handleFieldChange(attribute)"
                        >
                          <a-option
                            v-for="option in getSelectOptions(attribute)"
                            :key="option.value"
                            :value="option.value"
                          >
                            {{ option.label }}
                          </a-option>
                        </a-select>

                        <!-- 单选 -->
                        <a-radio-group
                          v-else-if="attribute.type === 'radio'"
                          v-model="previewData[attribute.code]"
                          :disabled="attribute.disabled"
                          @change="handleFieldChange(attribute)"
                        >
                          <a-radio
                            v-for="option in getSelectOptions(attribute)"
                            :key="option.value"
                            :value="option.value"
                          >
                            {{ option.label }}
                          </a-radio>
                        </a-radio-group>

                        <!-- 多选 -->
                        <a-checkbox-group
                          v-else-if="attribute.type === 'checkbox'"
                          v-model="previewData[attribute.code]"
                          :disabled="attribute.disabled"
                          @change="handleFieldChange(attribute)"
                        >
                          <a-checkbox
                            v-for="option in getSelectOptions(attribute)"
                            :key="option.value"
                            :value="option.value"
                          >
                            {{ option.label }}
                          </a-checkbox>
                        </a-checkbox-group>

                        <!-- 开关 -->
                        <a-switch
                          v-else-if="attribute.type === 'switch'"
                          v-model="previewData[attribute.code]"
                          :checked-text="attribute.config?.checkedText"
                          :unchecked-text="attribute.config?.uncheckedText"
                          :disabled="attribute.disabled"
                          @change="handleFieldChange(attribute)"
                        />

                        <!-- 日期 -->
                        <a-date-picker
                          v-else-if="attribute.type === 'date'"
                          v-model="previewData[attribute.code]"
                          :placeholder="attribute.config?.placeholder"
                          :format="attribute.config?.format"
                          :disabled="attribute.disabled"
                          @change="handleFieldChange(attribute)"
                        />

                        <!-- 日期时间 -->
                        <a-date-picker
                          v-else-if="attribute.type === 'datetime'"
                          v-model="previewData[attribute.code]"
                          :placeholder="attribute.config?.placeholder"
                          :format="attribute.config?.format"
                          show-time
                          :disabled="attribute.disabled"
                          @change="handleFieldChange(attribute)"
                        />

                        <!-- 人员选择 -->
                        <a-select
                          v-else-if="attribute.type === 'user'"
                          v-model="previewData[attribute.code]"
                          :placeholder="attribute.config?.placeholder"
                          :multiple="attribute.config?.multiple"
                          :disabled="attribute.disabled"
                          @change="handleFieldChange(attribute)"
                        >
                          <a-option
                            v-for="user in mockUsers"
                            :key="user.id"
                            :value="user.id"
                          >
                            <div class="user-option">
                              <a-avatar :size="20">{{
                                user.name.charAt(0)
                              }}</a-avatar>
                              <span>{{ user.name }}</span>
                              <span class="user-dept"
                                >({{ user.department }})</span
                              >
                            </div>
                          </a-option>
                        </a-select>

                        <!-- 引用 -->
                        <a-select
                          v-else-if="attribute.type === 'reference'"
                          v-model="previewData[attribute.code]"
                          :placeholder="attribute.config?.placeholder"
                          :multiple="attribute.config?.multiple"
                          :disabled="attribute.disabled"
                          @change="handleFieldChange(attribute)"
                        >
                          <a-option
                            v-for="item in getMockReferenceData(attribute)"
                            :key="item.id"
                            :value="item.id"
                          >
                            {{ item.name }}
                          </a-option>
                        </a-select>

                        <!-- 图片上传 -->
                        <a-upload
                          v-else-if="attribute.type === 'image'"
                          v-model:file-list="previewData[attribute.code]"
                          :limit="attribute.config?.limit || 1"
                          :accept="'image/*'"
                          :disabled="attribute.disabled"
                          list-type="picture-card"
                          @change="handleFieldChange(attribute)"
                        />

                        <!-- 文件上传 -->
                        <a-upload
                          v-else-if="attribute.type === 'file'"
                          v-model:file-list="previewData[attribute.code]"
                          :limit="attribute.config?.limit || 5"
                          :accept="attribute.config?.accept?.join(',')"
                          :disabled="attribute.disabled"
                          @change="handleFieldChange(attribute)"
                        />

                        <!-- 未知类型 -->
                        <div v-else class="unknown-type">
                          <a-alert
                            type="warning"
                            :message="`未知的属性类型: ${attribute.type}`"
                          />
                        </div>

                        <!-- 实时校验结果 -->
                        <div
                          v-if="validationResults[attribute.code]"
                          class="validation-result"
                        >
                          <div
                            v-if="
                              validationResults[attribute.code].status ===
                              'success'
                            "
                            class="validation-success"
                          >
                            <icon-check-circle />
                            {{ validationResults[attribute.code].message }}
                          </div>
                          <div
                            v-else-if="
                              validationResults[attribute.code].status ===
                              'error'
                            "
                            class="validation-error"
                          >
                            <icon-close-circle />
                            {{ validationResults[attribute.code].message }}
                          </div>
                          <div
                            v-else-if="
                              validationResults[attribute.code].status ===
                              'warning'
                            "
                            class="validation-warning"
                          >
                            <icon-exclamation-circle />
                            {{ validationResults[attribute.code].message }}
                          </div>
                        </div>
                      </a-form-item>
                    </a-col>
                  </template>
                </a-row>
              </div>
            </div>
          </template>

          <!-- 无分组的属性 -->
          <div v-if="ungroupedAttributes.length > 0" class="attribute-group">
            <div class="group-header">
              <h4>其他属性</h4>
            </div>
            <div class="group-content">
              <a-row :gutter="16">
                <template
                  v-for="attribute in ungroupedAttributes"
                  :key="attribute.id"
                >
                  <a-col
                    v-show="!attribute.hidden && isAttributeVisible(attribute)"
                    :span="getColSpan(attribute.layout)"
                  >
                    <!-- 这里重复上面的属性渲染逻辑 -->
                    <!-- 为了简化，这里省略具体实现 -->
                  </a-col>
                </template>
              </a-row>
            </div>
          </div>
        </a-form>
      </div>

      <!-- 预览数据展示 -->
      <div class="preview-data">
        <h4>当前数据</h4>
        <a-textarea
          :model-value="JSON.stringify(previewData, null, 2)"
          :rows="20"
          readonly
          class="data-display"
        />
      </div>
    </div>

    <!-- 验证结果弹窗 -->
    <a-modal
      v-model:visible="validationModalVisible"
      title="表单验证结果"
      width="600px"
      :footer="false"
    >
      <div class="validation-results">
        <div v-if="allValidationPassed" class="validation-success-all">
          <icon-check-circle />
          <h3>验证通过</h3>
          <p>所有属性都符合配置要求</p>
        </div>
        <div v-else>
          <h4>验证失败项目：</h4>
          <div
            v-for="(result, field) in validationResults"
            :key="field"
            class="validation-item"
          >
            <div v-if="result.status === 'error'" class="validation-error">
              <icon-close-circle />
              <span class="field-name">{{ getFieldName(field) }}:</span>
              <span>{{ result.message }}</span>
            </div>
          </div>
        </div>
      </div>
    </a-modal>
  </div>
</template>

<script setup lang="ts">
  import { ref, reactive, computed, watch } from 'vue';

  interface Props {
    attributes: any[];
    groups: any[];
  }

  const props = defineProps<Props>();

  // 响应式数据
  const previewData = reactive({});
  const validationResults = reactive({});
  const validationModalVisible = ref(false);
  const previewFormRef = ref();

  // 模拟数据
  const mockUsers = ref([
    { id: '1', name: '张三', department: 'IT部门' },
    { id: '2', name: '李四', department: '人事部门' },
    { id: '3', name: '王五', department: '财务部门' },
  ]);

  // 计算属性
  const groupedAttributes = computed(() => {
    return props.groups.map((group) => ({
      ...group,
      attributes: props.attributes.filter((attr) => attr.groupId === group.id),
    }));
  });

  const ungroupedAttributes = computed(() => {
    return props.attributes.filter((attr) => !attr.groupId);
  });

  const formRules = computed(() => {
    const rules = {};
    props.attributes.forEach((attr) => {
      if (attr.required) {
        rules[attr.code] = [{ required: true, message: `请输入${attr.name}` }];
      }
    });
    return rules;
  });

  const allValidationPassed = computed(() => {
    return Object.values(validationResults).every(
      (result) => result.status !== 'error'
    );
  });

  // 方法
  const getColSpan = (layout: string) => {
    const spanMap = {
      '1-4': 6,
      '1-3': 8,
      '1-2': 12,
      '1-1': 24,
    };
    return spanMap[layout] || 12;
  };

  const validateField = (attribute: any) => {
    const value = previewData[attribute.code];
    const config = attribute.config || {};

    // 清除之前的验证结果
    delete validationResults[attribute.code];

    // 必填校验
    if (attribute.required && (!value || value === '')) {
      validationResults[attribute.code] = {
        status: 'error',
        message: `${attribute.name}是必填项`,
      };
      return;
    }

    // 类型特定校验
    if (value) {
      switch (attribute.type) {
        case 'text':
        case 'textarea':
          if (config.maxLength && value.length > config.maxLength) {
            validationResults[attribute.code] = {
              status: 'error',
              message: `${attribute.name}长度不能超过${config.maxLength}个字符`,
            };
            return;
          }

          // 正则校验
          if (config.validationRule) {
            const patterns = {
              email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
              phone: /^1[3-9]\d{9}$/,
              url: /^https?:\/\/.+/,
              ip: /^(\d{1,3}\.){3}\d{1,3}$/,
            };

            const pattern =
              patterns[config.validationRule] ||
              (config.customPattern ? new RegExp(config.customPattern) : null);

            if (pattern && !pattern.test(value)) {
              validationResults[attribute.code] = {
                status: 'error',
                message: `${attribute.name}格式不正确`,
              };
              return;
            }
          }
          break;

        case 'number':
          if (config.min !== null && value < config.min) {
            validationResults[attribute.code] = {
              status: 'error',
              message: `${attribute.name}不能小于${config.min}`,
            };
            return;
          }
          if (config.max !== null && value > config.max) {
            validationResults[attribute.code] = {
              status: 'error',
              message: `${attribute.name}不能大于${config.max}`,
            };
            return;
          }
          break;
      }
    }

    // 唯一性校验（模拟）
    if (config.unique && value) {
      validationResults[attribute.code] = {
        status: 'success',
        message: '值可用',
      };
    }
  };

  const isAttributeVisible = (attribute: any) => {
    if (!attribute.config?.conditional) return true;
    
    // 简单的条件显示逻辑
    try {
      // 这里应该实现更复杂的条件解析
      // 为了演示，简化处理
      return true;
    } catch {
      return true;
    }
  };

  const getSelectOptions = (attribute: any) => {
    if (attribute.config?.dataSource === 'manual') {
      return attribute.config.options || [];
    }
    // 其他数据源的处理
    return [];
  };

  const getMockReferenceData = () => {
    // 根据目标模型返回模拟数据
    return [
      { id: '1', name: '服务器-001' },
      { id: '2', name: '服务器-002' },
      { id: '3', name: '数据库-001' },
    ];
  };

  const handleFieldChange = (attribute: any) => {
    // 实时校验
    validateField(attribute);
  };

  const validateForm = async () => {
    // 验证所有字段
    props.attributes.forEach((attr) => {
      validateField(attr);
    });

    validationModalVisible.value = true;
  };

  const resetForm = () => {
    // 重置表单数据
    Object.keys(previewData).forEach((key) => {
      delete previewData[key];
    });

    // 清除验证结果
    Object.keys(validationResults).forEach((key) => {
      delete validationResults[key];
    });

    // 设置默认值
    props.attributes.forEach((attr) => {
      if (attr.config?.defaultValue) {
        previewData[attr.code] = attr.config.defaultValue;
      }
    });
  };

  const getValidateStatus = (field: string) => {
    const result = validationResults[field];
    if (!result) return '';
    return result.status === 'error' ? 'error' : '';
  };

  const getValidateMessage = (field: string) => {
    const result = validationResults[field];
    if (!result || result.status !== 'error') return '';
    return result.message;
  };

  const getFieldName = (field: string) => {
    const attr = props.attributes.find((a) => a.code === field);
    return attr?.name || field;
  };

  // 初始化
  const initPreviewData = () => {
    props.attributes.forEach((attr) => {
      if (attr.config?.defaultValue) {
        previewData[attr.code] = attr.config.defaultValue;
      } else {
        // 根据类型设置默认值
        switch (attr.type) {
          case 'checkbox':
            previewData[attr.code] = [];
            break;
          case 'switch':
            previewData[attr.code] = false;
            break;
          case 'image':
          case 'file':
            previewData[attr.code] = [];
            break;
          default:
            previewData[attr.code] = '';
        }
      }
    });
  };

  // 监听属性变化
  watch(
    () => props.attributes,
    () => {
      initPreviewData();
    },
    { immediate: true, deep: true }
  );
</script>

<style lang="less" scoped>
  .model-preview {
    height: 100%;
    display: flex;
    flex-direction: column;
  }

  .preview-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 20px;
    border-bottom: 1px solid #e5e6eb;

    h3 {
      margin: 0;
      font-size: 16px;
      font-weight: 600;
      color: #1d2129;
    }

    .header-actions {
      display: flex;
      gap: 12px;
    }
  }

  .preview-content {
    flex: 1;
    display: flex;
    overflow: hidden;
  }

  .preview-form {
    flex: 1;
    padding: 20px;
    overflow-y: auto;
  }

  .preview-data {
    width: 300px;
    padding: 20px;
    border-left: 1px solid #e5e6eb;
    background: #f7f8fa;

    h4 {
      margin: 0 0 16px 0;
      font-size: 14px;
      font-weight: 600;
      color: #1d2129;
    }

    .data-display {
      font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
      font-size: 12px;
    }
  }

  .attribute-group {
    margin-bottom: 32px;

    .group-header {
      margin-bottom: 16px;

      h4 {
        margin: 0 0 4px 0;
        font-size: 16px;
        font-weight: 600;
        color: #1d2129;
      }

      .group-description {
        font-size: 13px;
        color: #86909c;
      }
    }

    .group-content {
      padding: 20px;
      background: #fff;
      border: 1px solid #e5e6eb;
      border-radius: 6px;
    }
  }

  .number-range {
    display: flex;
    align-items: center;
    gap: 8px;

    .range-separator {
      color: #86909c;
    }
  }

  .user-option {
    display: flex;
    align-items: center;
    gap: 8px;

    .user-dept {
      color: #86909c;
      font-size: 12px;
    }
  }

  .validation-result {
    margin-top: 8px;
    font-size: 12px;

    .validation-success {
      display: flex;
      align-items: center;
      gap: 4px;
      color: #00b42a;
    }

    .validation-error {
      display: flex;
      align-items: center;
      gap: 4px;
      color: #f53f3f;
    }

    .validation-warning {
      display: flex;
      align-items: center;
      gap: 4px;
      color: #ff7d00;
    }
  }

  .validation-results {
    .validation-success-all {
      text-align: center;
      padding: 40px 20px;
      color: #00b42a;

      h3 {
        margin: 16px 0 8px 0;
        font-size: 18px;
      }

      p {
        margin: 0;
        color: #86909c;
      }
    }

    .validation-item {
      margin-bottom: 12px;

      .validation-error {
        display: flex;
        align-items: center;
        gap: 8px;
        color: #f53f3f;

        .field-name {
          font-weight: 500;
        }
      }
    }
  }

  .unknown-type {
    :deep(.arco-alert) {
      margin: 0;
    }
  }

  :deep(.arco-form-item) {
    margin-bottom: 20px;
  }

  :deep(.arco-form-item-label) {
    font-weight: 500;
    color: #4e5969;
  }
</style>
