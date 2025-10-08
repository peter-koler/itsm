<template>
  <div class="template-manager">
    <div class="manager-header">
      <h4>属性模板</h4>
      <a-button size="small" type="primary" @click="showCreateDialog = true">
        <icon-plus />
        新建模板
      </a-button>
    </div>

    <div class="templates-grid">
      <div
        v-for="template in templates"
        :key="template.id"
        class="template-card"
        :class="{ selected: selectedTemplate?.id === template.id }"
        @click="selectTemplate(template)"
      >
        <div class="card-header">
          <div class="template-info">
            <h5>{{ template.name }}</h5>
            <p class="template-desc">{{
              template.description || '暂无描述'
            }}</p>
          </div>
          <div class="card-actions">
            <a-button
              size="mini"
              type="text"
              @click.stop="editTemplate(template)"
            >
              <icon-edit />
            </a-button>
            <a-button
              size="mini"
              type="text"
              status="danger"
              @click.stop="deleteTemplate(template.id)"
            >
              <icon-delete />
            </a-button>
          </div>
        </div>

        <div class="card-content">
          <div class="template-category">
            <a-tag size="small" color="blue">{{ template.category }}</a-tag>
          </div>

          <div class="attributes-preview">
            <div class="preview-title"
              >包含属性 ({{ template.attributes.length }})</div
            >
            <div class="attributes-list">
              <a-tag
                v-for="attr in template.attributes.slice(0, 3)"
                :key="attr.name"
                size="mini"
                class="attr-tag"
              >
                {{ attr.name }}
              </a-tag>
              <span v-if="template.attributes.length > 3" class="more-count">
                +{{ template.attributes.length - 3 }}
              </span>
            </div>
          </div>
        </div>

        <div class="card-footer">
          <a-button
            size="small"
            type="primary"
            @click.stop="applyTemplate(template)"
          >
            <icon-check />
            应用模板
          </a-button>
        </div>
      </div>

      <!-- 空状态 -->
      <div v-if="templates.length === 0" class="empty-templates">
        <icon-folder-add :size="48" />
        <p>暂无模板</p>
        <a-button type="primary" @click="showCreateDialog = true">
          创建第一个模板
        </a-button>
      </div>
    </div>

    <!-- 创建/编辑模板对话框 -->
    <a-modal
      v-model:visible="showCreateDialog"
      :title="editingTemplate ? '编辑模板' : '新建模板'"
      width="800px"
      @ok="saveTemplate"
      @cancel="resetForm"
    >
      <a-form :model="templateForm" layout="vertical">
        <a-row :gutter="16">
          <a-col :span="12">
            <a-form-item
              field="name"
              label="模板名称"
              :rules="[{ required: true, message: '请输入模板名称' }]"
            >
              <a-input
                v-model="templateForm.name"
                placeholder="请输入模板名称"
              />
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item field="category" label="模板分类">
              <a-select
                v-model="templateForm.category"
                placeholder="选择或输入分类"
                allow-create
              >
                <a-option
                  v-for="category in templateCategories"
                  :key="category"
                  :value="category"
                >
                  {{ category }}
                </a-option>
              </a-select>
            </a-form-item>
          </a-col>
        </a-row>

        <a-form-item field="description" label="模板描述">
          <a-textarea
            v-model="templateForm.description"
            placeholder="请输入模板描述"
            :rows="2"
          />
        </a-form-item>

        <a-form-item field="attributes" label="模板属性">
          <div class="attributes-config">
            <div class="config-header">
              <span>配置模板属性</span>
              <a-button size="small" type="dashed" @click="addAttribute">
                <icon-plus />
                添加属性
              </a-button>
            </div>

            <div class="attributes-list">
              <div
                v-for="(attr, index) in templateForm.attributes"
                :key="index"
                class="attribute-item"
              >
                <div class="attr-basic">
                  <a-input
                    v-model="attr.name"
                    placeholder="属性名称"
                    style="flex: 1"
                  />
                  <a-select
                    v-model="attr.type"
                    placeholder="属性类型"
                    style="width: 120px"
                  >
                    <a-option
                      v-for="type in attributeTypes"
                      :key="type.value"
                      :value="type.value"
                    >
                      {{ type.label }}
                    </a-option>
                  </a-select>
                  <a-switch
                    v-model="attr.required"
                    checked-text="必填"
                    unchecked-text="选填"
                  />
                  <a-button
                    size="mini"
                    type="text"
                    status="danger"
                    @click="removeAttribute(index)"
                  >
                    <icon-delete />
                  </a-button>
                </div>

                <div class="attr-advanced">
                  <a-row :gutter="8">
                    <a-col :span="8">
                      <a-input
                        v-model="attr.code"
                        placeholder="属性标识"
                        size="small"
                      />
                    </a-col>
                    <a-col :span="8">
                      <a-select
                        v-model="attr.layout"
                        placeholder="布局"
                        size="small"
                      >
                        <a-option value="1/4">1/4</a-option>
                        <a-option value="1/3">1/3</a-option>
                        <a-option value="1/2">1/2</a-option>
                        <a-option value="1/1">1/1</a-option>
                      </a-select>
                    </a-col>
                    <a-col :span="8">
                      <a-input
                        v-model="attr.description"
                        placeholder="描述"
                        size="small"
                      />
                    </a-col>
                  </a-row>

                  <!-- 控件特定配置 -->
                  <div
                    v-if="['text', 'textarea'].includes(attr.type)"
                    class="attr-config"
                  >
                    <a-input
                      v-model="attr.config.placeholder"
                      placeholder="占位符"
                      size="small"
                    />
                    <a-input-number
                      v-model="attr.config.maxLength"
                      placeholder="最大长度"
                      size="small"
                      :min="1"
                    />
                  </div>

                  <div
                    v-else-if="
                      ['select', 'radio', 'checkbox'].includes(attr.type)
                    "
                    class="attr-config"
                  >
                    <a-input
                      v-model="attr.config.placeholder"
                      placeholder="占位符"
                      size="small"
                    />
                    <a-select
                      v-model="attr.config.dictionaryId"
                      placeholder="数据字典"
                      size="small"
                      allow-clear
                    >
                      <a-option
                        v-for="dict in dictionaries"
                        :key="dict.id"
                        :value="dict.id"
                      >
                        {{ dict.name }}
                      </a-option>
                    </a-select>
                  </div>

                  <div v-else-if="attr.type === 'number'" class="attr-config">
                    <a-input-number
                      v-model="attr.config.min"
                      placeholder="最小值"
                      size="small"
                    />
                    <a-input-number
                      v-model="attr.config.max"
                      placeholder="最大值"
                      size="small"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </a-form-item>
      </a-form>
    </a-modal>

    <!-- 模板预览对话框 -->
    <a-modal
      v-model:visible="showPreviewDialog"
      title="模板预览"
      width="600px"
      :footer="false"
    >
      <div v-if="previewTemplate" class="template-preview">
        <div class="preview-header">
          <h4>{{ previewTemplate.name }}</h4>
          <p>{{ previewTemplate.description }}</p>
        </div>

        <div class="preview-attributes">
          <a-table
            :data="previewTemplate.attributes"
            :pagination="false"
            size="small"
          >
            <template #columns>
              <a-table-column title="属性名称" data-index="name" />
              <a-table-column title="属性类型" data-index="type">
                <template #cell="{ record }">
                  {{ getTypeLabel(record.type) }}
                </template>
              </a-table-column>
              <a-table-column title="是否必填" data-index="required" width="80">
                <template #cell="{ record }">
                  <a-tag :color="record.required ? 'red' : 'gray'" size="small">
                    {{ record.required ? '必填' : '选填' }}
                  </a-tag>
                </template>
              </a-table-column>
              <a-table-column title="布局" data-index="layout" width="60" />
            </template>
          </a-table>
        </div>
      </div>
    </a-modal>
  </div>
</template>

<script setup lang="ts">
  import { ref, reactive, computed, onMounted } from 'vue';
  import { Message, Modal } from '@arco-design/web-vue';
  import { useDictionaryStore } from '@/store/modules/dictionary';

  // Props & Emits
  const emit = defineEmits<{
    templateApplied: [template: any];
  }>();

  // Stores
  const dictionaryStore = useDictionaryStore();

  // 响应式数据
  const templates = ref<any[]>([]);
  const selectedTemplate = ref<any>(null);
  const showCreateDialog = ref(false);
  const showPreviewDialog = ref(false);
  const editingTemplate = ref<any>(null);
  const previewTemplate = ref<any>(null);

  const templateForm = reactive({
    name: '',
    category: '',
    description: '',
    attributes: [] as any[],
  });

  // 属性类型选项
  const attributeTypes = [
    { label: '单行文本', value: 'text' },
    { label: '多行文本', value: 'textarea' },
    { label: '数字', value: 'number' },
    { label: '下拉选择', value: 'select' },
    { label: '单选', value: 'radio' },
    { label: '多选', value: 'checkbox' },
    { label: '开关', value: 'switch' },
    { label: '日期', value: 'date' },
    { label: '日期时间', value: 'datetime' },
    { label: '文件上传', value: 'upload' },
    { label: '关联引用', value: 'reference' },
  ];

  // 计算属性
  const templateCategories = computed(() => {
    const categories = new Set(templates.value.map((t) => t.category));
    return Array.from(categories).filter(Boolean);
  });

  const dictionaries = computed(() => dictionaryStore.dictionaries);

  // 方法
  const loadTemplates = async () => {
    try {
      // 模拟加载模板数据
      templates.value = [
        {
          id: '1',
          name: '用户基本信息',
          category: '用户管理',
          description: '用户基本信息模板，包含姓名、性别、年龄等基础字段',
          attributes: [
            {
              name: '姓名',
              code: 'name',
              type: 'text',
              required: true,
              layout: '1/2',
              description: '用户真实姓名',
              config: { placeholder: '请输入姓名', maxLength: 50 },
            },
            {
              name: '性别',
              code: 'gender',
              type: 'radio',
              required: true,
              layout: '1/2',
              description: '用户性别',
              config: { dictionaryId: '1' },
            },
            {
              name: '年龄',
              code: 'age',
              type: 'number',
              required: false,
              layout: '1/4',
              description: '用户年龄',
              config: { min: 0, max: 150 },
            },
            {
              name: '手机号',
              code: 'phone',
              type: 'text',
              required: true,
              layout: '1/2',
              description: '联系手机号',
              config: { placeholder: '请输入手机号', validationRuleId: '1' },
            },
          ],
        },
        {
          id: '2',
          name: '设备基本信息',
          category: '设备管理',
          description: '设备基本信息模板，包含设备名称、型号、状态等字段',
          attributes: [
            {
              name: '设备名称',
              code: 'device_name',
              type: 'text',
              required: true,
              layout: '1/2',
              description: '设备名称',
              config: { placeholder: '请输入设备名称', maxLength: 100 },
            },
            {
              name: '设备型号',
              code: 'device_model',
              type: 'text',
              required: true,
              layout: '1/2',
              description: '设备型号',
              config: { placeholder: '请输入设备型号', maxLength: 50 },
            },
            {
              name: '设备状态',
              code: 'device_status',
              type: 'select',
              required: true,
              layout: '1/3',
              description: '设备当前状态',
              config: {
                placeholder: '请选择设备状态',
                options: [
                  { label: '正常', value: 'normal' },
                  { label: '故障', value: 'fault' },
                  { label: '维修中', value: 'repairing' },
                  { label: '报废', value: 'scrapped' },
                ],
              },
            },
            {
              name: '购买日期',
              code: 'purchase_date',
              type: 'date',
              required: false,
              layout: '1/3',
              description: '设备购买日期',
              config: { format: 'YYYY-MM-DD' },
            },
          ],
        },
      ];
    } catch (error) {
      console.error('加载模板失败:', error);
    }
  };

  const selectTemplate = (template: any) => {
    selectedTemplate.value = template;
    previewTemplate.value = template;
    showPreviewDialog.value = true;
  };

  const editTemplate = (template: any) => {
    editingTemplate.value = template;
    Object.assign(templateForm, {
      ...template,
      attributes: [...template.attributes],
    });
    showCreateDialog.value = true;
  };

  const deleteTemplate = (templateId: string) => {
    Modal.confirm({
      title: '确认删除',
      content: '确定要删除这个模板吗？',
      onOk: () => {
        const index = templates.value.findIndex((t) => t.id === templateId);
        if (index !== -1) {
          templates.value.splice(index, 1);
          Message.success('模板删除成功');
        }
      },
    });
  };

  const applyTemplate = (template: any) => {
    emit('templateApplied', template);
    Message.success(`已应用模板：${template.name}`);
  };

  const resetForm = () => {
    editingTemplate.value = null;
    Object.assign(templateForm, {
      name: '',
      category: '',
      description: '',
      attributes: [],
    });
  };

  const saveTemplate = () => {
    if (!templateForm.name) {
      Message.error('请输入模板名称');
      return;
    }

    if (templateForm.attributes.length === 0) {
      Message.error('请至少添加一个属性');
      return;
    }

    try {
      if (editingTemplate.value) {
        // 更新模板
        const index = templates.value.findIndex(
          (t) => t.id === editingTemplate.value.id
        );
        if (index !== -1) {
          templates.value[index] = {
            ...editingTemplate.value,
            ...templateForm,
            updatedAt: new Date().toISOString(),
          };
        }
        Message.success('模板更新成功');
      } else {
        // 创建模板
        const newTemplate = {
          id: Date.now().toString(),
          ...templateForm,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        templates.value.push(newTemplate);
        Message.success('模板创建成功');
      }

      resetForm();
      showCreateDialog.value = false;
    } catch (error) {
      Message.error('保存失败');
    }
  };

  const addAttribute = () => {
    templateForm.attributes.push({
      name: '',
      code: '',
      type: 'text',
      required: false,
      layout: '1/2',
      description: '',
      config: {},
    });
  };

  const removeAttribute = (index: number) => {
    templateForm.attributes.splice(index, 1);
  };

  const getTypeLabel = (type: string): string => {
    const typeOption = attributeTypes.find((t) => t.value === type);
    return typeOption?.label || type;
  };

  // 生命周期
  onMounted(() => {
    loadTemplates();
    dictionaryStore.loadDictionaries();
  });
</script>

<style lang="less" scoped>
  .template-manager {
    .manager-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 20px;

      h4 {
        margin: 0;
        font-size: 16px;
        font-weight: 600;
      }
    }

    .templates-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
      gap: 16px;

      .template-card {
        border: 1px solid #e5e6eb;
        border-radius: 8px;
        padding: 16px;
        background: white;
        cursor: pointer;
        transition: all 0.2s;

        &:hover {
          border-color: #165dff;
          box-shadow: 0 2px 8px rgba(22, 93, 255, 0.1);
        }

        &.selected {
          border-color: #165dff;
          box-shadow: 0 0 0 2px rgba(22, 93, 255, 0.1);
        }

        .card-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 12px;

          .template-info {
            flex: 1;

            h5 {
              margin: 0 0 4px 0;
              font-size: 14px;
              font-weight: 600;
              color: #1d2129;
            }

            .template-desc {
              margin: 0;
              font-size: 12px;
              color: #86909c;
              line-height: 1.4;
            }
          }

          .card-actions {
            display: flex;
            gap: 4px;
          }
        }

        .card-content {
          margin-bottom: 12px;

          .template-category {
            margin-bottom: 8px;
          }

          .attributes-preview {
            .preview-title {
              font-size: 12px;
              color: #4e5969;
              margin-bottom: 6px;
            }

            .attributes-list {
              display: flex;
              flex-wrap: wrap;
              gap: 4px;
              align-items: center;

              .attr-tag {
                font-size: 11px;
              }

              .more-count {
                font-size: 11px;
                color: #86909c;
              }
            }
          }
        }

        .card-footer {
          text-align: center;
        }
      }

      .empty-templates {
        grid-column: 1 / -1;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        padding: 60px 20px;
        color: #86909c;

        p {
          margin: 16px 0;
          font-size: 14px;
        }
      }
    }
  }

  .attributes-config {
    .config-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 12px;
      font-weight: 500;
    }

    .attributes-list {
      .attribute-item {
        border: 1px solid #e5e6eb;
        border-radius: 6px;
        padding: 12px;
        margin-bottom: 12px;
        background: #fafafa;

        .attr-basic {
          display: flex;
          gap: 8px;
          align-items: center;
          margin-bottom: 8px;
        }

        .attr-advanced {
          .attr-config {
            display: flex;
            gap: 8px;
            margin-top: 8px;
          }
        }
      }
    }
  }

  .template-preview {
    .preview-header {
      margin-bottom: 20px;
      padding-bottom: 16px;
      border-bottom: 1px solid #e5e6eb;

      h4 {
        margin: 0 0 8px 0;
        font-size: 16px;
        font-weight: 600;
      }

      p {
        margin: 0;
        color: #86909c;
        font-size: 14px;
      }
    }

    .preview-attributes {
      max-height: 400px;
      overflow-y: auto;
    }
  }
</style>
