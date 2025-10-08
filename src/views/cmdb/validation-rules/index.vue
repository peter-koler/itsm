<template>
  <div class="validation-rules-container">
    <!-- 顶部操作区 -->
    <div class="header-actions">
      <div class="left-actions">
        <a-input-search
          v-model="searchForm.name"
          :placeholder="$t('cmdb.validationRules.searchPlaceholder')"
          style="width: 300px"
          allow-clear
          @search="handleSearch"
          @clear="handleSearch"
        />
      </div>
      <div class="right-actions">
        <a-button type="primary" @click="handleCreate">
          <template #icon>
            <icon-plus />
          </template>
          {{ $t('cmdb.validationRules.create') }}
        </a-button>
        <a-button
          :disabled="selectedRowKeys.length === 0"
          @click="handleBatchDelete"
        >
          <template #icon>
            <icon-delete />
          </template>
          {{ $t('cmdb.validationRules.batchDelete') }}
        </a-button>
      </div>
    </div>

    <!-- 校验规则列表 -->
    <div class="table-container">
      <a-table
        :columns="columns"
        :data="tableData"
        :loading="loading"
        :pagination="pagination"
        :row-selection="rowSelection"
        @page-change="handlePageChange"
        @page-size-change="handlePageSizeChange"
      >
        <template #regex="{ record }">
          <a-tooltip :content="record.regex">
            <div class="regex-cell">
              {{ record.regex }}
            </div>
          </a-tooltip>
        </template>
        <template #description="{ record }">
          <span>{{ record.description || '-' }}</span>
        </template>
        <template #actions="{ record }">
          <a-space>
            <a-button type="text" size="small" @click="handleEdit(record)">
              <template #icon>
                <icon-edit />
              </template>
            </a-button>
            <a-button
              type="text"
              size="small"
              status="danger"
              @click="handleDelete(record)"
            >
              <template #icon>
                <icon-delete />
              </template>
            </a-button>
          </a-space>
        </template>
      </a-table>
    </div>

    <!-- 新增/编辑弹窗 -->
    <a-modal
      v-model:visible="modalVisible"
      :title="modalTitle"
      :width="600"
      @ok="handleSubmit"
      @cancel="handleCancel"
    >
      <a-form
        ref="formRef"
        :model="formData"
        :rules="formRules"
        layout="vertical"
      >
        <a-form-item field="name" :label="$t('cmdb.validationRules.name')">
          <a-input
            v-model="formData.name"
            :placeholder="$t('cmdb.validationRules.namePlaceholder')"
          />
        </a-form-item>
        <a-form-item field="rule_id" :label="$t('cmdb.validationRules.ruleId')">
          <a-input
            v-model="formData.rule_id"
            :placeholder="$t('cmdb.validationRules.ruleIdPlaceholder')"
          />
        </a-form-item>
        <a-form-item field="regex" :label="$t('cmdb.validationRules.regex')">
          <a-input
            v-model="formData.regex"
            :placeholder="$t('cmdb.validationRules.regexPlaceholder')"
          />
          <div class="regex-test">
            <a-input
              v-model="testString"
              :placeholder="$t('cmdb.validationRules.testStringPlaceholder')"
              style="margin-top: 8px"
            />
            <a-button
              size="small"
              style="margin-top: 4px"
              @click="handleTestRegex"
            >
              {{ $t('cmdb.validationRules.testRegex') }}
            </a-button>
            <div v-if="testResult !== null" class="test-result">
              <a-tag :color="testResult ? 'green' : 'red'">
                {{
                  testResult
                    ? $t('cmdb.validationRules.testPass')
                    : $t('cmdb.validationRules.testFail')
                }}
              </a-tag>
            </div>
          </div>
        </a-form-item>
        <a-form-item
          field="description"
          :label="$t('cmdb.validationRules.description')"
        >
          <a-textarea
            v-model="formData.description"
            :placeholder="$t('cmdb.validationRules.descriptionPlaceholder')"
            :rows="3"
          />
        </a-form-item>
      </a-form>
    </a-modal>
  </div>
</template>

<script setup lang="ts">
  import { ref, reactive, computed, onMounted } from 'vue';
  import { useI18n } from 'vue-i18n';
  import { Message } from '@arco-design/web-vue';
  import { IconPlus, IconDelete, IconEdit } from '@arco-design/web-vue/es/icon';
  import {
    queryValidationRules,
    createValidationRule,
    updateValidationRule,
    testValidationRule,
    type ValidationRule,
    type ValidationRuleCreate,
  } from '@/api/cmdb';

  const { t } = useI18n();

  // 响应式数据
  const loading = ref(false);
  const tableData = ref<ValidationRule[]>([]);
  const selectedRowKeys = ref<number[]>([]);
  const modalVisible = ref(false);
  const isEdit = ref(false);
  const editId = ref<number>();
  const testString = ref('');
  const testResult = ref<boolean | null>(null);

  // 搜索表单
  const searchForm = reactive({
    name: '',
  });

  // 分页配置
  const pagination = reactive({
    current: 1,
    pageSize: 20,
    total: 0,
    showTotal: true,
    showPageSize: true,
  });

  // 表单数据
  const formData = reactive<ValidationRuleCreate>({
    name: '',
    rule_id: '',
    regex: '',
    description: '',
  });

  // 表单引用
  const formRef = ref();

  // 表格列配置
  const columns = computed(() => [
    {
      title: t('cmdb.validationRules.name'),
      dataIndex: 'name',
      width: 200,
    },
    {
      title: t('cmdb.validationRules.ruleId'),
      dataIndex: 'rule_id',
      width: 150,
    },
    {
      title: t('cmdb.validationRules.regex'),
      dataIndex: 'regex',
      slotName: 'regex',
      width: 300,
    },
    {
      title: t('cmdb.validationRules.description'),
      dataIndex: 'description',
      slotName: 'description',
    },
    {
      title: t('common.actions'),
      slotName: 'actions',
      width: 120,
      align: 'center',
    },
  ]);

  // 表单验证规则
  const formRules = computed(() => ({
    name: [{ required: true, message: t('cmdb.validationRules.nameRequired') }],
    rule_id: [
      { required: true, message: t('cmdb.validationRules.ruleIdRequired') },
    ],
    regex: [
      { required: true, message: t('cmdb.validationRules.regexRequired') },
      {
        validator: (value: string, callback: (error?: string) => void) => {
          if (value) {
            try {
              // eslint-disable-next-line no-new
              new RegExp(value);
            } catch (e) {
              callback(t('cmdb.validationRules.regexInvalid'));
            }
          } else {
            callback();
          }
        },
      },
    ],
  }));

  // 行选择配置
  const rowSelection = reactive({
    type: 'checkbox',
    showCheckedAll: true,
    onSelect: (rowKeys: number[]) => {
      selectedRowKeys.value = rowKeys;
    },
    onSelectAll: (selected: boolean) => {
      if (selected) {
        selectedRowKeys.value = tableData.value.map((item) => item.id);
      } else {
        selectedRowKeys.value = [];
      }
    },
  });

  // 弹窗标题
  const modalTitle = computed(() => {
    return isEdit.value
      ? t('cmdb.validationRules.edit')
      : t('cmdb.validationRules.create');
  });

  // 获取数据
  const fetchData = async () => {
    loading.value = true;
    try {
      const { data } = await queryValidationRules({
        keyword: searchForm.name || undefined,
        page: pagination.current,
        size: pagination.pageSize,
      });

      tableData.value = data.items;
      pagination.total = data.total;
    } catch (error) {
      // console.error('获取校验规则列表失败:', error);
      Message.error(t('cmdb.validationRules.fetchError'));
    } finally {
      loading.value = false;
    }
  };

  // 搜索
  const handleSearch = () => {
    pagination.current = 1;
    fetchData();
  };

  // 分页变化
  const handlePageChange = (page: number) => {
    pagination.current = page;
    fetchData();
  };

  const handlePageSizeChange = (pageSize: number) => {
    pagination.pageSize = pageSize;
    pagination.current = 1;
    fetchData();
  };

  // 重置表单
  const resetForm = () => {
    Object.assign(formData, {
      name: '',
      rule_id: '',
      regex: '',
      description: '',
    });
  };

  // 新增
  const handleCreate = () => {
    isEdit.value = false;
    editId.value = undefined;
    resetForm();
    modalVisible.value = true;
  };

  // 编辑
  const handleEdit = (record: ValidationRule) => {
    isEdit.value = true;
    editId.value = record.id;
    Object.assign(formData, {
      name: record.name,
      rule_id: record.rule_id,
      regex: record.regex,
      description: record.description,
    });
    modalVisible.value = true;
  };

  // 保存
  const handleSubmit = async () => {
    if (!formRef.value) return;

    const valid = await formRef.value.validate();
    if (!valid) return;

    try {
      if (isEdit.value && editId.value) {
        await updateValidationRule(editId.value, formData);
        Message.success(t('cmdb.validationRules.updateSuccess'));
      } else {
        await createValidationRule(formData);
        Message.success(t('cmdb.validationRules.createSuccess'));
      }

      modalVisible.value = false;
      fetchData();
    } catch (error) {
      // console.error('保存校验规则失败:', error);
      Message.error(t('cmdb.validationRules.saveError'));
    }
  };

  // 取消
  const handleCancel = () => {
    modalVisible.value = false;
    resetForm();
  };

  // 测试正则表达式
  const handleTestRegex = async () => {
    if (!formData.regex || !testString.value) {
      Message.warning(t('cmdb.validationRules.testInputRequired'));
      return;
    }

    try {
      const response = await testValidationRule({
        rule_type: 'regex',
        rule_expression: formData.regex,
        test_value: testString.value,
      });
      testResult.value = response.data;
    } catch (error) {
      Message.error('测试失败');
      testResult.value = { valid: false, message: '测试失败' };
    }
  };

  // 初始化
  onMounted(() => {
    fetchData();
  });
</script>

<style scoped lang="less">
  .validation-rules-container {
    padding: 20px;
    background: #fff;
    border-radius: 4px;
  }

  .header-actions {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;

    .right-actions {
      display: flex;
      gap: 12px;
    }
  }

  .table-container {
    .regex-cell {
      max-width: 280px;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
  }

  .regex-test {
    .test-result {
      margin-top: 8px;
    }
  }
</style>
