<template>
  <div class="group-config-panel">
    <div class="config-form">
      <a-form :model="formData" layout="vertical" @submit="handleSubmit">
        <!-- 基本信息 -->
        <div class="config-section">
          <h4>基本信息</h4>

          <a-form-item
            field="name"
            label="分组名称"
            :rules="[{ required: true, message: '请输入分组名称' }]"
          >
            <a-input
              v-model="formData.name"
              placeholder="请输入分组名称"
              @input="handleUpdate"
            />
          </a-form-item>

          <a-form-item field="description" label="分组描述">
            <a-textarea
              v-model="formData.description"
              placeholder="请输入分组描述"
              :rows="3"
              @input="handleUpdate"
            />
          </a-form-item>
        </div>

        <!-- 显示设置 -->
        <div class="config-section">
          <h4>显示设置</h4>

          <a-form-item field="collapsed" label="默认折叠">
            <a-switch v-model="formData.collapsed" @change="handleUpdate" />
            <template #extra>
              <div class="form-extra"> 启用后，分组在表单中默认为折叠状态 </div>
            </template>
          </a-form-item>

          <a-form-item field="style" label="显示样式">
            <a-select
              v-model="formData.style"
              placeholder="选择显示样式"
              @change="handleUpdate"
            >
              <a-option value="default">默认样式</a-option>
              <a-option value="card">卡片样式</a-option>
              <a-option value="border">边框样式</a-option>
              <a-option value="plain">简洁样式</a-option>
            </a-select>
          </a-form-item>

          <a-form-item field="columns" label="列数设置">
            <a-select
              v-model="formData.columns"
              placeholder="选择列数"
              @change="handleUpdate"
            >
              <a-option :value="1">1列</a-option>
              <a-option :value="2">2列</a-option>
              <a-option :value="3">3列</a-option>
              <a-option :value="4">4列</a-option>
            </a-select>
            <template #extra>
              <div class="form-extra"> 设置分组内属性的默认列数布局 </div>
            </template>
          </a-form-item>
        </div>

        <!-- 权限设置 -->
        <div class="config-section">
          <h4>权限设置</h4>

          <a-form-item field="visible" label="是否可见">
            <a-switch v-model="formData.visible" @change="handleUpdate" />
            <template #extra>
              <div class="form-extra"> 控制分组在表单中是否显示 </div>
            </template>
          </a-form-item>

          <a-form-item field="editable" label="是否可编辑">
            <a-switch v-model="formData.editable" @change="handleUpdate" />
            <template #extra>
              <div class="form-extra"> 控制分组内的属性是否可以编辑 </div>
            </template>
          </a-form-item>

          <a-form-item field="roles" label="可见角色">
            <a-select
              v-model="formData.roles"
              placeholder="选择可见角色"
              multiple
              allow-clear
              @change="handleUpdate"
            >
              <a-option value="admin">管理员</a-option>
              <a-option value="user">普通用户</a-option>
              <a-option value="viewer">查看者</a-option>
            </a-select>
            <template #extra>
              <div class="form-extra"> 只有选中的角色才能看到此分组 </div>
            </template>
          </a-form-item>
        </div>

        <!-- 条件显示 -->
        <div class="config-section">
          <h4>条件显示</h4>

          <a-form-item field="conditional" label="启用条件显示">
            <a-switch
              v-model="formData.conditional"
              @change="handleConditionalChange"
            />
            <template #extra>
              <div class="form-extra"> 根据其他字段的值决定是否显示此分组 </div>
            </template>
          </a-form-item>

          <a-form-item
            v-if="formData.conditional"
            field="conditionRule"
            label="显示条件"
          >
            <a-textarea
              v-model="formData.conditionRule"
              placeholder="例如: field1 == 'value1' && field2 > 10"
              :rows="3"
              @input="handleUpdate"
            />
            <template #extra>
              <div class="form-extra">
                使用JavaScript表达式语法，支持 ==, !=, &gt;, &lt;, &gt;=, &lt;=,
                &amp;&amp;, || 等操作符
              </div>
            </template>
          </a-form-item>

          <div v-if="formData.conditional" class="condition-help">
            <a-alert type="info" show-icon>
              <template #icon>
                <icon-info-circle />
              </template>
              <div>
                <div class="alert-title">条件表达式说明：</div>
                <ul class="condition-examples">
                  <li>单个条件：<code>status == 'active'</code></li>
                  <li
                    >多个条件：<code
                      >type == 'server' &amp;&amp; status != 'deleted'</code
                    ></li
                  >
                  <li
                    >数值比较：<code
                      >price &gt; 100 &amp;&amp; price &lt;= 1000</code
                    ></li
                  >
                  <li>包含判断：<code>tags.includes('important')</code></li>
                </ul>
              </div>
            </a-alert>
          </div>
        </div>

        <!-- 属性统计 -->
        <div class="config-section">
          <h4>分组统计</h4>

          <div class="group-stats">
            <div class="stat-item">
              <div class="stat-label">属性数量</div>
              <div class="stat-value">{{ group.attributes?.length || 0 }}</div>
            </div>

            <div class="stat-item">
              <div class="stat-label">必填属性</div>
              <div class="stat-value">{{ getRequiredCount() }}</div>
            </div>

            <div class="stat-item">
              <div class="stat-label">可选属性</div>
              <div class="stat-value">{{ getOptionalCount() }}</div>
            </div>
          </div>
        </div>

        <!-- 属性列表 -->
        <div class="config-section">
          <h4>包含属性</h4>

          <div
            v-if="group.attributes && group.attributes.length > 0"
            class="attributes-list"
          >
            <div
              v-for="attribute in group.attributes"
              :key="attribute.id"
              class="attribute-item"
            >
              <div class="attribute-info">
                <div class="attribute-name">
                  {{ attribute.name }}
                  <span v-if="attribute.required" class="required">*</span>
                </div>
                <div class="attribute-type">{{
                  getTypeLabel(attribute.type)
                }}</div>
              </div>

              <div class="attribute-actions">
                <a-tag :color="getLayoutColor(attribute.layout)">
                  {{ getLayoutLabel(attribute.layout) }}
                </a-tag>
              </div>
            </div>
          </div>

          <div v-else class="empty-attributes">
            <a-empty description="此分组暂无属性">
              <template #image>
                <icon-folder :size="48" />
              </template>
            </a-empty>
          </div>
        </div>
      </a-form>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { reactive, watch } from 'vue';

  interface Props {
    group: any;
  }

  const props = defineProps<Props>();

  const emit = defineEmits<{
    update: [updates: any];
  }>();

  // 表单数据
  const formData = reactive({
    name: '',
    description: '',
    collapsed: false,
    style: 'default',
    columns: 2,
    visible: true,
    editable: true,
    roles: [],
    conditional: false,
    conditionRule: '',
    ...props.group,
  });

  // 方法
  const handleUpdate = () => {
    emit('update', { ...formData });
  };

  const handleConditionalChange = (enabled: boolean) => {
    if (!enabled) {
      formData.conditionRule = '';
    }
    handleUpdate();
  };

  const handleSubmit = () => {
    // 表单提交处理
  };

  const getRequiredCount = () => {
    if (!props.group.attributes) return 0;
    return props.group.attributes.filter((attr: any) => attr.required).length;
  };

  const getOptionalCount = () => {
    if (!props.group.attributes) return 0;
    return props.group.attributes.filter((attr: any) => !attr.required).length;
  };

  const getTypeLabel = (type: string) => {
    const typeMap: Record<string, string> = {
      'text': '单行文本',
      'textarea': '多行文本',
      'select': '下拉选择',
      'radio': '单选',
      'checkbox': '多选',
      'switch': '开关',
      'number': '数字',
      'number-range': '数字范围',
      'date': '日期',
      'user': '人员',
      'reference': '引用',
      'image': '图片',
      'file': '附件',
      'table': '表格',
    };
    return typeMap[type] || type;
  };

  const getLayoutLabel = (layout: string) => {
    const layoutMap: Record<string, string> = {
      '1-4': '1/4',
      '1-3': '1/3',
      '1-2': '1/2',
      '1-1': '1/1',
    };
    return layoutMap[layout] || '1/2';
  };

  const getLayoutColor = (layout: string) => {
    const colorMap: Record<string, string> = {
      '1-4': 'blue',
      '1-3': 'green',
      '1-2': 'orange',
      '1-1': 'red',
    };
    return colorMap[layout] || 'gray';
  };

  // 监听属性变化
  watch(
    () => props.group,
    (newGroup) => {
      Object.assign(formData, newGroup);
    },
    { deep: true }
  );
</script>

<style lang="less" scoped>
  .group-config-panel {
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
    font-size: 12px;
    color: #86909c;
    margin-top: 4px;
  }

  .condition-help {
    margin-top: 16px;

    .alert-title {
      font-weight: 500;
      margin-bottom: 8px;
    }

    .condition-examples {
      margin: 0;
      padding-left: 16px;

      li {
        margin-bottom: 4px;
        font-size: 12px;

        code {
          background: #f2f3f5;
          padding: 2px 6px;
          border-radius: 4px;
          font-family: 'Monaco', 'Consolas', monospace;
        }
      }
    }
  }

  .group-stats {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 16px;
  }

  .stat-item {
    text-align: center;
    padding: 16px;
    background: #fafbfc;
    border: 1px solid #e5e6eb;
    border-radius: 6px;
  }

  .stat-label {
    font-size: 12px;
    color: #86909c;
    margin-bottom: 4px;
  }

  .stat-value {
    font-size: 20px;
    font-weight: 600;
    color: #1d2129;
  }

  .attributes-list {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .attribute-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 12px;
    background: #fafbfc;
    border: 1px solid #e5e6eb;
    border-radius: 6px;
  }

  .attribute-info {
    flex: 1;
  }

  .attribute-name {
    font-size: 14px;
    font-weight: 500;
    color: #1d2129;
    margin-bottom: 4px;
  }

  .required {
    color: #f53f3f;
    margin-left: 2px;
  }

  .attribute-type {
    font-size: 12px;
    color: #86909c;
  }

  .attribute-actions {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .empty-attributes {
    display: flex;
    align-items: center;
    justify-content: center;
    height: 120px;
    border: 1px dashed #e5e6eb;
    border-radius: 6px;
    color: #86909c;
  }
</style>
