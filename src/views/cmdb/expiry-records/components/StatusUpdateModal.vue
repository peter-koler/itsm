<template>
  <a-modal
    v-model:visible="modalVisible"
    :title="$t('cmdb.expiry.update_status')"
    :width="500"
    :mask-closable="false"
    :esc-to-close="false"
    @cancel="handleCancel"
    @before-ok="handleSubmit"
  >
    <a-form
      ref="formRef"
      :model="form"
      :rules="rules"
      layout="vertical"
      auto-label-width
    >
      <a-form-item field="status" :label="$t('cmdb.expiry.status')" required>
        <a-select
          v-model="form.status"
          :placeholder="$t('cmdb.expiry.status.placeholder')"
        >
          <a-option value="pending">{{
            $t('cmdb.expiry.status.pending')
          }}</a-option>
          <a-option value="notified">{{
            $t('cmdb.expiry.status.notified')
          }}</a-option>
          <a-option value="expired">{{
            $t('cmdb.expiry.status.expired')
          }}</a-option>
          <a-option value="resolved">{{
            $t('cmdb.expiry.status.resolved')
          }}</a-option>
        </a-select>
      </a-form-item>

      <a-form-item field="remark" :label="$t('cmdb.expiry.remark')">
        <a-textarea
          v-model="form.remark"
          :placeholder="$t('cmdb.expiry.remark.placeholder')"
          :auto-size="{ minRows: 3, maxRows: 6 }"
        />
      </a-form-item>

      <!-- 当状态为已解决时，显示解决方案输入 -->
      <a-form-item
        v-if="form.status === 'resolved'"
        field="resolution"
        :label="$t('cmdb.expiry.resolution')"
      >
        <a-textarea
          v-model="form.resolution"
          :placeholder="$t('cmdb.expiry.resolution.placeholder')"
          :auto-size="{ minRows: 3, maxRows: 6 }"
        />
      </a-form-item>

      <!-- 显示当前记录信息 -->
      <a-divider>{{ $t('cmdb.expiry.current_info') }}</a-divider>
      <a-descriptions :column="1" size="small">
        <a-descriptions-item :label="$t('cmdb.expiry.ci_name')">
          {{ recordData.ci_name }}
        </a-descriptions-item>
        <a-descriptions-item :label="$t('cmdb.expiry.attribute')">
          {{ recordData.attribute_name }}
        </a-descriptions-item>
        <a-descriptions-item :label="$t('cmdb.expiry.current_value')">
          {{ recordData.current_value }}
        </a-descriptions-item>
        <a-descriptions-item :label="$t('cmdb.expiry.due_date')">
          <span :class="getDueDateClass(recordData.due_date)">
            {{ $formatDate(recordData.due_date) }}
          </span>
        </a-descriptions-item>
        <a-descriptions-item :label="$t('cmdb.expiry.current_status')">
          <a-tag :color="getStatusColor(recordData.status)">
            {{ $t(`cmdb.expiry.status.${recordData.status}`) }}
          </a-tag>
        </a-descriptions-item>
      </a-descriptions>
    </a-form>
  </a-modal>
</template>

<script lang="ts" setup>
  import { ref, reactive, computed, watch } from 'vue';
  import { useI18n } from 'vue-i18n';
  import { Message } from '@arco-design/web-vue';
  import type { FormInstance } from '@arco-design/web-vue/es/form';
  import {
    updateExpiryRecordStatus,
    type ExpiryRecord,
  } from '@/api/cmdb/expiry-record';

  interface Props {
    visible: boolean;
    recordData: Partial<ExpiryRecord>;
  }

  interface Emits {
    (e: 'update:visible', visible: boolean): void;
    (e: 'success'): void;
  }

  const props = withDefaults(defineProps<Props>(), {
    visible: false,
    recordData: () => ({}),
  });

  const emit = defineEmits<Emits>();
  const { t } = useI18n();

  const formRef = ref<FormInstance>();

  const modalVisible = computed({
    get() {
      return props.visible;
    },
    set(value) {
      emit('update:visible', value);
    },
  });

  // 表单数据
  const form = reactive({
    status: '',
    remark: '',
    resolution: '',
  });

  // 表单验证规则
  const rules = {
    status: [{ required: true, message: t('cmdb.expiry.status.required') }],
  };

  // 获取状态颜色
  const getStatusColor = (status: string) => {
    const colors = {
      pending: 'red',
      notified: 'orange',
      expired: 'purple',
      resolved: 'green',
    };
    return colors[status as keyof typeof colors] || 'gray';
  };

  // 获取到期日期样式
  const getDueDateClass = (dueDate: string) => {
    const today = new Date();
    const due = new Date(dueDate);
    const diffTime = due.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays < 0) return 'text-red';
    if (diffDays <= 7) return 'text-orange';
    if (diffDays <= 30) return 'text-gold';
    return '';
  };

  // 监听记录数据变化
  watch(
    () => props.recordData,
    (newData) => {
      if (newData && Object.keys(newData).length > 0) {
        form.status = newData.status || '';
        form.remark = '';
        form.resolution = '';
      }
    },
    { immediate: true, deep: true }
  );

  // 取消
  const handleCancel = () => {
    formRef.value?.resetFields();
    modalVisible.value = false;
  };

  // 提交
  const handleSubmit = async () => {
    const res = await formRef.value?.validate();
    if (res) return false;

    try {
      // 确保 ID 存在再进行更新操作
      if (!props.recordData.id) {
        throw new Error('Record ID is missing');
      }

      await updateExpiryRecordStatus(props.recordData.id, {
        status: form.status,
        remark: form.remark,
        resolution: form.resolution,
      });

      Message.success(t('cmdb.expiry.update_status.success'));
      emit('success');
      modalVisible.value = false;
      return true;
    } catch (err) {
      console.error(err);
      return false;
    }
  };
</script>

<style scoped lang="less">
  .text-red {
    color: #f53f3f;
    font-weight: 500;
  }

  .text-orange {
    color: #ff7d00;
    font-weight: 500;
  }

  .text-gold {
    color: #f7ba1e;
    font-weight: 500;
  }
</style>
