<template>
  <div class="attribute-config-panel">
    <div class="config-form">
      <a-form :model="formData" layout="vertical" @submit="handleSubmit">
        <!-- 基本配置 -->
        <div class="config-section">
          <h4>基本配置</h4>

          <a-form-item
            field="name"
            label="属性名称"
            :rules="[{ required: true, message: '请输入属性名称' }]"
          >
            <a-input
              v-model="formData.name"
              placeholder="请输入属性名称"
              @input="handleNameChange"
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
                @input="handleCodeChange"
              />
              <a-button type="outline" @click="generateCode">
                <icon-refresh />
                生成
              </a-button>
            </a-input-group>
            <template #extra>
              <div class="form-extra">
                用于API和数据存储的唯一标识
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
            <a-select
              v-model="formData.type"
              placeholder="选择属性类型"
              @change="handleTypeChange"
            >
              <a-optgroup label="基本类型">
                <a-option value="text">单行文本</a-option>
                <a-option value="textarea">多行文本</a-option>
                <a-option value="number">数字</a-option>
                <a-option value="number-range">数字范围</a-option>
              </a-optgroup>
              <a-optgroup label="选择类型">
                <a-option value="select">下拉选择</a-option>
                <a-option value="radio">单选</a-option>
                <a-option value="checkbox">多选</a-option>
                <a-option value="switch">开关</a-option>
              </a-optgroup>
              <a-optgroup label="日期时间">
                <a-option value="date">日期</a-option>
                <a-option value="datetime">日期时间</a-option>
              </a-optgroup>
              <a-optgroup label="特殊类型">
                <a-option value="user">人员</a-option>
                <a-option value="reference">引用</a-option>
                <a-option value="image">图片</a-option>
                <a-option value="file">附件</a-option>
              </a-optgroup>
            </a-select>
          </a-form-item>

          <a-form-item field="required" label="是否必填">
            <a-switch v-model="formData.required" @change="handleUpdate" />
          </a-form-item>

          <a-form-item field="description" label="属性描述">
            <a-textarea
              v-model="formData.description"
              placeholder="请输入属性描述"
              :rows="2"
              @input="handleUpdate"
            />
          </a-form-item>
        </div>

        <!-- 显示配置 -->
        <div class="config-section">
          <h4>显示配置</h4>

          <a-form-item field="layout" label="布局比例">
            <a-select v-model="formData.layout" @change="handleUpdate">
              <a-option value="1-4">1/4 (25%)</a-option>
              <a-option value="1-3">1/3 (33%)</a-option>
              <a-option value="1-2">1/2 (50%)</a-option>
              <a-option value="1-1">1/1 (100%)</a-option>
            </a-select>
          </a-form-item>

          <a-form-item field="order" label="显示顺序">
            <a-input-number
              v-model="formData.order"
              :min="0"
              :max="999"
              @change="handleUpdate"
            />
          </a-form-item>

          <a-form-item field="hidden" label="默认隐藏">
            <a-switch v-model="formData.hidden" @change="handleUpdate" />
            <template #extra>
              <div class="form-extra">在表单中默认隐藏此属性</div>
            </template>
          </a-form-item>
        </div>

        <!-- 控件特定配置 -->
        <div class="config-section">
          <h4>控件配置</h4>

          <!-- 文本类控件 -->
          <template v-if="['text', 'textarea'].includes(formData.type)">
            <a-form-item field="config.placeholder" label="占位符">
              <a-input
                v-model="formData.config.placeholder"
                placeholder="请输入占位符文本"
                @input="handleUpdate"
              />
            </a-form-item>

            <a-form-item field="config.defaultValue" label="默认值">
              <a-input
                v-model="formData.config.defaultValue"
                placeholder="请输入默认值"
                @input="handleUpdate"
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
                @change="handleUpdate"
              />
            </a-form-item>

            <a-form-item field="config.maxLength" label="最大长度">
              <a-input-number
                v-model="formData.config.maxLength"
                :min="1"
                :max="10000"
                @change="handleUpdate"
              />
            </a-form-item>

            <!-- 校验规则 -->
            <a-form-item field="config.validationRule" label="校验规则">
              <a-select
                v-model="formData.config.validationRule"
                placeholder="选择校验规则"
                allow-clear
                @change="handleUpdate"
              >
                <a-option value="email">邮箱格式</a-option>
                <a-option value="phone">手机号码</a-option>
                <a-option value="url">网址格式</a-option>
                <a-option value="ip">IP地址</a-option>
                <a-option value="custom">自定义正则</a-option>
              </a-select>
            </a-form-item>

            <a-form-item
              v-if="formData.config.validationRule === 'custom'"
              field="config.customPattern"
              label="自定义正则"
            >
              <a-input
                v-model="formData.config.customPattern"
                placeholder="请输入正则表达式"
                @input="handleUpdate"
              />
              <template #extra>
                <div class="form-extra">
                  例如：^[a-zA-Z0-9]+$ (只允许字母和数字)
                </div>
              </template>
            </a-form-item>
          </template>

          <!-- 选择类控件 -->
          <template
            v-if="['select', 'radio', 'checkbox'].includes(formData.type)"
          >
            <a-form-item field="config.placeholder" label="占位符">
              <a-input
                v-model="formData.config.placeholder"
                placeholder="请输入占位符文本"
                @input="handleUpdate"
              />
            </a-form-item>

            <!-- 数据来源 -->
            <a-form-item field="config.dataSource" label="数据来源">
              <a-radio-group
                v-model="formData.config.dataSource"
                @change="handleDataSourceChange"
              >
                <a-radio value="manual">手动配置</a-radio>
                <a-radio value="dictionary">数据字典</a-radio>
                <a-radio value="api">API接口</a-radio>
              </a-radio-group>
            </a-form-item>

            <!-- 手动配置选项 -->
            <a-form-item
              v-if="formData.config.dataSource === 'manual'"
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
                    @input="handleUpdate"
                  />
                  <a-input
                    v-model="option.value"
                    placeholder="选项值"
                    @input="handleUpdate"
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

            <!-- 数据字典配置 -->
            <a-form-item
              v-if="formData.config.dataSource === 'dictionary'"
              field="config.dictionaryId"
              label="数据字典"
            >
              <a-select
                v-model="formData.config.dictionaryId"
                placeholder="选择数据字典"
                @change="handleUpdate"
              >
                <a-option value="dict1">字典1</a-option>
                <a-option value="dict2">字典2</a-option>
              </a-select>
            </a-form-item>

            <!-- API接口配置 -->
            <a-form-item
              v-if="formData.config.dataSource === 'api'"
              field="config.apiUrl"
              label="API地址"
            >
              <a-input
                v-model="formData.config.apiUrl"
                placeholder="请输入API地址"
                @input="handleUpdate"
              />
            </a-form-item>

            <!-- 多选配置 -->
            <a-form-item
              v-if="formData.type === 'select'"
              field="config.multiple"
              label="允许多选"
            >
              <a-switch
                v-model="formData.config.multiple"
                @change="handleUpdate"
              />
            </a-form-item>
          </template>

          <!-- 数字类控件 -->
          <template v-if="['number', 'number-range'].includes(formData.type)">
            <a-form-item field="config.placeholder" label="占位符">
              <a-input
                v-model="formData.config.placeholder"
                placeholder="请输入占位符文本"
                @input="handleUpdate"
              />
            </a-form-item>

            <a-form-item field="config.min" label="最小值">
              <a-input-number
                v-model="formData.config.min"
                @change="handleUpdate"
              />
            </a-form-item>

            <a-form-item field="config.max" label="最大值">
              <a-input-number
                v-model="formData.config.max"
                @change="handleUpdate"
              />
            </a-form-item>

            <a-form-item
              v-if="formData.type === 'number'"
              field="config.step"
              label="步长"
            >
              <a-input-number
                v-model="formData.config.step"
                :min="0.01"
                :precision="2"
                @change="handleUpdate"
              />
            </a-form-item>

            <a-form-item
              v-if="formData.type === 'number'"
              field="config.precision"
              label="小数位数"
            >
              <a-input-number
                v-model="formData.config.precision"
                :min="0"
                :max="10"
                @change="handleUpdate"
              />
            </a-form-item>
          </template>

          <!-- 日期类控件 -->
          <template v-if="['date', 'datetime'].includes(formData.type)">
            <a-form-item field="config.placeholder" label="占位符">
              <a-input
                v-model="formData.config.placeholder"
                placeholder="请输入占位符文本"
                @input="handleUpdate"
              />
            </a-form-item>

            <a-form-item field="config.format" label="日期格式">
              <a-select v-model="formData.config.format" @change="handleUpdate">
                <a-option value="YYYY-MM-DD">YYYY-MM-DD</a-option>
                <a-option value="YYYY/MM/DD">YYYY/MM/DD</a-option>
                <a-option value="DD/MM/YYYY">DD/MM/YYYY</a-option>
                <a-option
                  v-if="formData.type === 'datetime'"
                  value="YYYY-MM-DD HH:mm:ss"
                >
                  YYYY-MM-DD HH:mm:ss
                </a-option>
                <a-option
                  v-if="formData.type === 'datetime'"
                  value="YYYY-MM-DD HH:mm"
                >
                  YYYY-MM-DD HH:mm
                </a-option>
              </a-select>
            </a-form-item>
          </template>

          <!-- 人员控件 -->
          <template v-if="formData.type === 'user'">
            <a-form-item field="config.placeholder" label="占位符">
              <a-input
                v-model="formData.config.placeholder"
                placeholder="请输入占位符文本"
                @input="handleUpdate"
              />
            </a-form-item>

            <a-form-item field="config.multiple" label="允许多选">
              <a-switch
                v-model="formData.config.multiple"
                @change="handleUpdate"
              />
            </a-form-item>

            <a-form-item field="config.departments" label="限制部门">
              <a-select
                v-model="formData.config.departments"
                placeholder="选择部门"
                multiple
                allow-clear
                @change="handleUpdate"
              >
                <a-option value="it">IT部门</a-option>
                <a-option value="hr">人事部门</a-option>
                <a-option value="finance">财务部门</a-option>
              </a-select>
            </a-form-item>
          </template>

          <!-- 引用控件 -->
          <template v-if="formData.type === 'reference'">
            <a-form-item field="config.targetModel" label="目标模型">
              <a-select
                v-model="formData.config.targetModel"
                placeholder="选择关联的模型"
                @change="handleUpdate"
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
                @change="handleUpdate"
              >
                <a-option value="name">名称</a-option>
                <a-option value="code">编码</a-option>
                <a-option value="title">标题</a-option>
              </a-select>
            </a-form-item>

            <a-form-item field="config.multiple" label="允许多选">
              <a-switch
                v-model="formData.config.multiple"
                @change="handleUpdate"
              />
            </a-form-item>
          </template>

          <!-- 文件上传控件 -->
          <template v-if="['image', 'file'].includes(formData.type)">
            <a-form-item field="config.limit" label="文件数量限制">
              <a-input-number
                v-model="formData.config.limit"
                :min="1"
                :max="20"
                @change="handleUpdate"
              />
            </a-form-item>

            <a-form-item field="config.maxSize" label="文件大小限制(MB)">
              <a-input-number
                v-model="formData.config.maxSize"
                :min="1"
                :max="100"
                @change="handleUpdate"
              />
            </a-form-item>

            <a-form-item
              v-if="formData.type === 'file'"
              field="config.accept"
              label="允许的文件类型"
            >
              <a-select
                v-model="formData.config.accept"
                multiple
                @change="handleUpdate"
              >
                <a-option value="image/*">图片</a-option>
                <a-option value="application/pdf">PDF</a-option>
                <a-option value="application/msword">Word</a-option>
                <a-option value="application/vnd.ms-excel">Excel</a-option>
                <a-option value="text/*">文本</a-option>
              </a-select>
            </a-form-item>
          </template>

          <!-- 开关控件 -->
          <template v-if="formData.type === 'switch'">
            <a-form-item field="config.checkedText" label="选中时文本">
              <a-input
                v-model="formData.config.checkedText"
                placeholder="是"
                @input="handleUpdate"
              />
            </a-form-item>

            <a-form-item field="config.uncheckedText" label="未选中时文本">
              <a-input
                v-model="formData.config.uncheckedText"
                placeholder="否"
                @input="handleUpdate"
              />
            </a-form-item>
          </template>
        </div>

        <!-- 高级配置 -->
        <div class="config-section">
          <h4>高级配置</h4>

          <a-form-item field="config.unique" label="唯一性约束">
            <a-switch v-model="formData.config.unique" @change="handleUpdate" />
            <template #extra>
              <div class="form-extra">
                启用后，该属性的值在整个模型中必须唯一
              </div>
            </template>
          </a-form-item>

          <a-form-item field="config.indexed" label="建立索引">
            <a-switch
              v-model="formData.config.indexed"
              @change="handleUpdate"
            />
            <template #extra>
              <div class="form-extra">
                为该属性建立数据库索引，提高查询性能
              </div>
            </template>
          </a-form-item>

          <a-form-item field="config.searchable" label="支持搜索">
            <a-switch
              v-model="formData.config.searchable"
              @change="handleUpdate"
            />
            <template #extra>
              <div class="form-extra"> 该属性是否可以在搜索中使用 </div>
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

          <a-form-item
            v-if="formData.config.conditional"
            field="config.conditionRule"
            label="显示条件"
          >
            <a-textarea
              v-model="formData.config.conditionRule"
              placeholder="例如: field1 == 'value1' && field2 > 10"
              :rows="3"
              @input="handleUpdate"
            />
            <template #extra>
              <div class="form-extra"> 使用JavaScript表达式语法 </div>
            </template>
          </a-form-item>
        </div>
      </a-form>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { ref, reactive, watch } from 'vue';

  interface Props {
    attribute: any;
    availableFields?: any[];
  }

  const props = defineProps<Props>();

  const emit = defineEmits<{
    update: [updates: any];
  }>();

  // 响应式数据
  const formData = reactive({
    name: '',
    code: '',
    type: 'text',
    required: false,
    description: '',
    layout: '1-2',
    order: 0,
    hidden: false,
    config: {},
    ...props.attribute,
  });

  const codeValidation = reactive({
    checking: false,
    isValid: null as boolean | null,
  });

  const availableModels = ref([
    { id: 'server', name: '服务器' },
    { id: 'application', name: '应用' },
    { id: 'database', name: '数据库' },
  ]);

  let debounceTimer = 0;

  // 方法
  const handleUpdate = () => {
    emit('update', { ...formData });
  };

  const handleCodeChange = () => {
    if (!formData.code) {
      codeValidation.isValid = null;
      return;
    }

    codeValidation.checking = true;

    // 防抖检查
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
      // 模拟检查唯一性
      const existingCodes = props.availableFields?.map((f) => f.code) || [];
      const isUnique =
        !existingCodes.includes(formData.code) ||
        formData.code === props.attribute.code;

      codeValidation.isValid = isUnique;
      codeValidation.checking = false;
    }, 500);

    handleUpdate();
  };

  const generateCode = () => {
    const timestamp = Date.now();
    const baseName = formData.name
      .toLowerCase()
      .replace(/[^a-z0-9\u4e00-\u9fa5]/g, '_')
      .replace(/_+/g, '_')
      .replace(/^_|_$/g, '');

    formData.code = baseName
      ? `${baseName}_${timestamp}`
      : `field_${timestamp}`;
    handleCodeChange();
  };

  const getDefaultConfig = (type: string) => {
    const configs: Record<string, any> = {
      'text': { placeholder: '请输入', maxLength: 255 },
      'textarea': { placeholder: '请输入', rows: 3, maxLength: 1000 },
      'select': {
        placeholder: '请选择',
        dataSource: 'manual',
        options: [],
        multiple: false,
      },
      'radio': { dataSource: 'manual', options: [] },
      'checkbox': { dataSource: 'manual', options: [] },
      'switch': { checkedText: '是', uncheckedText: '否' },
      'number': {
        placeholder: '请输入数字',
        min: null,
        max: null,
        precision: 0,
      },
      'number-range': { placeholder: '请输入范围', min: null, max: null },
      'date': { placeholder: '请选择日期', format: 'YYYY-MM-DD' },
      'datetime': {
        placeholder: '请选择日期时间',
        format: 'YYYY-MM-DD HH:mm:ss',
      },
      'user': { placeholder: '请选择人员', multiple: false, departments: [] },
      'reference': { placeholder: '请选择', targetModel: '', multiple: false },
      'image': { limit: 1, maxSize: 5 },
      'file': { limit: 5, maxSize: 10, accept: [] },
    };
    return configs[type] || {};
  };

  const handleNameChange = () => {
    // 如果code为空或者是自动生成的，根据name自动更新code
    if (!formData.code || formData.code.startsWith('field_')) {
      generateCode();
    }
    handleUpdate();
  };

  const handleTypeChange = (type: string) => {
    // 重置配置
    formData.config = getDefaultConfig(type);
    handleUpdate();
  };

  const handleDataSourceChange = (source: string) => {
    if (source === 'manual') {
      formData.config.options = formData.config.options || [];
    } else {
      formData.config.options = [];
    }
    handleUpdate();
  };

  const addOption = () => {
    if (!formData.config.options) {
      formData.config.options = [];
    }
    formData.config.options.push({ label: '', value: '' });
    handleUpdate();
  };

  const removeOption = (index: number) => {
    formData.config.options.splice(index, 1);
    handleUpdate();
  };

  const handleConditionalChange = (enabled: boolean) => {
    if (!enabled) {
      formData.config.conditionRule = '';
    }
    handleUpdate();
  };

  const handleSubmit = () => {
    // 表单提交处理
  };

  // 监听属性变化
  watch(
    () => props.attribute,
    (newAttribute) => {
      Object.assign(formData, newAttribute);
      if (!formData.config) {
        formData.config = {};
      }
    },
    { deep: true }
  );
</script>

<style lang="less" scoped>
  .attribute-config-panel {
    height: 100%;
    overflow-y: auto;
  }

  .config-form {
    padding: 20px;
  }

  .config-section {
    margin-bottom: 32px;

    h4 {
      margin: 0 0 16px 0;
      font-size: 14px;
      font-weight: 600;
      color: #1d2129;
      border-bottom: 1px solid #e5e6eb;
      padding-bottom: 8px;
    }
  }

  .form-extra {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 12px;
    color: #86909c;
    margin-top: 4px;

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

  .options-config {
    .option-item {
      display: flex;
      gap: 8px;
      margin-bottom: 8px;
      align-items: center;
    }
  }

  :deep(.arco-form-item) {
    margin-bottom: 16px;
  }

  :deep(.arco-form-item-label) {
    font-size: 13px;
    color: #4e5969;
    font-weight: 500;
  }
</style>
