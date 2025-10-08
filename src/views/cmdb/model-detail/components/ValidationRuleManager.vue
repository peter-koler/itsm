<template>
  <a-modal
    v-model:visible="visible"
    title="校验规则管理"
    width="800px"
    :footer="false"
    @cancel="handleCancel"
  >
    <div class="validation-rule-manager">
      <div class="manager-header">
        <a-input-search
          v-model="searchKeyword"
          placeholder="搜索校验规则"
          style="width: 300px"
        />
        <a-button type="primary" @click="showCreateDialog = true">
          <icon-plus />
          新建规则
        </a-button>
      </div>

      <div class="rules-list">
        <a-table
          :data="filteredRules"
          :pagination="{ pageSize: 10 }"
          :loading="loading"
        >
          <template #columns>
            <a-table-column title="规则名称" data-index="name" />
            <a-table-column title="描述" data-index="description" />
            <a-table-column title="正则表达式" data-index="pattern">
              <template #cell="{ record }">
                <code class="regex-code">{{ record.pattern }}</code>
              </template>
            </a-table-column>
            <a-table-column title="创建时间" data-index="createdAt">
              <template #cell="{ record }">
                {{ formatDate(record.createdAt) }}
              </template>
            </a-table-column>
            <a-table-column title="操作" width="150">
              <template #cell="{ record }">
                <a-button-group size="small">
                  <a-button @click="selectRule(record)">选择</a-button>
                  <a-button @click="editRule(record)">编辑</a-button>
                  <a-button status="danger" @click="deleteRule(record.id)">
                    删除
                  </a-button>
                </a-button-group>
              </template>
            </a-table-column>
          </template>
        </a-table>
      </div>
    </div>

    <!-- 创建/编辑规则对话框 -->
    <a-modal
      v-model:visible="showCreateDialog"
      :title="editingRule ? '编辑校验规则' : '新建校验规则'"
      width="600px"
      @ok="saveRule"
      @cancel="resetForm"
    >
      <a-form :model="ruleForm" layout="vertical">
        <a-form-item
          field="name"
          label="规则名称"
          :rules="[{ required: true, message: '请输入规则名称' }]"
        >
          <a-input v-model="ruleForm.name" placeholder="请输入规则名称" />
        </a-form-item>

        <a-form-item field="description" label="规则描述">
          <a-textarea
            v-model="ruleForm.description"
            placeholder="请输入规则描述"
            :rows="2"
          />
        </a-form-item>

        <a-form-item
          field="pattern"
          label="正则表达式"
          :rules="[{ required: true, message: '请输入正则表达式' }]"
        >
          <a-input
            v-model="ruleForm.pattern"
            placeholder="请输入正则表达式"
            @input="validatePattern"
          />
          <template #extra>
            <div class="pattern-extra">
              <span v-if="patternValidation.isValid === false" class="error">
                <icon-close-circle />
                正则表达式格式错误: {{ patternValidation.error }}
              </span>
              <span
                v-else-if="patternValidation.isValid === true"
                class="success"
              >
                <icon-check-circle />
                正则表达式格式正确
              </span>
            </div>
          </template>
        </a-form-item>

        <a-form-item field="errorMessage" label="错误提示信息">
          <a-input
            v-model="ruleForm.errorMessage"
            placeholder="请输入校验失败时的提示信息"
          />
        </a-form-item>

        <a-form-item field="successMessage" label="成功提示信息">
          <a-input
            v-model="ruleForm.successMessage"
            placeholder="请输入校验成功时的提示信息（可选）"
          />
        </a-form-item>

        <!-- 测试区域 -->
        <div class="test-section">
          <h4>测试校验规则</h4>
          <a-input
            v-model="testInput"
            placeholder="输入测试文本"
            @input="testRule"
          />
          <a-form-item label="测试结果">
            <div
              class="test-result"
              :class="{
                success: testResult?.isValid,
                error: !testResult?.isValid,
              }"
            >
              <icon-check-circle v-if="testResult?.isValid" />
              <icon-close-circle v-else-if="testResult?.isValid === false" />
              {{ testResult?.message || '请输入测试值' }}
            </div>
          </a-form-item>
        </div>

        <!-- 常用正则表达式模板 -->
        <div class="templates-section">
          <h4>常用模板</h4>
          <div class="template-list">
            <a-tag
              v-for="template in commonTemplates"
              :key="template.name"
              class="template-tag"
              @click="applyTemplate(template)"
            >
              {{ template.name }}
            </a-tag>
          </div>
        </div>
      </a-form>
    </a-modal>
  </a-modal>
</template>

<script setup lang="ts">
  import { ref, reactive, computed, onMounted } from 'vue';
  import { Message, Modal } from '@arco-design/web-vue';
  import { useValidationRuleStore } from '@/store/modules/validation-rule';

  // Props & Emits
  interface Props {
    visible: boolean;
  }

  const props = defineProps<Props>();

  const emit = defineEmits<{
    'update:visible': [visible: boolean];
    'ruleSelected': [rule: any];
  }>();

  // Store
  const validationRuleStore = useValidationRuleStore();

  // 响应式数据
  const searchKeyword = ref('');
  const loading = ref(false);
  const showCreateDialog = ref(false);
  const editingRule = ref<any>(null);
  const testInput = ref('');
  const testResult = ref<{ isValid: boolean; message: string } | null>(null);

  const ruleForm = reactive({
    name: '',
    description: '',
    pattern: '',
    errorMessage: '',
    successMessage: '',
  });

  const patternValidation = reactive({
    isValid: null as boolean | null,
    error: '',
  });

  // 常用正则表达式模板
  const commonTemplates = [
    {
      name: '手机号',
      pattern: '^1[3-9]\\d{9}$',
      errorMessage: '请输入正确的手机号码',
      successMessage: '手机号格式正确',
    },
    {
      name: '邮箱',
      pattern: '^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}$',
      errorMessage: '请输入正确的邮箱地址',
      successMessage: '邮箱格式正确',
    },
    {
      name: '身份证号',
      pattern:
        '^[1-9]\\d{5}(18|19|20)\\d{2}((0[1-9])|(1[0-2]))(([0-2][1-9])|10|20|30|31)\\d{3}[0-9Xx]$',
      errorMessage: '请输入正确的身份证号码',
      successMessage: '身份证号格式正确',
    },
    {
      name: 'IP地址',
      pattern:
        '^((25[0-5]|2[0-4]\\d|[01]?\\d\\d?)\\.){3}(25[0-5]|2[0-4]\\d|[01]?\\d\\d?)$',
      errorMessage: '请输入正确的IP地址',
      successMessage: 'IP地址格式正确',
    },
    {
      name: 'URL',
      pattern:
        '^https?:\\/\\/(www\\.)?[-a-zA-Z0-9@:%._\\+~#=]{1,256}\\.[a-zA-Z0-9()]{1,6}\\b([-a-zA-Z0-9()@:%_\\+.~#?&//=]*)$',
      errorMessage: '请输入正确的URL地址',
      successMessage: 'URL格式正确',
    },
    {
      name: '中文姓名',
      pattern: '^[\\u4e00-\\u9fa5]{2,10}$',
      errorMessage: '请输入2-10位中文姓名',
      successMessage: '姓名格式正确',
    },
    {
      name: '数字',
      pattern: '^\\d+$',
      errorMessage: '请输入数字',
      successMessage: '数字格式正确',
    },
    {
      name: '字母数字',
      pattern: '^[a-zA-Z0-9]+$',
      errorMessage: '请输入字母或数字',
      successMessage: '格式正确',
    },
  ];

  // 计算属性
  const visible = computed({
    get: () => props.visible,
    set: (value) => emit('update:visible', value),
  });

  const filteredRules = computed(() => {
    const rules = validationRuleStore.validationRules;
    if (!searchKeyword.value) return rules;

    return rules.filter(
      (rule) =>
        rule.name.toLowerCase().includes(searchKeyword.value.toLowerCase()) ||
        rule.description
          ?.toLowerCase()
          .includes(searchKeyword.value.toLowerCase())
    );
  });

  // 方法
  const resetForm = () => {
    editingRule.value = null;
    Object.assign(ruleForm, {
      name: '',
      description: '',
      pattern: '',
      errorMessage: '',
      successMessage: '',
    });
    patternValidation.isValid = null;
    patternValidation.error = '';
    testInput.value = '';
    testResult.value = null;
  };

  const validatePattern = () => {
    if (!ruleForm.pattern) {
      patternValidation.isValid = null;
      return;
    }

    try {
      // 尝试创建正则表达式来验证模式是否有效
      const regex = new RegExp(ruleForm.pattern);
      // 使用 regex 变量避免 no-new 错误
      if (regex) {
        patternValidation.isValid = true;
        patternValidation.error = '';
      }
    } catch (error) {
      patternValidation.isValid = false;
      patternValidation.error = (error as Error).message;
    }
  };

  const testRule = () => {
    if (!testInput.value || !ruleForm.pattern) {
      testResult.value = null;
      return;
    }

    try {
      const regex = new RegExp(ruleForm.pattern);
      const isValid = regex.test(testInput.value);

      testResult.value = {
        isValid,
        message: isValid
          ? ruleForm.successMessage || '格式正确'
          : ruleForm.errorMessage || '格式不正确',
      };
    } catch (error) {
      testResult.value = {
        isValid: false,
        message: '正则表达式格式错误',
      };
    }
  };

  const saveRule = async () => {
    if (!ruleForm.name || !ruleForm.pattern) {
      Message.error('请填写必填字段');
      return;
    }

    if (patternValidation.isValid === false) {
      Message.error('正则表达式格式错误');
      return;
    }

    try {
      if (editingRule.value) {
        await validationRuleStore.updateValidationRule(
          editingRule.value.id,
          ruleForm
        );
        Message.success('校验规则更新成功');
      } else {
        await validationRuleStore.createValidationRule(ruleForm);
        Message.success('校验规则创建成功');
      }

      resetForm();
      showCreateDialog.value = false;
    } catch (error) {
      Message.error('保存失败');
    }
  };

  const handleCancel = () => {
    visible.value = false;
  };

  const selectRule = (rule: any) => {
    emit('ruleSelected', rule);
    visible.value = false;
  };

  const editRule = (rule: any) => {
    editingRule.value = rule;
    Object.assign(ruleForm, rule);
    showCreateDialog.value = true;
  };

  const deleteRule = (ruleId: string) => {
    Modal.confirm({
      title: '确认删除',
      content: '确定要删除这个校验规则吗？',
      onOk: async () => {
        try {
          await validationRuleStore.deleteValidationRule(ruleId);
          Message.success('校验规则删除成功');
        } catch (error) {
          Message.error('校验规则删除失败');
        }
      },
    });
  };

  const applyTemplate = (template: any) => {
    Object.assign(ruleForm, template);
    validatePattern();
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString();
  };

  // 生命周期
  onMounted(() => {
    validationRuleStore.loadValidationRules();
  });
</script>

<style lang="less" scoped>
  .validation-rule-manager {
    .manager-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 20px;
    }

    .rules-list {
      .regex-code {
        background: #f2f3f5;
        padding: 2px 6px;
        border-radius: 4px;
        font-family: 'Monaco', 'Consolas', monospace;
        font-size: 12px;
      }
    }
  }

  .pattern-extra {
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

  .test-section {
    margin-top: 20px;
    padding: 16px;
    border: 1px solid #e5e6eb;
    border-radius: 6px;
    background: #fafafa;

    h4 {
      margin: 0 0 12px 0;
      font-size: 14px;
      font-weight: 500;
    }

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

  .templates-section {
    margin-top: 20px;

    h4 {
      margin: 0 0 12px 0;
      font-size: 14px;
      font-weight: 500;
    }

    .template-list {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;

      .template-tag {
        cursor: pointer;
        transition: all 0.2s;

        &:hover {
          background: #165dff;
          color: white;
        }
      }
    }
  }
</style>
