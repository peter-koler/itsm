<template>
  <div class="create-validation-form">
    <a-form
      ref="formRef"
      :model="formData"
      :rules="rules"
      layout="vertical"
      @submit="handleSubmit"
    >
      <a-form-item label="规则名称" field="name">
        <a-input
          v-model="formData.name"
          placeholder="请输入规则名称"
          :max-length="100"
          show-word-limit
        />
      </a-form-item>

      <a-form-item label="规则分类" field="category">
        <a-select
          v-model="formData.category"
          placeholder="请选择规则分类"
          allow-create
        >
          <a-option value="format">格式校验</a-option>
          <a-option value="length">长度校验</a-option>
          <a-option value="range">范围校验</a-option>
          <a-option value="custom">自定义校验</a-option>
        </a-select>
      </a-form-item>

      <a-form-item label="规则类型" field="type">
        <a-radio-group v-model="formData.type">
          <a-radio value="regex">正则表达式</a-radio>
          <a-radio value="function" disabled>自定义函数</a-radio>
        </a-radio-group>
      </a-form-item>

      <a-form-item label="正则表达式" field="regex">
        <a-textarea
          v-model="formData.regex"
          placeholder="请输入正则表达式"
          :rows="3"
          :max-length="1000"
          show-word-limit
        />
        <template #help>
          <div class="form-help">
            <div class="help-title">常用正则表达式示例：</div>
            <div class="help-examples">
              <div class="example-item" @click="useExample(examples.email)">
                <span class="example-label">邮箱：</span>
                <code class="example-code">{{ examples.email.regex }}</code>
              </div>
              <div class="example-item" @click="useExample(examples.phone)">
                <span class="example-label">手机号：</span>
                <code class="example-code">{{ examples.phone.regex }}</code>
              </div>
              <div class="example-item" @click="useExample(examples.ip)">
                <span class="example-label">IP地址：</span>
                <code class="example-code">{{ examples.ip.regex }}</code>
              </div>
              <div class="example-item" @click="useExample(examples.url)">
                <span class="example-label">URL：</span>
                <code class="example-code">{{ examples.url.regex }}</code>
              </div>
            </div>
          </div>
        </template>
      </a-form-item>

      <a-form-item label="错误提示信息" field="errorMessage">
        <a-input
          v-model="formData.errorMessage"
          placeholder="请输入校验失败时的错误提示信息"
          :max-length="200"
          show-word-limit
        />
      </a-form-item>

      <a-form-item label="规则描述" field="description">
        <a-textarea
          v-model="formData.description"
          placeholder="请输入规则描述"
          :rows="3"
          :max-length="500"
          show-word-limit
        />
      </a-form-item>

      <a-divider>规则测试</a-divider>

      <div class="rule-test">
        <a-form-item label="测试输入">
          <a-input
            v-model="testValue"
            placeholder="输入测试值"
            @input="handleTestInput"
          />
        </a-form-item>

        <div v-if="testResult" class="test-result">
          <a-alert
            :type="testResult.valid ? 'success' : 'error'"
            :title="testResult.valid ? '校验通过' : '校验失败'"
            :description="testResult.message"
            show-icon
          />
        </div>

        <div class="test-actions">
          <a-button size="small" @click="runTest">
            <IconPlayArrow />
            运行测试
          </a-button>
          <a-button size="small" type="outline" @click="clearTest">
            <IconRefresh />
            清空测试
          </a-button>
        </div>
      </div>

      <a-divider>高级设置</a-divider>

      <a-row :gutter="16">
        <a-col :span="12">
          <a-form-item label="是否启用">
            <a-switch v-model="formData.enabled" />
          </a-form-item>
        </a-col>
        <a-col :span="12">
          <a-form-item label="是否系统规则">
            <a-switch v-model="formData.isSystem" />
            <template #help>
              <div class="form-help"> 系统规则不允许普通用户修改或删除 </div>
            </template>
          </a-form-item>
        </a-col>
      </a-row>
    </a-form>
  </div>
</template>

<script setup lang="ts">
  import { ref, reactive } from 'vue';
  import { Message } from '@arco-design/web-vue';
  import { IconPlayArrow, IconRefresh } from '@arco-design/web-vue/es/icon';

  // 接口定义
  interface ValidationFormData {
    name: string;
    category: string;
    type: string;
    regex: string;
    errorMessage: string;
    description?: string;
    enabled: boolean;
    isSystem: boolean;
  }

  interface TestResult {
    valid: boolean;
    message: string;
  }

  interface RegexExample {
    name: string;
    regex: string;
    errorMessage: string;
    description: string;
  }

  const emit = defineEmits<{
    submit: [data: ValidationFormData];
  }>();

  // 响应式数据
  const formRef = ref();
  const formData = reactive<ValidationFormData>({
    name: '',
    category: 'format',
    type: 'regex',
    regex: '',
    errorMessage: '',
    description: '',
    enabled: true,
    isSystem: false,
  });

  const testValue = ref('');
  const testResult = ref<TestResult | null>(null);

  // 常用正则表达式示例
  const examples = {
    email: {
      name: '邮箱格式',
      regex: '^[\\w-\\.]+@([\\w-]+\\.)+[\\w-]{2,4}$',
      errorMessage: '请输入有效的邮箱地址',
      description: '验证邮箱地址格式',
    },
    phone: {
      name: '手机号码',
      regex: '^1[3-9]\\d{9}$',
      errorMessage: '请输入有效的手机号码',
      description: '验证中国大陆手机号码',
    },
    ip: {
      name: 'IP地址',
      regex: '^(?:[0-9]{1,3}\\.){3}[0-9]{1,3}$',
      errorMessage: '请输入有效的IP地址',
      description: '验证IPv4地址格式',
    },
    url: {
      name: 'URL地址',
      regex:
        '^https?:\\/\\/(www\\.)?[-a-zA-Z0-9@:%._\\+~#=]{1,256}\\.[a-zA-Z0-9()]{1,6}\\b([-a-zA-Z0-9()@:%_\\+.~#?&//=]*)$',
      errorMessage: '请输入有效的URL地址',
      description: '验证HTTP/HTTPS URL格式',
    },
  };

  // 正则表达式验证器
  function validateRegex(value: string, callback: (error?: string) => void) {
    if (!value) {
      callback('请输入正则表达式');
      return;
    }

    try {
      // eslint-disable-next-line no-new
      new RegExp(value);
      callback();
    } catch (error) {
      callback('正则表达式语法错误');
    }
  }

  // 表单验证规则
  const rules = {
    name: [
      { required: true, message: '请输入规则名称' },
      { min: 2, max: 100, message: '规则名称长度为2-100个字符' },
    ],
    category: [{ required: true, message: '请选择规则分类' }],
    type: [{ required: true, message: '请选择规则类型' }],
    regex: [
      { required: true, message: '请输入正则表达式' },
      { validator: validateRegex },
    ],
    errorMessage: [
      { required: true, message: '请输入错误提示信息' },
      { min: 5, max: 200, message: '错误提示信息长度为5-200个字符' },
    ],
  };

  // 使用示例
  const useExample = (example: RegexExample) => {
    formData.name = example.name;
    formData.regex = example.regex;
    formData.errorMessage = example.errorMessage;
    formData.description = example.description;

    Message.success(`已应用示例：${example.name}`);
  };

  // 运行测试
  const runTest = () => {
    if (!formData.regex) {
      Message.warning('请先输入正则表达式');
      return;
    }

    if (!testValue.value) {
      Message.warning('请输入测试值');
      return;
    }

    try {
      const regex = new RegExp(formData.regex);
      const valid = regex.test(testValue.value);

      testResult.value = {
        valid,
        message: valid
          ? '输入格式正确'
          : formData.errorMessage || '输入格式不正确',
      };
    } catch (error) {
      testResult.value = {
        valid: false,
        message: '正则表达式语法错误',
      };
    }
  };

  // 测试输入处理
  const handleTestInput = () => {
    if (testValue.value && formData.regex) {
      runTest();
    } else {
      testResult.value = null;
    }
  };

  // 清空测试
  const clearTest = () => {
    testValue.value = '';
    testResult.value = null;
  };

  // 提交表单
  const handleSubmit = async () => {
    try {
      const valid = await formRef.value?.validate();
      if (!valid) return;

      emit('submit', { ...formData });
    } catch (error) {
      console.error('表单验证失败:', error);
    }
  };

  // 暴露方法给父组件
  defineExpose({
    validate: () => formRef.value?.validate(),
    resetFields: () => formRef.value?.resetFields(),
    getFormData: () => formData,
  });
</script>

<style scoped>
  .create-validation-form {
    max-height: 60vh;
    overflow-y: auto;
    padding-right: 8px;
  }

  .form-help {
    font-size: 12px;
    color: #86909c;
    line-height: 1.4;
  }

  .help-title {
    font-weight: 500;
    margin-bottom: 8px;
    color: #4e5969;
  }

  .help-examples {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  .example-item {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 6px 8px;
    border-radius: 4px;
    cursor: pointer;
    transition: background-color 0.2s;
  }

  .example-item:hover {
    background: #f2f3f5;
  }

  .example-label {
    font-weight: 500;
    color: #1d2129;
    min-width: 60px;
  }

  .example-code {
    flex: 1;
    background: #f7f8fa;
    border: 1px solid #e5e6eb;
    border-radius: 3px;
    padding: 2px 6px;
    font-family: 'Monaco', 'Menlo', monospace;
    font-size: 11px;
    color: #d46b08;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  /* 规则测试 */
  .rule-test {
    padding: 16px;
    background: #fafbfc;
    border: 1px solid #e5e6eb;
    border-radius: 8px;
    margin: 16px 0;
  }

  .test-result {
    margin: 12px 0;
  }

  .test-actions {
    display: flex;
    gap: 8px;
  }

  /* 响应式设计 */
  @media (max-width: 768px) {
    .help-examples {
      gap: 4px;
    }

    .example-item {
      flex-direction: column;
      align-items: flex-start;
      gap: 4px;
    }

    .example-label {
      min-width: auto;
    }

    .example-code {
      width: 100%;
      white-space: normal;
      word-break: break-all;
    }

    .test-actions {
      flex-direction: column;
    }
  }

  /* 表单项样式优化 */
  :deep(.arco-form-item) {
    margin-bottom: 16px;
  }

  :deep(.arco-form-item-label) {
    font-weight: 500;
    color: #1d2129;
  }

  :deep(.arco-form-item-message) {
    font-size: 12px;
  }

  /* 分割线样式 */
  :deep(.arco-divider) {
    margin: 24px 0 16px 0;
    border-color: #e5e6eb;
  }

  :deep(.arco-divider-text) {
    font-size: 13px;
    font-weight: 600;
    color: #4e5969;
    background: white;
    padding: 0 16px;
  }

  /* 单选组样式 */
  :deep(.arco-radio-group) {
    display: flex;
    gap: 16px;
  }

  /* 警告框样式 */
  :deep(.arco-alert) {
    border-radius: 6px;
  }

  /* 滚动条样式 */
  .create-validation-form::-webkit-scrollbar {
    width: 6px;
  }

  .create-validation-form::-webkit-scrollbar-track {
    background: #f2f3f5;
    border-radius: 3px;
  }

  .create-validation-form::-webkit-scrollbar-thumb {
    background: #c9cdd4;
    border-radius: 3px;
  }

  .create-validation-form::-webkit-scrollbar-thumb:hover {
    background: #a9aeb8;
  }
</style>
