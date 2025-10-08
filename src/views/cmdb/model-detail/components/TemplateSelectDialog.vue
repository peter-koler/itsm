<template>
  <a-modal
    v-model:visible="visible"
    title="选择模板"
    width="800px"
    @ok="handleSubmit"
    @cancel="handleCancel"
  >
    <div class="template-list">
      <a-row :gutter="16">
        <a-col v-for="template in templates" :key="template.id" :span="8">
          <div
            class="template-card"
            :class="{ active: selectedTemplate === template.id }"
            @click="selectTemplate(template.id)"
          >
            <div class="template-icon">
              <icon-apps />
            </div>
            <div class="template-info">
              <h4>{{ template.name }}</h4>
              <p>{{ template.description }}</p>
              <div class="template-meta">
                <span>{{ template.attributeCount }} 个属性</span>
                <span>{{ template.groupCount }} 个分组</span>
              </div>
            </div>
          </div>
        </a-col>
      </a-row>
    </div>
  </a-modal>
</template>

<script setup lang="ts">
  import { ref, computed } from 'vue';

  interface Props {
    visible: boolean;
  }

  const props = defineProps<Props>();

  const emit = defineEmits<{
    'update:visible': [visible: boolean];
    'submit': [templateId: string];
  }>();

  const selectedTemplate = ref('');

  const templates = ref([
    {
      id: 'server',
      name: '服务器模板',
      description: '包含服务器基本信息、硬件配置、网络配置等属性',
      attributeCount: 15,
      groupCount: 3,
    },
    {
      id: 'application',
      name: '应用系统模板',
      description: '包含应用基本信息、部署信息、依赖关系等属性',
      attributeCount: 12,
      groupCount: 2,
    },
    {
      id: 'database',
      name: '数据库模板',
      description: '包含数据库基本信息、连接配置、性能参数等属性',
      attributeCount: 18,
      groupCount: 4,
    },
  ]);

  const visible = computed({
    get: () => props.visible,
    set: (value) => emit('update:visible', value),
  });

  const selectTemplate = (templateId: string) => {
    selectedTemplate.value = templateId;
  };

  const handleSubmit = () => {
    if (!selectedTemplate.value) {
      return;
    }
    emit('submit', selectedTemplate.value);
    visible.value = false;
  };

  const handleCancel = () => {
    visible.value = false;
    selectedTemplate.value = '';
  };
</script>

<style lang="less" scoped>
  .template-list {
    padding: 20px 0;
  }

  .template-card {
    border: 1px solid #e5e6eb;
    border-radius: 6px;
    padding: 20px;
    cursor: pointer;
    transition: all 0.2s;
    margin-bottom: 16px;

    &:hover {
      border-color: #165dff;
      box-shadow: 0 2px 8px rgba(22, 93, 255, 0.1);
    }

    &.active {
      border-color: #165dff;
      background: #f2f5ff;
    }

    .template-icon {
      font-size: 32px;
      color: #165dff;
      text-align: center;
      margin-bottom: 16px;
    }

    .template-info {
      h4 {
        margin: 0 0 8px 0;
        font-size: 16px;
        font-weight: 600;
        color: #1d2129;
      }

      p {
        margin: 0 0 12px 0;
        font-size: 13px;
        color: #86909c;
        line-height: 1.5;
      }

      .template-meta {
        display: flex;
        gap: 16px;
        font-size: 12px;
        color: #4e5969;
      }
    }
  }
</style>
