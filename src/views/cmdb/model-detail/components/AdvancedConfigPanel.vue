<template>
  <div class="advanced-config-panel">
    <div class="panel-header">
      <h4>高级配置</h4>
      <a-button size="small" type="text" @click="$emit('close')">
        <icon-close />
      </a-button>
    </div>

    <div class="panel-content">
      <a-tabs v-model:active-key="activeTab" type="rounded">
        <!-- 数据字典 -->
        <a-tab-pane key="dictionary" title="数据字典">
          <div class="config-section">
            <h5>字典绑定</h5>

            <a-form-item label="选择数据字典">
              <a-select
                v-model="config.dictionaryId"
                placeholder="请选择数据字典"
                allow-clear
                @change="handleDictionaryChange"
              >
                <a-option
                  v-for="dict in dictionaryList"
                  :key="dict.id"
                  :value="dict.id"
                >
                  <div class="dictionary-option">
                    <span class="dict-name">{{ dict.name }}</span>
                    <span class="dict-count">({{ dict.itemCount }}项)</span>
                  </div>
                </a-option>
              </a-select>
            </a-form-item>

            <!-- 字典预览 -->
            <div v-if="selectedDictionary" class="dictionary-preview">
              <div class="preview-header">
                <h6>字典预览</h6>
                <a-button size="mini" type="text" @click="refreshDictionary">
                  <icon-refresh />
                  刷新
                </a-button>
              </div>

              <div class="dictionary-items">
                <div
                  v-for="item in dictionaryItems"
                  :key="item.value"
                  class="dict-item"
                  :class="{ disabled: !item.enabled }"
                >
                  <span class="item-label">{{ item.label }}</span>
                  <span class="item-value">{{ item.value }}</span>
                  <a-tag v-if="!item.enabled" size="small" color="red"
                    >禁用</a-tag
                  >
                </div>
              </div>

              <!-- 字典设置 -->
              <div class="dictionary-settings">
                <a-form-item label="同步方式">
                  <a-radio-group v-model="config.dictionarySync">
                    <a-radio value="auto">自动同步</a-radio>
                    <a-radio value="manual">手动同步</a-radio>
                  </a-radio-group>
                </a-form-item>

                <a-form-item label="包含禁用项">
                  <a-switch v-model="config.includeDisabled" />
                </a-form-item>

                <a-form-item label="排序方式">
                  <a-select v-model="config.sortOrder">
                    <a-option value="order">按顺序</a-option>
                    <a-option value="label">按标签</a-option>
                    <a-option value="value">按值</a-option>
                  </a-select>
                </a-form-item>
              </div>
            </div>

            <!-- 创建新字典 -->
            <div class="create-dictionary">
              <a-button type="outline" @click="showCreateDictionary = true">
                <icon-plus />
                创建新字典
              </a-button>
            </div>
          </div>
        </a-tab-pane>

        <!-- 校验规则 -->
        <a-tab-pane key="validation" title="校验规则">
          <div class="config-section">
            <h5>规则绑定</h5>

            <a-form-item label="选择校验规则">
              <a-select
                v-model="config.validationRuleId"
                placeholder="请选择校验规则"
                allow-clear
                @change="handleValidationRuleChange"
              >
                <a-option
                  v-for="rule in validationRuleList"
                  :key="rule.id"
                  :value="rule.id"
                >
                  <div class="validation-option">
                    <span class="rule-name">{{ rule.name }}</span>
                    <span class="rule-type">{{ rule.type }}</span>
                  </div>
                </a-option>
              </a-select>
            </a-form-item>

            <!-- 规则预览 -->
            <div v-if="selectedValidationRule" class="validation-preview">
              <div class="preview-header">
                <h6>规则预览</h6>
                <a-button size="mini" type="text" @click="testValidationRule">
                  <IconPlayArrow />
                  测试
                </a-button>
              </div>

              <div class="rule-details">
                <div class="rule-item">
                  <span class="label">规则名称：</span>
                  <span class="value">{{ selectedValidationRule.name }}</span>
                </div>
                <div class="rule-item">
                  <span class="label">规则类型：</span>
                  <a-tag size="small">{{ selectedValidationRule.type }}</a-tag>
                </div>
                <div class="rule-item">
                  <span class="label">正则表达式：</span>
                  <code class="regex-code">{{
                    selectedValidationRule.regex
                  }}</code>
                </div>
                <div class="rule-item">
                  <span class="label">错误提示：</span>
                  <span class="value">{{
                    selectedValidationRule.errorMessage
                  }}</span>
                </div>
              </div>

              <!-- 实时测试 -->
              <div class="validation-test">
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
              </div>
            </div>

            <!-- 创建新规则 -->
            <div class="create-validation">
              <a-button type="outline" @click="showCreateValidation = true">
                <icon-plus />
                创建新规则
              </a-button>
            </div>
          </div>
        </a-tab-pane>

        <!-- 模板管理 -->
        <a-tab-pane key="template" title="模板管理">
          <div class="config-section">
            <h5>属性模板</h5>

            <!-- 模板分类 -->
            <a-form-item label="模板分类">
              <a-select
                v-model="selectedTemplateCategory"
                placeholder="选择模板分类"
                @change="loadTemplatesByCategory"
              >
                <a-option
                  v-for="category in templateCategories"
                  :key="category.value"
                  :value="category.value"
                >
                  {{ category.label }}
                </a-option>
              </a-select>
            </a-form-item>

            <!-- 模板列表 -->
            <div class="template-list">
              <div
                v-for="template in filteredTemplates"
                :key="template.id"
                class="template-card"
                :class="{ selected: selectedTemplate?.id === template.id }"
                @click="selectTemplate(template)"
              >
                <div class="template-header">
                  <span class="template-name">{{ template.name }}</span>
                  <a-tag
                    size="small"
                    :color="getCategoryColor(template.category)"
                  >
                    {{ getCategoryLabel(template.category) }}
                  </a-tag>
                </div>

                <div class="template-description">
                  {{ template.description || '暂无描述' }}
                </div>

                <div class="template-stats">
                  <span class="stat-item">
                    <icon-user />
                    {{ template.attributes.length }}个属性
                  </span>
                  <span class="stat-item">
                    <icon-calendar />
                    {{ template.createdAt }}
                  </span>
                </div>
              </div>
            </div>

            <!-- 模板操作 -->
            <div class="template-actions">
              <a-button
                type="primary"
                :disabled="!selectedTemplate"
                @click="applyTemplate"
              >
                <icon-check />
                应用模板
              </a-button>

              <a-button type="outline" @click="saveAsTemplate">
                <icon-save />
                保存为模板
              </a-button>

              <a-button type="outline" @click="showCreateTemplate = true">
                <icon-plus />
                创建模板
              </a-button>
            </div>
          </div>
        </a-tab-pane>

        <!-- 条件显示 -->
        <a-tab-pane key="conditional" title="条件显示">
          <div class="config-section">
            <h5>显示条件</h5>

            <a-form-item label="启用条件显示">
              <a-switch v-model="config.conditional" />
            </a-form-item>

            <div v-if="config.conditional" class="conditional-config">
              <a-form-item label="条件类型">
                <a-radio-group v-model="config.conditionType">
                  <a-radio value="simple">简单条件</a-radio>
                  <a-radio value="advanced">高级条件</a-radio>
                </a-radio-group>
              </a-form-item>

              <!-- 简单条件 -->
              <div
                v-if="config.conditionType === 'simple'"
                class="simple-condition"
              >
                <a-form-item label="依赖字段">
                  <a-select
                    v-model="config.dependentField"
                    placeholder="选择字段"
                  >
                    <a-option
                      v-for="field in availableFields"
                      :key="field.id"
                      :value="field.id"
                    >
                      {{ field.name }}
                    </a-option>
                  </a-select>
                </a-form-item>

                <a-form-item label="条件操作">
                  <a-select v-model="config.conditionOperator">
                    <a-option value="equals">等于</a-option>
                    <a-option value="not_equals">不等于</a-option>
                    <a-option value="contains">包含</a-option>
                    <a-option value="not_contains">不包含</a-option>
                    <a-option value="empty">为空</a-option>
                    <a-option value="not_empty">不为空</a-option>
                  </a-select>
                </a-form-item>

                <a-form-item label="条件值">
                  <a-input
                    v-model="config.conditionValue"
                    placeholder="输入条件值"
                  />
                </a-form-item>
              </div>

              <!-- 高级条件 -->
              <div
                v-if="config.conditionType === 'advanced'"
                class="advanced-condition"
              >
                <a-form-item label="条件表达式">
                  <a-textarea
                    v-model="config.conditionExpression"
                    placeholder="例如: field1 === 'value1' && field2 > 10"
                    :rows="4"
                  />
                </a-form-item>

                <div class="expression-help">
                  <h6>表达式语法说明：</h6>
                  <ul>
                    <li>使用字段ID引用其他字段值</li>
                    <li>支持比较操作符：===, !==, &gt;, &lt;, &gt;=, &lt;=</li>
                    <li>支持逻辑操作符：&&, ||, !</li>
                    <li>字符串值需要用引号包围</li>
                  </ul>
                </div>
              </div>

              <!-- 条件测试 -->
              <div class="condition-test">
                <a-button size="small" @click="testCondition">
                  <IconPlayArrow />
                  测试条件
                </a-button>

                <div v-if="conditionTestResult" class="test-result">
                  <a-alert
                    :type="conditionTestResult.valid ? 'success' : 'error'"
                    :title="conditionTestResult.valid ? '条件有效' : '条件无效'"
                    :description="conditionTestResult.message"
                    show-icon
                  />
                </div>
              </div>
            </div>
          </div>
        </a-tab-pane>
      </a-tabs>
    </div>

    <!-- 创建字典对话框 -->
    <a-modal
      v-model:visible="showCreateDictionary"
      title="创建数据字典"
      width="600px"
      @ok="handleCreateDictionary"
    >
      <CreateDictionaryForm ref="createDictionaryRef" />
    </a-modal>

    <!-- 创建校验规则对话框 -->
    <a-modal
      v-model:visible="showCreateValidation"
      title="创建校验规则"
      width="600px"
      @ok="handleCreateValidation"
    >
      <CreateValidationForm ref="createValidationRef" />
    </a-modal>

    <!-- 创建模板对话框 -->
    <a-modal
      v-model:visible="showCreateTemplate"
      title="创建属性模板"
      width="800px"
      @ok="handleCreateTemplate"
    >
      <CreateTemplateForm ref="createTemplateRef" />
    </a-modal>
  </div>
</template>

<script setup lang="ts">
  import { ref, reactive, computed, watch, onMounted } from 'vue';
  import { Message } from '@arco-design/web-vue';
  import { IconPlayArrow } from '@arco-design/web-vue/es/icon';
  import CreateDictionaryForm from './CreateDictionaryForm.vue';
  import CreateValidationForm from './CreateValidationForm.vue';
  import CreateTemplateForm from './CreateTemplateForm.vue';

  // 接口定义
  interface AdvancedConfig {
    dictionaryId?: string;
    dictionarySync: 'auto' | 'manual';
    includeDisabled: boolean;
    sortOrder: 'order' | 'label' | 'value';
    validationRuleId?: string;
    conditional: boolean;
    conditionType: 'simple' | 'advanced';
    dependentField?: string;
    conditionOperator?: string;
    conditionValue?: string;
    conditionExpression?: string;
  }

  interface Dictionary {
    id: string;
    name: string;
    code: string;
    itemCount: number;
    items: Array<{
      label: string;
      value: any;
      enabled: boolean;
      order: number;
    }>;
  }

  interface ValidationRule {
    id: string;
    name: string;
    type: string;
    regex: string;
    errorMessage: string;
    enabled: boolean;
  }

  interface Template {
    id: string;
    name: string;
    category: string;
    description?: string;
    attributes: any[];
    createdAt: string;
  }

  const emit = defineEmits<{
    update: [config: AdvancedConfig];
    close: [];
  }>();

  // 响应式数据
  const activeTab = ref('dictionary');
  const config = reactive<AdvancedConfig>({
    dictionarySync: 'auto',
    includeDisabled: false,
    sortOrder: 'order',
    conditional: false,
    conditionType: 'simple',
  });

  // 数据字典相关
  const dictionaryList = ref<Dictionary[]>([]);
  const selectedDictionary = ref<Dictionary | null>(null);
  const dictionaryItems = ref<any[]>([]);
  const showCreateDictionary = ref(false);

  // 校验规则相关
  const validationRuleList = ref<ValidationRule[]>([]);
  const selectedValidationRule = ref<ValidationRule | null>(null);
  const testValue = ref('');
  const testResult = ref<any>(null);
  const showCreateValidation = ref(false);

  // 模板相关
  const templateCategories = ref([
    { label: '基础模板', value: 'basic' },
    { label: '业务模板', value: 'business' },
    { label: '行业模板', value: 'industry' },
    { label: '自定义模板', value: 'custom' },
  ]);
  const selectedTemplateCategory = ref('basic');
  const templateList = ref<Template[]>([]);
  const selectedTemplate = ref<Template | null>(null);
  const showCreateTemplate = ref(false);

  // 条件显示相关
  const conditionTestResult = ref<any>(null);

  // 计算属性
  const filteredTemplates = computed(() => {
    return templateList.value.filter(
      (t) =>
        !selectedTemplateCategory.value ||
        t.category === selectedTemplateCategory.value
    );
  });

  // 监听配置变化
  watch(
    config,
    () => {
      emit('update', { ...config });
    },
    { deep: true }
  );

  // 数据字典处理
  const loadDictionaryItems = async () => {
    try {
      // 模拟API调用
      const mockItems = [
        { label: '选项A', value: 'a', enabled: true, order: 1 },
        { label: '选项B', value: 'b', enabled: true, order: 2 },
        { label: '选项C', value: 'c', enabled: false, order: 3 },
      ];
      dictionaryItems.value = mockItems;
    } catch (error) {
      Message.error('加载字典项失败');
    }
  };

  const handleDictionaryChange = async (dictionaryId: string) => {
    if (dictionaryId) {
      selectedDictionary.value =
        dictionaryList.value.find((d) => d.id === dictionaryId) || null;
      await loadDictionaryItems(dictionaryId);
    } else {
      selectedDictionary.value = null;
      dictionaryItems.value = [];
    }
  };

  const refreshDictionary = () => {
    if (config.dictionaryId) {
      loadDictionaryItems(config.dictionaryId);
    }
  };

  // 校验规则处理
  const testValidationRule = () => {
    if (!selectedValidationRule.value || !testValue.value) {
      Message.warning('请选择规则并输入测试值');
      return;
    }

    try {
      const regex = new RegExp(selectedValidationRule.value.regex);
      const valid = regex.test(testValue.value);

      testResult.value = {
        valid,
        message: valid
          ? '输入格式正确'
          : selectedValidationRule.value.errorMessage,
      };
    } catch (error) {
      testResult.value = {
        valid: false,
        message: '正则表达式错误',
      };
    }
  };

  const handleValidationRuleChange = (ruleId: string) => {
    if (ruleId) {
      selectedValidationRule.value =
        validationRuleList.value.find((r) => r.id === ruleId) || null;
    } else {
      selectedValidationRule.value = null;
      testResult.value = null;
    }
  };

  const handleTestInput = () => {
    if (selectedValidationRule.value && testValue.value) {
      testValidationRule();
    } else {
      testResult.value = null;
    }
  };

  // 模板处理
  const loadTemplatesByCategory = () => {
    // 根据分类加载模板
  };

  const selectTemplate = (template: Template) => {
    selectedTemplate.value = template;
  };

  const getCategoryColor = (category: string) => {
    const colors: Record<string, string> = {
      basic: 'blue',
      business: 'green',
      industry: 'orange',
      custom: 'purple',
    };
    return colors[category] || 'gray';
  };

  const getCategoryLabel = (category: string) => {
    const labels: Record<string, string> = {
      basic: '基础',
      business: '业务',
      industry: '行业',
      custom: '自定义',
    };
    return labels[category] || category;
  };

  const applyTemplate = () => {
    if (!selectedTemplate.value) return;

    Message.success('模板应用成功');
    // 实际应用模板逻辑
  };

  const saveAsTemplate = () => {
    showCreateTemplate.value = true;
  };

  // 条件显示处理
  const testCondition = () => {
    try {
      // 模拟条件测试
      conditionTestResult.value = {
        valid: true,
        message: '条件表达式有效',
      };
    } catch (error) {
      conditionTestResult.value = {
        valid: false,
        message: '条件表达式语法错误',
      };
    }
  };

  // 创建对话框处理
  const handleCreateDictionary = async () => {
    // 创建字典逻辑
    showCreateDictionary.value = false;
    Message.success('字典创建成功');
  };

  const handleCreateValidation = async () => {
    // 创建校验规则逻辑
    showCreateValidation.value = false;
    Message.success('校验规则创建成功');
  };

  const handleCreateTemplate = async () => {
    // 创建模板逻辑
    showCreateTemplate.value = false;
    Message.success('模板创建成功');
  };

  // 数据加载
  const loadDictionaries = async () => {
    try {
      // 模拟数据
      dictionaryList.value = [
        {
          id: '1',
          name: '服务器类型',
          code: 'server_type',
          itemCount: 5,
          items: [],
        },
        { id: '2', name: '操作系统', code: 'os_type', itemCount: 8, items: [] },
        {
          id: '3',
          name: '网络设备品牌',
          code: 'network_brand',
          itemCount: 12,
          items: [],
        },
      ];
    } catch (error) {
      Message.error('加载字典列表失败');
    }
  };

  const loadValidationRules = async () => {
    try {
      // 模拟数据
      validationRuleList.value = [
        {
          id: '1',
          name: 'IP地址格式',
          type: '正则表达式',
          regex: '^(?:[0-9]{1,3}\\.){3}[0-9]{1,3}$',
          errorMessage: '请输入有效的IP地址',
          enabled: true,
        },
        {
          id: '2',
          name: '邮箱格式',
          type: '正则表达式',
          regex: '^[\\w-\\.]+@([\\w-]+\\.)+[\\w-]{2,4}$',
          errorMessage: '请输入有效的邮箱地址',
          enabled: true,
        },
      ];
    } catch (error) {
      Message.error('加载校验规则失败');
    }
  };

  const loadTemplates = async () => {
    try {
      // 模拟数据
      templateList.value = [
        {
          id: '1',
          name: '服务器基础信息',
          category: 'basic',
          description: '包含主机名、IP地址、操作系统等基础属性',
          attributes: [],
          createdAt: '2024-01-15',
        },
        {
          id: '2',
          name: '网络设备信息',
          category: 'business',
          description: '包含设备名称、型号、端口数量等属性',
          attributes: [],
          createdAt: '2024-01-14',
        },
      ];
    } catch (error) {
      Message.error('加载模板列表失败');
    }
  };

  // 组件挂载
  onMounted(() => {
    loadDictionaries();
    loadValidationRules();
    loadTemplates();
  });
</script>

<style scoped>
  .advanced-config-panel {
    display: flex;
    flex-direction: column;
    height: 100%;
  }

  .panel-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 16px;
    border-bottom: 1px solid #e5e6eb;
    background: #fafbfc;
  }

  .panel-header h4 {
    margin: 0;
    font-size: 14px;
    font-weight: 600;
    color: #1d2129;
  }

  .panel-content {
    flex: 1;
    padding: 16px;
    overflow-y: auto;
  }

  .config-section {
    margin-bottom: 24px;
  }

  .config-section h5 {
    margin: 0 0 16px 0;
    font-size: 13px;
    font-weight: 600;
    color: #4e5969;
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }

  .config-section h6 {
    margin: 0 0 12px 0;
    font-size: 14px;
    font-weight: 600;
    color: #1d2129;
  }

  /* 字典选项样式 */
  .dictionary-option {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  .dict-name {
    font-weight: 500;
  }

  .dict-count {
    font-size: 12px;
    color: #86909c;
  }

  /* 字典预览 */
  .dictionary-preview {
    margin-top: 16px;
    border: 1px solid #e5e6eb;
    border-radius: 8px;
    overflow: hidden;
  }

  .preview-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 12px 16px;
    background: #fafbfc;
    border-bottom: 1px solid #e5e6eb;
  }

  .dictionary-items {
    max-height: 200px;
    overflow-y: auto;
    padding: 8px;
  }

  .dict-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 8px 12px;
    border-radius: 4px;
    margin-bottom: 4px;
    background: white;
    border: 1px solid #f2f3f5;
  }

  .dict-item.disabled {
    opacity: 0.6;
    background: #f7f8fa;
  }

  .item-label {
    font-weight: 500;
    color: #1d2129;
  }

  .item-value {
    font-size: 12px;
    color: #86909c;
    font-family: monospace;
  }

  .dictionary-settings {
    padding: 16px;
    border-top: 1px solid #f2f3f5;
  }

  /* 校验规则样式 */
  .validation-option {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  .rule-name {
    font-weight: 500;
  }

  .rule-type {
    font-size: 12px;
    color: #86909c;
  }

  .validation-preview {
    margin-top: 16px;
    border: 1px solid #e5e6eb;
    border-radius: 8px;
    overflow: hidden;
  }

  .rule-details {
    padding: 16px;
  }

  .rule-item {
    display: flex;
    align-items: flex-start;
    margin-bottom: 12px;
    gap: 8px;
  }

  .rule-item:last-child {
    margin-bottom: 0;
  }

  .rule-item .label {
    min-width: 100px;
    font-size: 14px;
    color: #4e5969;
    font-weight: 500;
  }

  .rule-item .value {
    flex: 1;
    font-size: 14px;
    color: #1d2129;
  }

  .regex-code {
    background: #f2f3f5;
    border: 1px solid #e5e6eb;
    border-radius: 4px;
    padding: 4px 8px;
    font-family: monospace;
    font-size: 12px;
    color: #d46b08;
  }

  .validation-test {
    padding: 16px;
    border-top: 1px solid #f2f3f5;
    background: #fafbfc;
  }

  .test-result {
    margin-top: 12px;
  }

  /* 模板样式 */
  .template-list {
    display: flex;
    flex-direction: column;
    gap: 12px;
    max-height: 400px;
    overflow-y: auto;
    margin-bottom: 16px;
  }

  .template-card {
    border: 1px solid #e5e6eb;
    border-radius: 8px;
    padding: 16px;
    cursor: pointer;
    transition: all 0.2s;
  }

  .template-card:hover {
    border-color: #1890ff;
    box-shadow: 0 2px 8px rgba(24, 144, 255, 0.1);
  }

  .template-card.selected {
    border-color: #1890ff;
    background: #f0f8ff;
  }

  .template-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 8px;
  }

  .template-name {
    font-size: 14px;
    font-weight: 600;
    color: #1d2129;
  }

  .template-description {
    font-size: 13px;
    color: #4e5969;
    margin-bottom: 12px;
    line-height: 1.4;
  }

  .template-stats {
    display: flex;
    gap: 16px;
  }

  .stat-item {
    display: flex;
    align-items: center;
    gap: 4px;
    font-size: 12px;
    color: #86909c;
  }

  .template-actions {
    display: flex;
    gap: 8px;
    flex-wrap: wrap;
  }

  /* 条件显示样式 */
  .conditional-config {
    margin-top: 16px;
    padding: 16px;
    background: #fafbfc;
    border: 1px solid #e5e6eb;
    border-radius: 8px;
  }

  .simple-condition,
  .advanced-condition {
    margin-top: 16px;
  }

  .expression-help {
    margin-top: 12px;
    padding: 12px;
    background: #f0f8ff;
    border: 1px solid #bae7ff;
    border-radius: 6px;
  }

  .expression-help h6 {
    margin: 0 0 8px 0;
    font-size: 13px;
    color: #1d2129;
  }

  .expression-help ul {
    margin: 0;
    padding-left: 16px;
  }

  .expression-help li {
    font-size: 12px;
    color: #4e5969;
    line-height: 1.4;
    margin-bottom: 4px;
  }

  .condition-test {
    margin-top: 16px;
    padding-top: 16px;
    border-top: 1px solid #e5e6eb;
  }

  /* 创建按钮 */
  .create-dictionary,
  .create-validation {
    margin-top: 16px;
    padding-top: 16px;
    border-top: 1px solid #f2f3f5;
  }

  /* 响应式设计 */
  @media (max-width: 768px) {
    .panel-content {
      padding: 12px;
    }

    .dictionary-option,
    .validation-option {
      flex-direction: column;
      align-items: flex-start;
      gap: 4px;
    }

    .template-header {
      flex-direction: column;
      align-items: flex-start;
      gap: 8px;
    }

    .template-stats {
      flex-direction: column;
      gap: 8px;
    }

    .template-actions {
      flex-direction: column;
    }

    .rule-item {
      flex-direction: column;
      align-items: flex-start;
      gap: 4px;
    }

    .rule-item .label {
      min-width: auto;
    }
  }

  /* 标签页样式优化 */
  :deep(.arco-tabs-content) {
    padding-top: 16px;
  }

  :deep(.arco-tabs-tab) {
    font-size: 13px;
  }

  /* 表单项样式 */
  :deep(.arco-form-item) {
    margin-bottom: 16px;
  }

  :deep(.arco-form-item-label) {
    font-size: 13px;
    font-weight: 500;
    color: #1d2129;
  }

  /* 警告框样式 */
  :deep(.arco-alert) {
    border-radius: 6px;
  }
</style>
