<template>
  <div class="container">
    <Breadcrumb :items="breadcrumb" />
    <a-card class="general-card" :title="$t('menu.system.settings')">
      <a-spin :loading="loading" tip="加载中...">
        <!-- Logo 设置 -->
        <a-card
          class="setting-card"
          :title="$t('settings.logo')"
          :bordered="false"
        >
          <a-row :gutter="24">
            <!-- 当前 Logo 预览 -->
            <a-col :span="12">
              <div class="logo-preview">
                <h4>{{ $t('settings.logo.current') }}</h4>
                <div class="logo-container">
                  <img
                    :src="currentLogoUrl"
                    alt="logo"
                    class="logo-image"
                    @error="handleImageError"
                  />
                </div>
              </div>
            </a-col>

            <!-- Logo 上传 -->
            <a-col :span="12">
              <div class="logo-upload">
                <h4>{{ $t('settings.logo.upload') }}</h4>
                <a-upload
                  :custom-request="handleUpload"
                  :show-file-list="false"
                  accept="image/jpeg,image/jpg,image/png"
                  :before-upload="beforeUpload"
                >
                  <template #upload-button>
                    <div class="upload-button">
                      <a-button type="primary" :loading="uploadLoading">
                        <template #icon>
                          <icon-upload />
                        </template>
                        {{ $t('settings.logo.upload') }}
                      </a-button>
                    </div>
                  </template>
                </a-upload>
                <div class="upload-tips">
                  {{ $t('settings.logo.upload.tips') }}
                </div>
              </div>
            </a-col>
          </a-row>

          <!-- 操作按钮 -->
          <a-divider />
          <a-space>
            <a-button
              type="primary"
              :loading="saveLoading"
              :disabled="!hasChanges"
              @click="handleSave"
            >
              {{ $t('settings.logo.save') }}
            </a-button>
            <a-button @click="handleReset">
              {{ $t('settings.logo.reset') }}
            </a-button>
          </a-space>
        </a-card>

        <!-- 用户空闲设置 -->
        <a-card
          class="setting-card"
          :title="$t('settings.idle')"
          :bordered="false"
        >
          <a-row :gutter="24">
            <a-col :span="24">
              <a-form-item
                :label="$t('settings.idle.timeout.label')"
                :label-col-props="{ span: 6 }"
                :wrapper-col-props="{ span: 18 }"
              >
                <a-input-number
                  v-model="idleTimeoutMinutes"
                  :placeholder="$t('settings.idle.timeout.placeholder')"
                  :min="5"
                  :max="1440"
                  :step="5"
                  style="width: 200px"
                />
                <div class="form-tips">
                  {{ $t('settings.idle.timeout.tips') }}
                </div>
              </a-form-item>
            </a-col>
          </a-row>
          <a-row :gutter="24">
            <a-col :span="24" style="text-align: right">
              <a-button
                type="primary"
                :loading="saveLoading"
                :disabled="!hasIdleTimeoutChanges"
                @click="handleSaveIdleTimeout"
              >
                {{ $t('settings.save') }}
              </a-button>
            </a-col>
          </a-row>
        </a-card>
      </a-spin>
    </a-card>
  </div>
</template>

<script setup lang="ts">
  import { ref, computed, onMounted } from 'vue';
  import { Message, Modal } from '@arco-design/web-vue';
  import {
    getSystemSettings,
    updateSystemSettings,
    uploadLogo,
    resetLogo,
    getFullLogoUrl,
    type SystemSettings,
  } from '@/api/system/settings';
  import Breadcrumb from '@/components/breadcrumb/index.vue';

  // Default logo URL (the original one from navbar)
  const DEFAULT_LOGO_URL =
    '//p3-armor.byteimg.com/tos-cn-i-49unhts6dw/dfdba5317c0c20ce20e64fac803d52bc.svg~tplv-49unhts6dw-image.image';

  // State
  const loading = ref(false);
  const uploadLoading = ref(false);
  const saveLoading = ref(false);
  const settings = ref<SystemSettings>({});
  const pendingLogoUrl = ref<string>('');
  const idleTimeoutMinutes = ref<number>(30);
  
  // Breadcrumb
  const breadcrumb = [
    'settings.breadcrumb.system',
    'settings.breadcrumb.settings',
  ];

  // Computed
  const currentLogoUrl = computed(() => {
    const logoUrl = pendingLogoUrl.value || settings.value.logo_url;
    return logoUrl ? getFullLogoUrl(logoUrl) : DEFAULT_LOGO_URL;
  });

  const hasChanges = computed(() => {
    return !!pendingLogoUrl.value || idleTimeoutMinutes.value !== (settings.value.idle_timeout_minutes || 30);
  });

  const hasIdleTimeoutChanges = computed(() => {
    return idleTimeoutMinutes.value !== (settings.value.idle_timeout_minutes || 30);
  });

  // Update navbar logo by dispatching custom event
  const updateNavbarLogo = (logoUrl: string) => {
    const event = new CustomEvent('logoUpdated', {
      detail: { logoUrl: logoUrl || DEFAULT_LOGO_URL },
    });
    window.dispatchEvent(event);
  };

  // Methods
  const fetchSettings = async () => {
    loading.value = true;
    try {
      const response = await getSystemSettings();
      settings.value = response.data;
      idleTimeoutMinutes.value = response.data.idle_timeout_minutes || 30;
    } catch (error: any) {
      // If settings don't exist yet, that's ok
      if (error.response?.status !== 404) {
        Message.error('获取系统设置失败');
      }
    } finally {
      loading.value = false;
    }
  };

  const beforeUpload = (file: File) => {
    // Check file type
    const isValidType = ['image/jpeg', 'image/jpg', 'image/png'].includes(
      file.type
    );
    if (!isValidType) {
      Message.error('只支持 JPG、PNG 格式的图片');
      return false;
    }

    // Check file size (2MB)
    const isValidSize = file.size <= 2 * 1024 * 1024;
    if (!isValidSize) {
      Message.error('图片大小不能超过 2MB');
      return false;
    }

    return true;
  };

  const handleUpload = async (option: any) => {
    const { fileItem, onError, onSuccess } = option;
    uploadLoading.value = true;

    try {
      // Get the file from fileItem
      const { file } = fileItem;
      
      // Validate file again in upload handler
      if (!file) {
        throw new Error('No file provided');
      }
      
      console.log(
        'Uploading file:',
        file.name,
        'Type:',
        file.type,
        'Size:',
        file.size
      );
      
      const response = await uploadLogo(file);
      pendingLogoUrl.value = response.data.url;
      Message.success('图片上传成功');
      
      // Call Arco success callback if provided
      if (onSuccess) {
        onSuccess(response.data);
      }
    } catch (error: any) {
      console.error(
        'Upload error:',
        error
      );
      const errorMessage = error.response?.data?.detail || error.message || '图片上传失败';
      Message.error(errorMessage);
      
      // Call Arco error callback if provided
      if (onError) {
        onError(error);
      }
    } finally {
      uploadLoading.value = false;
    }
  };

  const handleSave = async () => {
    if (!pendingLogoUrl.value && idleTimeoutMinutes.value === (settings.value.idle_timeout_minutes || 30)) {
      return;
    }

    saveLoading.value = true;
    try {
      const updateData: Partial<SystemSettings> = {};
      
      if (pendingLogoUrl.value) {
        updateData.logo_url = pendingLogoUrl.value;
      }
      
      if (idleTimeoutMinutes.value !== (settings.value.idle_timeout_minutes || 30)) {
        updateData.idle_timeout_minutes = idleTimeoutMinutes.value;
      }
      
      const response = await updateSystemSettings(updateData);
      settings.value = response.data;
      pendingLogoUrl.value = '';
      Message.success('设置保存成功');
      
      // Update the logo in navbar immediately (pass original URL)
      if (updateData.logo_url) {
        updateNavbarLogo(response.data.logo_url || '');
      }
    } catch (error: any) {
      Message.error(error.response?.data?.detail || '保存失败');
    } finally {
      saveLoading.value = false;
    }
  };

  const handleSaveIdleTimeout = async () => {
    if (idleTimeoutMinutes.value === (settings.value.idle_timeout_minutes || 30)) {
      return;
    }

    saveLoading.value = true;
    try {
      const updateData: Partial<SystemSettings> = {
        idle_timeout_minutes: idleTimeoutMinutes.value
      };
      
      const response = await updateSystemSettings(updateData);
      settings.value = response.data;
      Message.success('空闲超时设置保存成功');
    } catch (error: any) {
      Message.error(error.response?.data?.detail || '保存失败');
    } finally {
      saveLoading.value = false;
    }
  };

  const handleReset = () => {
    Modal.confirm({
      title: '确认重置',
      content: '确定要重置为系统默认Logo吗？',
      onOk: async () => {
        try {
          await resetLogo();
          settings.value.logo_url = '';
          pendingLogoUrl.value = '';
          Message.success('Logo已重置为默认');
          
          // Update the logo in navbar immediately
          updateNavbarLogo('');
        } catch (error: any) {
          Message.error(error.response?.data?.detail || '重置失败');
        }
      },
    });
  }

  const handleImageError = () => {
    // If the image fails to load, fall back to default
    // eslint-disable-next-line no-console
    console.warn('Logo image failed to load, falling back to default');
  };

  // Lifecycle
  onMounted(() => {
    fetchSettings();
  });
</script>

<style scoped lang="less">
  .container {
    padding: 0 20px 20px 20px;
  }

  .setting-card {
    margin-bottom: 24px;
  }

  .logo-preview {
    .logo-container {
      margin-top: 16px;
      padding: 20px;
      border: 2px dashed var(--color-border-2);
      border-radius: 6px;
      text-align: center;
      background-color: var(--color-fill-1);
    }

    .logo-image {
      max-width: 200px;
      max-height: 80px;
      object-fit: contain;
    }
  }

  .logo-upload {
    .upload-button {
      margin-top: 16px;
      padding: 20px;
      border: 2px dashed var(--color-border-2);
      border-radius: 6px;
      text-align: center;
      background-color: var(--color-fill-1);
      cursor: pointer;
      transition: all 0.3s ease;

      &:hover {
        border-color: var(--color-primary-6);
        background-color: var(--color-primary-light-1);
      }
    }

    .upload-tips {
      margin-top: 8px;
      color: var(--color-text-3);
      font-size: 12px;
      line-height: 1.5;
    }
  }

  h4 {
    margin-bottom: 8px;
    color: var(--color-text-1);
    font-weight: 500;
  }

  .form-tips {
    margin-top: 8px;
    color: var(--color-text-3);
    font-size: 12px;
    line-height: 1.5;
  }

  :deep(.arco-upload) {
    .arco-upload-list {
      display: none;
    }
  }
  
</style>