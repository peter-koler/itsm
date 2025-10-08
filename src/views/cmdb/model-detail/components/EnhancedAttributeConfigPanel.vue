<template>
  <div class="enhanced-attribute-config-panel">
    <div class="panel-header">
      <h4>属性配置</h4>
      <a-button size="small" type="text" @click="$emit('close')">
        <icon-close />
      </a-button>
    </div>

    <div class="panel-content">
      <a-form :model="formData" layout="vertical" @submit="handleSubmit">
        <!-- 基本配置 -->
        <div class="config-section">
          <h5>基本配置</h5>

          <a-form-item
            field="name"
            label="属性名称"
            :rules="[{ required: true, message: '请输入属性名称' }]"
          >
            <a-input
              v-model="formData.name"
              placeholder="请输入属性名称"
              @input="handleRealTimeUpdate"
            />
          </a-form-item>

          <a-form-item
            field="code"
            label="属性标识"
            :rules="[{ required: true, message: '请输入属性标识' }]"
          >
            <a-input-group>
              <a-input
                v-model="formData.code"
                placeholder="自动生成或手动输入"
                @input="handleCodeInput"
              />
              <a-button type="outline" @click="generateUniqueCode">
                <icon-refresh />
                生成
              </a-button>
            </a-input-group>
            <template #extra>
              <div class="form-extra">
                用于API和数据存储的唯一标识，必填且不可重复
                <span v-if="codeValidation.checking" class="checking"
                  >检查中...</span
                >
                <span
                  v-else-if="codeValidation.isValid === false"
                  class="error"
                >
                  <icon-close-circle />
                  标识已存在
                </span>
                <span
                  v-else-if="codeValidation.isValid === true"
                  class="success"
                >
                  <icon-check-circle />
                  标识可用
                </span>
              </div>
            </template>
          </a-form-item>

          <a-form-item field="type" label="属性类型">
            <a-select v-model="formData.type" disabled>
              <a-option :value="formData.type">{{
                getTypeLabel(formData.type)
              }}</a-option>
            </a-select>
            <template #extra>
              <div class="form-extra"> 属性类型创建后不可修改 </div>
            </template>
          </a-form-item>

          <a-form-item field="required" label="是否必填">
            <a-switch
              v-model="formData.required"
              @change="handleRealTimeUpdate"
            />
          </a-form-item>

          <a-form-item field="description" label="属性描述">
            <a-textarea
              v-model="formData.description"
              placeholder="请输入属性描述"
              :rows="2"
              @input="handleRealTimeUpdate"
            />
          </a-form-item>
        </div>

        <!-- 显示配置 -->
        <div class="config-section">
          <h5>显示配置</h5>

          <a-form-item field="layout" label="布局比例">
            <a-select v-model="formData.layout" @change="handleRealTimeUpdate">
              <a-option value="1/4">1/4 (25%)</a-option>
              <a-option value="1/3">1/3 (33%)</a-option>
              <a-option value="1/2">1/2 (50%)</a-option>
              <a-option value="1/1">1/1 (100%)</a-option>
            </a-select>
          </a-form-item>

          <a-form-item field="order" label="显示顺序">
            <a-input-number
              v-model="formData.order"
              :min="0"
              :max="999"
              @change="handleRealTimeUpdate"
            />
          </a-form-item>

          <a-form-item field="hidden" label="默认隐藏">
            <a-switch
              v-model="formData.hidden"
              @change="handleRealTimeUpdate"
            />
            <template #extra>
              <div class="form-extra"> 在表单中默认隐藏此属性 </div>
            </template>
          </a-form-item>
        </div>

        <!-- 控件特定配置 -->
        <div class="config-section">
          <h5>控件配置</h5>

          <!-- 文本类控件 -->
          <template v-if="['text', 'textarea'].includes(formData.type)">
            <a-form-item field="config.placeholder" label="占位符">
              <a-input
                v-model="formData.config.placeholder"
                placeholder="请输入占位符文本"
                @input="handleRealTimeUpdate"
              />
            </a-form-item>

            <a-form-item field="config.defaultValue" label="默认值">
              <a-input
                v-model="formData.config.defaultValue"
                placeholder="请输入默认值"
                @input="handleRealTimeUpdate"
              />
            </a-form-item>

            <a-form-item
              v-if="formData.type === 'textarea'"
              field="config.rows"
              label="显示行数"
            >
              <a-input-number
                v-model="formData.config.rows"
                :min="1"
                :max="10"
                @change="handleRealTimeUpdate"
              />
            </a-form-item>

            <a-form-item field="config.maxLength" label="最大长度">
              <a-input-number
                v-model="formData.config.maxLength"
                :min="1"
                :max="10000"
                @change="handleRealTimeUpdate"
              />
            </a-form-item>

            <!-- 校验规则配置 -->
            <a-form-item field="config.validationRuleId" label="校验规则">
              <a-select
                v-model="formData.config.validationRuleId"
                placeholder="选择校验规则"
                allow-clear
                @change="handleRealTimeUpdate"
              >
                <a-option
                  v-for="rule in validationRules"
                  :key="rule.id"
                  :value="rule.id"
                >
                  {{ rule.name }} - {{ rule.description }}
                </a-option>
              </a-select>
              <template #extra>
                <div class="form-extra">
                  选择正则表达式校验规则，支持实时校验
                  <a-button
                    size="mini"
                    type="text"
                    @click="showValidationRuleManager = true"
                  >
                    管理规则
                  </a-button>
                </div>
              </template>
            </a-form-item>

            <!-- 校验规则预览 -->
            <div v-if="selectedValidationRule" class="validation-preview">
              <div class="preview-header">
                <icon-info-circle />
                校验规则预览
              </div>
              <div class="preview-content">
                <p
                  ><strong>规则名称:</strong>
                  {{ selectedValidationRule.name }}</p
                >
                <p
                  ><strong>正则表达式:</strong>
                  <code>{{ selectedValidationRule.pattern }}</code></p
                >
                <p
                  ><strong>错误提示:</strong>
                  {{ selectedValidationRule.errorMessage }}</p
                >
                <div class="test-input">
                  <a-input
                    v-model="testValue"
                    placeholder="输入测试文本"
                    @input="testValidationRule"
                  />
                  <div
                    v-if="testResult"
                    class="test-result"
                    :class="{
                      success: testResult.isValid,
                      error: !testResult.isValid,
                    }"
                  >
                    <icon-check-circle v-if="testResult.isValid" />
                    <icon-close-circle v-else />
                    {{ testResult.message }}
                  </div>
                </div>
              </div>
            </div>
          </template>

          <!-- 选择类控件 -->
          <template
            v-if="['select', 'radio', 'checkbox'].includes(formData.type)"
          >
            <a-form-item field="config.placeholder" label="占位符">
              <a-input
                v-model="formData.config.placeholder"
                placeholder="请输入占位符文本"
                @input="handleRealTimeUpdate"
              />
            </a-form-item>

            <!-- 数据字典绑定 -->
            <a-form-item field="config.dictionaryId" label="数据字典">
              <a-select
                v-model="formData.config.dictionaryId"
                placeholder="选择数据字典"
                allow-clear
                @change="handleDictionaryChange"
              >
                <a-option
                  v-for="dict in dictionaries"
                  :key="dict.id"
                  :value="dict.id"
                >
                  {{ dict.name }} - {{ dict.description }}
                </a-option>
              </a-select>
              <template #extra>
                <div class="form-extra">
                  绑定数据字典后，选项将自动从字典中获取
                  <a-button
                    size="mini"
                    type="text"
                    @click="showDictionaryManager = true"
                  >
                    管理字典
                  </a-button>
                </div>
              </template>
            </a-form-item>

            <!-- 手动配置选项 -->
            <a-form-item
              v-if="!formData.config.dictionaryId"
              field="config.options"
              label="选项配置"
            >
              <div class="options-config">
                <div
                  v-for="(option, index) in formData.config.options"
                  :key="index"
                  class="option-item"
                >
                  <a-input
                    v-model="option.label"
                    placeholder="显示文本"
                    @input="handleRealTimeUpdate"
                  />
                  <a-input
                    v-model="option.value"
                    placeholder="选项值"
                    @input="handleRealTimeUpdate"
                  />
                  <a-button
                    size="mini"
                    type="text"
                    status="danger"
                    @click="removeOption(index)"
                  >
                    <icon-delete />
                  </a-button>
                </div>
                <a-button size="small" type="dashed" @click="addOption">
                  <icon-plus />
                  添加选项
                </a-button>
              </div>
            </a-form-item>

            <!-- 多选配置 -->
            <a-form-item
              v-if="formData.type === 'select'"
              field="config.multiple"
              label="允许多选"
            >
              <a-switch
                v-model="formData.config.multiple"
                @change="handleRealTimeUpdate"
              />
            </a-form-item>
          </template>

          <!-- 数字类控件 -->
          <template v-if="formData.type === 'number'">
            <a-form-item field="config.placeholder" label="占位符">
              <a-input
                v-model="formData.config.placeholder"
                placeholder="请输入占位符文本"
                @input="handleRealTimeUpdate"
              />
            </a-form-item>

            <a-form-item field="config.min" label="最小值">
              <a-input-number
                v-model="formData.config.min"
                @change="handleRealTimeUpdate"
              />
            </a-form-item>

            <a-form-item field="config.max" label="最大值">
              <a-input-number
                v-model="formData.config.max"
                @change="handleRealTimeUpdate"
              />
            </a-form-item>

            <a-form-item field="config.step" label="步长">
              <a-input-number
                v-model="formData.config.step"
                :min="0.01"
                :precision="2"
                @change="handleRealTimeUpdate"
              />
            </a-form-item>

            <a-form-item field="config.precision" label="小数位数">
              <a-input-number
                v-model="formData.config.precision"
                :min="0"
                :max="10"
                @change="handleRealTimeUpdate"
              />
            </a-form-item>
          </template>

          <!-- 日期类控件 -->
          <template v-if="['date', 'datetime'].includes(formData.type)">
            <a-form-item field="config.placeholder" label="占位符">
              <a-input
                v-model="formData.config.placeholder"
                placeholder="请输入占位符文本"
                @input="handleRealTimeUpdate"
              />
            </a-form-item>

            <a-form-item field="config.format" label="日期格式">
              <a-select
                v-model="formData.config.format"
                @change="handleRealTimeUpdate"
              >
                <a-option value="YYYY-MM-DD">YYYY-MM-DD</a-option>
                <a-option value="YYYY/MM/DD">YYYY/MM/DD</a-option>
                <a-option value="DD/MM/YYYY">DD/MM/YYYY</a-option>
                <a-option
                  v-if="formData.type === 'datetime'"
                  value="YYYY-MM-DD HH:mm:ss"
                  >YYYY-MM-DD HH:mm:ss</a-option
                >
                <a-option
                  v-if="formData.type === 'datetime'"
                  value="YYYY-MM-DD HH:mm"
                  >YYYY-MM-DD HH:mm</a-option
                >
              </a-select>
            </a-form-item>

            <a-form-item
              v-if="formData.type === 'datetime'"
              field="config.showTime"
              label="显示时间"
            >
              <a-switch
                v-model="formData.config.showTime"
                @change="handleRealTimeUpdate"
              />
            </a-form-item>
          </template>

          <!-- 文件上传控件 -->
          <template v-if="formData.type === 'upload'">
            <a-form-item field="config.limit" label="文件数量限制">
              <a-input-number
                v-model="formData.config.limit"
                :min="1"
                :max="20"
                @change="handleRealTimeUpdate"
              />
            </a-form-item>

            <a-form-item field="config.maxSize" label="文件大小限制(MB)">
              <a-input-number
                v-model="formData.config.maxSize"
                :min="1"
                :max="100"
                @change="handleRealTimeUpdate"
              />
            </a-form-item>

            <a-form-item field="config.accept" label="允许的文件类型">
              <a-select
                v-model="formData.config.accept"
                multiple
                @change="handleRealTimeUpdate"
              >
                <a-option value="image/*">图片</a-option>
                <a-option value="application/pdf">PDF</a-option>
                <a-option value="application/msword">Word</a-option>
                <a-option value="application/vnd.ms-excel">Excel</a-option>
                <a-option value="text/*">文本</a-option>
                <a-option value="*">所有文件</a-option>
              </a-select>
            </a-form-item>
          </template>

          <!-- 关联引用控件 -->
          <template v-if="formData.type === 'reference'">
            <a-form-item field="config.targetModel" label="目标模型">
              <a-select
                v-model="formData.config.targetModel"
                placeholder="选择关联的模型"
                @change="handleRealTimeUpdate"
              >
                <a-option
                  v-for="model in availableModels"
                  :key="model.id"
                  :value="model.id"
                >
                  {{ model.name }}
                </a-option>
              </a-select>
            </a-form-item>

            <a-form-item field="config.displayField" label="显示字段">
              <a-select
                v-model="formData.config.displayField"
                placeholder="选择显示的字段"
                @change="handleRealTimeUpdate"
              >
                <a-option
                  v-for="field in targetModelFields"
                  :key="field.code"
                  :value="field.code"
                >
                  {{ field.name }}
                </a-option>
              </a-select>
            </a-form-item>

            <a-form-item field="config.multiple" label="允许多选">
              <a-switch
                v-model="formData.config.multiple"
                @change="handleRealTimeUpdate"
              />
            </a-form-item>
          </template>

          <!-- 开关控件 -->
          <template v-if="formData.type === 'switch'">
            <a-form-item field="config.checkedText" label="选中时文本">
              <a-input
                v-model="formData.config.checkedText"
                placeholder="是"
                @input="handleRealTimeUpdate"
              />
            </a-form-item>

            <a-form-item field="config.uncheckedText" label="未选中时文本">
              <a-input
                v-model="formData.config.uncheckedText"
                placeholder="否"
                @input="handleRealTimeUpdate"
              />
            </a-form-item>
          </template>
        </div>

        <!-- 高级配置 -->
        <div class="config-section">
          <h5>高级配置</h5>

          <a-form-item field="config.unique" label="唯一性约束">
            <a-switch
              v-model="formData.config.unique"
              @change="handleRealTimeUpdate"
            />
            <template #extra>
              <div class="form-extra">
                启用后，该属性的值在整个模型中必须唯一
              </div>
            </template>
          </a-form-item>

          <a-form-item field="config.conditional" label="条件显示">
            <a-switch
              v-model="formData.config.conditional"
              @change="handleConditionalChange"
            />
            <template #extra>
              <div class="form-extra"> 根据其他字段的值决定是否显示此属性 </div>
            </template>
          </a-form-item>

          <!-- 条件规则配置 -->
          <a-form-item
            v-if="formData.config.conditional"
            field="config.conditionRule"
            label="显示条件"
          >
            <a-textarea
              v-model="formData.config.conditionRule"
              placeholder="例如: field1 == 'value1' && field2 > 10"
              :rows="3"
              @input="handleRealTimeUpdate"
            />
            <template #extra>
              <div class="form-extra">
                使用JavaScript表达式语法，支持 ==, !=, &gt;, &lt;, &gt;=, &lt;=,
                &amp;&amp;, || 等操作符
              </div>
            </template>
          </a-form-item>
        </div>
      </a-form>
    </div>

    <!-- 校验规则管理对话框 -->
    <ValidationRuleManager
      v-model:visible="showValidationRuleManager"
      @rule-selected="handleValidationRuleSelected"
    />

    <!-- 数据字典管理对话框 -->
    <DictionaryManager
      v-model:visible="showDictionaryManager"
      @dictionary-selected="handleDictionarySelected"
    />
  </div>
</template>

<script setup lang="ts">
  import { ref, reactive, computed, watch, onMounted } from 'vue';
  import { useModelDesignerStore } from '@/store/modules/model-designer';
  import { useDictionaryStore } from '@/store/modules/dictionary';
  import { useValidationRuleStore } from '@/store/modules/validation-rule';
  import ValidationRuleManager from './ValidationRuleManager.vue';
  import DictionaryManager from './DictionaryManager.vue';

  // Props & Emits
  interface Props {
    attribute: any;
    availableFields: any[];
  }

  const props = defineProps<Props>();

  const emit = defineEmits<{
    update: [updates: any];
    close: [];
  }>();

  // Stores
  const designerStore = useModelDesignerStore();
  const dictionaryStore = useDictionaryStore();
  const validationRuleStore = useValidationRuleStore();

  // 响应式数据
  const formData = reactive({
    ...props.attribute,
    config: { ...props.attribute.config },
  });

  const codeValidation = reactive({
    checking: false,
    isValid: null as boolean | null,
  });

  const showValidationRuleManager = ref(false);
  const showDictionaryManager = ref(false);
  const testValue = ref('');
  const testResult = ref<{ isValid: boolean; message: string } | null>(null);

  let debounceTimer = 0;

  // 计算属性
  const dictionaries = computed(() => dictionaryStore.dictionaries);
  const validationRules = computed(() => validationRuleStore.validationRules);
  const availableModels = computed(() => designerStore.availableModels);

  const selectedValidationRule = computed(() => {
    if (!formData.config.validationRuleId) return null;
    return validationRules.value.find(
      (rule) => rule.id === formData.config.validationRuleId
    );
  });

  const targetModelFields = computed(() => {
    if (!formData.config.targetModel) return [];
    return designerStore.getModelFields(formData.config.targetModel);
  });

  // 方法
  const handleCodeInput = () => {
    if (!formData.code) {
      codeValidation.isValid = null;
      return;
    }

    codeValidation.checking = true;

    // 防抖检查
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(async () => {
      try {
        const isUnique = await designerStore.checkAttributeCodeUnique(
          formData.code,
          formData.id
        );
        codeValidation.isValid = isUnique;
      } catch (error) {
        console.error('检查属性标识唯一性失败:', error);
        codeValidation.isValid = false;
      } finally {
        codeValidation.checking = false;
      }
    }, 500);
  };

  const generateUniqueCode = () => {
    const timestamp = Date.now();
    const random = Math.random().toString(36).substr(2, 6);
    const baseName = formData.name
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '_')
      .replace(/_+/g, '_')
      .replace(/^_|_$/g, '');

    formData.code = `${baseName || 'attr'}_${timestamp}_${random}`;
    handleCodeInput();
  };

  const handleRealTimeUpdate = () => {
    emit('update', { ...formData });
  };

  const handleDictionaryChange = (dictionaryId: string) => {
    if (dictionaryId) {
      // 清空手动配置的选项
      formData.config.options = [];
    }
    handleRealTimeUpdate();
  };

  const handleConditionalChange = (enabled: boolean) => {
    if (!enabled) {
      formData.config.conditionRule = '';
    }
    handleRealTimeUpdate();
  };

  const addOption = () => {
    if (!formData.config.options) {
      formData.config.options = [];
    }
    formData.config.options.push({ label: '', value: '' });
    handleRealTimeUpdate();
  };

  const removeOption = (index: number) => {
    formData.config.options.splice(index, 1);
    handleRealTimeUpdate();
  };

  const testValidationRule = () => {
    if (!selectedValidationRule.value || !testValue.value) {
      testResult.value = null;
      return;
    }

    try {
      const regex = new RegExp(selectedValidationRule.value.pattern);
      const isValid = regex.test(testValue.value);

      testResult.value = {
        isValid,
        message: isValid
          ? selectedValidationRule.value.successMessage || '格式正确'
          : selectedValidationRule.value.errorMessage || '格式不正确',
      };
    } catch (error) {
      testResult.value = {
        isValid: false,
        message: '正则表达式格式错误',
      };
    }
  };

  const handleValidationRuleSelected = (rule: any) => {
    formData.config.validationRuleId = rule.id;
    handleRealTimeUpdate();
    showValidationRuleManager.value = false;
  };

  const handleDictionarySelected = (dictionary: any) => {
    formData.config.dictionaryId = dictionary.id;
    handleDictionaryChange(dictionary.id);
    showDictionaryManager.value = false;
  };

  const getTypeLabel = (type: string): string => {
    const typeMap: Record<string, string> = {
      text: '单行文本',
      textarea: '多行文本',
      number: '数字',
      select: '下拉选择',
      radio: '单选',
      checkbox: '多选',
      switch: '开关',
      date: '日期',
      datetime: '日期时间',
      upload: '文件上传',
      reference: '关联引用',
    };
    return typeMap[type] || type;
  };

  const handleSubmit = () => {
    // 表单提交处理
  };

  // 生命周期
  onMounted(() => {
    // 加载数据字典列表
    dictionaryStore.loadDictionaries();

    // 加载校验规则列表
    validationRuleStore.loadValidationRules();

    // 加载可用模型列表
    designerStore.loadAvailableModels();

    // 如果是新属性且没有code，自动生成
    if (!formData.code) {
      generateUniqueCode();
    }
  });

  // 监听属性变化
  watch(
    () => props.attribute,
    (newAttribute) => {
      Object.assign(formData, newAttribute);
      formData.config = { ...newAttribute.config };
    },
    { deep: true }
  );

  watch(
    () => formData.name,
    () => {
      // 如果code为空或者是自动生成的，根据name自动更新code
      if (!formData.code || formData.code.includes('attr_')) {
        generateUniqueCode();
      }
    }
  );
</script>

<style lang="less" scoped>
  .enhanced-attribute-config-panel {
    height: 100%;
    display: flex;
    flex-direction: column;

    .panel-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 16px 20px;
      border-bottom: 1px solid #e5e6eb;
      background: #fafafa;

      h4 {
        margin: 0;
        font-size: 16px;
        font-weight: 600;
      }
    }

    .panel-content {
      flex: 1;
      padding: 20px;
      overflow-y: auto;

      .config-section {
        margin-bottom: 32px;

        h5 {
          margin: 0 0 16px 0;
          font-size: 14px;
          font-weight: 600;
          color: #1d2129;
          border-bottom: 1px solid #e5e6eb;
          padding-bottom: 8px;
        }

        .form-extra {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 12px;
          color: #86909c;

          .checking {
            color: #165dff;
          }

          .success {
            color: #00b42a;
            display: flex;
            align-items: center;
            gap: 4px;
          }

          .error {
            color: #f53f3f;
            display: flex;
            align-items: center;
            gap: 4px;
          }
        }

        .validation-preview {
          margin-top: 16px;
          padding: 16px;
          border: 1px solid #e5e6eb;
          border-radius: 6px;
          background: #fafafa;

          .preview-header {
            display: flex;
            align-items: center;
            gap: 8px;
            margin-bottom: 12px;
            font-weight: 500;
            color: #1d2129;
          }

          .preview-content {
            p {
              margin: 8px 0;
              font-size: 13px;

              code {
                background: #f2f3f5;
                padding: 2px 6px;
                border-radius: 4px;
                font-family: 'Monaco', 'Consolas', monospace;
              }
            }

            .test-input {
              margin-top: 12px;

              .test-result {
                display: flex;
                align-items: center;
                gap: 4px;
                margin-top: 8px;
                font-size: 12px;

                &.success {
                  color: #00b42a;
                }

                &.error {
                  color: #f53f3f;
                }
              }
            }
          }
        }

        .options-config {
          .option-item {
            display: flex;
            gap: 8px;
            margin-bottom: 8px;
            align-items: center;
          }
        }
      }
    }
  }
</style>
