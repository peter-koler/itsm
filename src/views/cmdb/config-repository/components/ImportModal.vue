<template>
  <a-modal
    v-model:visible="modalVisible"
    :title="$t('configRepository.import.title')"
    :width="600"
    :mask-closable="false"
    @cancel="handleCancel"
    @before-ok="handleSubmit"
  >
    <a-form
      ref="formRef"
      :model="formData"
      :rules="formRules"
      layout="vertical"
    >
      <a-form-item
        field="model_id"
        :label="$t('configRepository.import.selectModel')"
      >
        <a-select
          v-model="formData.model_id"
          :placeholder="$t('configRepository.import.selectModel')"
        >
          <a-option
            v-for="model in modelList"
            :key="model.id"
            :value="model.id"
          >
            {{ model.display_name }}
          </a-option>
        </a-select>
      </a-form-item>

      <a-form-item
        field="file"
        :label="$t('configRepository.import.selectFile')"
      >
        <a-upload
          ref="uploadRef"
          :file-list="fileList"
          :auto-upload="false"
          :show-file-list="true"
          :limit="1"
          accept=".xlsx,.xls"
          @change="handleFileChange"
        >
          <template #upload-button>
            <div class="upload-area">
              <div class="upload-icon">
                <icon-upload />
              </div>
              <div class="upload-text"> 点击选择文件或拖拽文件到此处 </div>
              <div class="upload-tip"> 支持 .xlsx, .xls 格式 </div>
            </div>
          </template>
        </a-upload>
      </a-form-item>

      <!-- 导入规则说明 -->
      <a-alert type="info" :show-icon="false">
        <template #title>
          {{ $t('configRepository.import.rules') }}
        </template>
        <div class="import-rules">
          <div>{{ $t('configRepository.import.rule1') }}</div>
          <div>{{ $t('configRepository.import.rule2') }}</div>
          <div>{{ $t('configRepository.import.rule3') }}</div>
          <div>{{ $t('configRepository.import.rule4') }}</div>
        </div>
      </a-alert>

      <!-- 下载模板 -->
      <div class="template-section">
        <a-button
          type="outline"
          :disabled="!formData.model_id"
          @click="handleDownloadTemplate"
        >
          <template #icon>
            <icon-download />
          </template>
          {{ $t('configRepository.import.template') }}
        </a-button>
      </div>

      <!-- 导入进度 -->
      <div v-if="importing" class="import-progress">
        <a-progress :percent="importProgress" :status="importStatus" />
        <div class="progress-text">{{ importProgressText }}</div>
      </div>

      <!-- 导入结果 -->
      <div v-if="importResult" class="import-result">
        <a-alert
          :type="importResult.success ? 'success' : 'error'"
          :title="importResult.message"
          :show-icon="true"
        >
          <template v-if="importResult.details" #description>
            <div class="result-details">
              <div v-if="importResult.details.total">
                总计: {{ importResult.details.total }} 条
              </div>
              <div v-if="importResult.details.success">
                成功: {{ importResult.details.success }} 条
              </div>
              <div v-if="importResult.details.failed">
                失败: {{ importResult.details.failed }} 条
              </div>
              <div
                v-if="importResult.details.errors?.length"
                class="error-list"
              >
                <div class="error-title">错误详情:</div>
                <div
                  v-for="(error, index) in importResult.details.errors"
                  :key="index"
                  class="error-item"
                >
                  第 {{ error.row }} 行: {{ error.message }}
                </div>
              </div>
            </div>
          </template>
        </a-alert>
      </div>
    </a-form>

    <template #footer>
      <a-space>
        <a-button @click="handleCancel">
          {{ $t('configRepository.cancel') }}
        </a-button>
        <a-button
          type="primary"
          :loading="importing"
          :disabled="!canSubmit"
          @click="handleSubmit"
        >
          {{ importing ? '导入中...' : '开始导入' }}
        </a-button>
      </a-space>
    </template>
  </a-modal>
</template>

<script lang="ts" setup>
  import { ref, reactive, computed, watch } from 'vue';
  import { useI18n } from 'vue-i18n';
  import { Message } from '@arco-design/web-vue';
  import type { FileItem, FormInstance } from '@arco-design/web-vue';
  import { importConfigItems } from '@/api/config-repository';
  import type { Model } from '@/api/config-repository';

  interface Props {
    visible: boolean;
    modelList?: Model[];
  }

  interface Emits {
    (e: 'update:visible', visible: boolean): void;
    (e: 'success'): void;
  }

  interface ImportResult {
    success: boolean;
    message: string;
    details?: {
      total: number;
      success: number;
      failed: number;
      errors?: Array<{
        row: number;
        message: string;
      }>;
    };
  }

  const props = withDefaults(defineProps<Props>(), {
    modelList: () => [],
  });

  const emit = defineEmits<Emits>();
  const { t } = useI18n();

  const formRef = ref<FormInstance>();
  const uploadRef = ref();
  const importing = ref(false);
  const importProgress = ref(0);
  const importStatus = ref<'normal' | 'success' | 'error'>('normal');
  const importProgressText = ref('');
  const importResult = ref<ImportResult | null>(null);

  // 表单数据
  const formData = reactive({
    model_id: '',
    file: null as File | null,
  });

  // 文件列表
  const fileList = ref<FileItem[]>([]);

  // 表单验证规则
  const formRules = {
    model_id: [{ required: true, message: '请选择模型' }],
    file: [{ required: true, message: '请选择导入文件' }],
  };

  // 计算属性
  const modalVisible = computed({
    get: () => props.visible,
    set: (value) => emit('update:visible', value),
  });

  const canSubmit = computed(() => {
    return formData.model_id && formData.file && !importing.value;
  });

  // 监听弹窗显示状态
  watch(modalVisible, (visible) => {
    if (!visible) {
      // 重置表单
      formData.model_id = '';
      formData.file = null;
      fileList.value = [];
      importing.value = false;
      importProgress.value = 0;
      importStatus.value = 'normal';
      importProgressText.value = '';
      importResult.value = null;
    }
  });

  // 处理文件变化
  const handleFileChange = (_fileList: FileItem[], fileItem: FileItem) => {
    if (fileItem.file) {
      formData.file = fileItem.file;
    }
  };

  // 下载模板
  const handleDownloadTemplate = async () => {
    if (!formData.model_id) {
      Message.warning('请先选择模型');
      return;
    }

    try {
      // 这里应该调用下载模板的API
      // const response = await downloadImportTemplate(formData.model_id);
      // 创建下载链接
      // const url = window.URL.createObjectURL(new Blob([response.data]));
      // const link = document.createElement('a');
      // link.href = url;
      // link.download = `配置项导入模板_${Date.now()}.xlsx`;
      // link.click();
      // window.URL.revokeObjectURL(url);

      Message.info('模板下载功能开发中...');
    } catch (err) {
      Message.error('模板下载失败');
    }
  };

  // 提交导入
  const handleSubmit = async () => {
    if (!formRef.value) return false;

    const valid = await formRef.value.validate();
    if (!valid) return false;

    if (!formData.file) {
      Message.error('请选择导入文件');
      return false;
    }

    importing.value = true;
    importProgress.value = 0;
    importStatus.value = 'normal';
    importProgressText.value = '正在上传文件...';
    importResult.value = null;

    // 模拟进度更新
    const progressInterval = setInterval(() => {
      if (importProgress.value < 90) {
        importProgress.value += 10;
        if (importProgress.value < 30) {
          importProgressText.value = '正在解析文件...';
        } else if (importProgress.value < 60) {
          importProgressText.value = '正在验证数据...';
        } else {
          importProgressText.value = '正在导入数据...';
        }
      }
    }, 200);

    try {
      const response = await importConfigItems(
        formData.file,
        formData.model_id
      );

      clearInterval(progressInterval);
      importProgress.value = 100;
      importStatus.value = 'success';
      importProgressText.value = '导入完成';

      // 处理导入结果
      if (response.data) {
        importResult.value = {
          success: true,
          message: t('cmdb.configRepository.import.success'),
          details: response.data,
        };

        // 延迟关闭弹窗
        setTimeout(() => {
          emit('success');
          modalVisible.value = false;
        }, 2000);
      }
    } catch (err: any) {
      clearInterval(progressInterval);
      importProgress.value = 100;
      importStatus.value = 'error';
      importProgressText.value = '导入失败';

      importResult.value = {
        success: false,
        message: err.response?.data?.message || '导入失败',
        details: err.response?.data?.details,
      };
    } finally {
      importing.value = false;
    }

    return false; // 阻止弹窗自动关闭
  };

  // 取消操作
  const handleCancel = () => {
    if (importing.value) {
      Message.warning('导入进行中，无法取消');
      return;
    }
    modalVisible.value = false;
  };
</script>

<style lang="less" scoped>
  .upload-area {
    border: 2px dashed var(--color-border-2);
    border-radius: 6px;
    padding: 40px 20px;
    text-align: center;
    background-color: var(--color-bg-1);
    transition: all 0.3s;

    &:hover {
      border-color: var(--color-primary-light-4);
      background-color: var(--color-primary-light-1);
    }

    .upload-icon {
      font-size: 48px;
      color: var(--color-text-3);
      margin-bottom: 16px;
    }

    .upload-text {
      font-size: 16px;
      color: var(--color-text-1);
      margin-bottom: 8px;
    }

    .upload-tip {
      font-size: 14px;
      color: var(--color-text-3);
    }
  }

  .import-rules {
    div {
      margin-bottom: 4px;
      font-size: 14px;
      color: var(--color-text-2);
    }
  }

  .template-section {
    margin: 16px 0;
    text-align: center;
  }

  .import-progress {
    margin: 16px 0;

    .progress-text {
      margin-top: 8px;
      text-align: center;
      font-size: 14px;
      color: var(--color-text-2);
    }
  }

  .import-result {
    margin: 16px 0;

    .result-details {
      font-size: 14px;

      > div {
        margin-bottom: 4px;
      }

      .error-list {
        margin-top: 8px;

        .error-title {
          font-weight: 500;
          margin-bottom: 8px;
        }

        .error-item {
          padding: 4px 8px;
          background-color: var(--color-danger-light-1);
          border-radius: 4px;
          margin-bottom: 4px;
          font-size: 13px;
        }
      }
    }
  }
</style>
