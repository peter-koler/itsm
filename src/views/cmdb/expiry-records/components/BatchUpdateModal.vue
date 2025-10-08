<template>
  <a-modal
    v-model:visible="modalVisible"
    :title="$t('cmdb.expiry.batch_update')"
    :width="600"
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
      <a-alert
        :message="
          $t('cmdb.expiry.batch_update.tip', { count: selectedIds.length })
        "
        type="info"
        show-icon
        style="margin-bottom: 16px"
      />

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

      <!-- 批量操作选项 -->
      <a-divider>{{ $t('cmdb.expiry.batch_options') }}</a-divider>

      <a-form-item
        field="send_notification"
        :label="$t('cmdb.expiry.send_notification')"
      >
        <a-switch v-model="form.send_notification">
          <template #checked>{{ $t('common.yes') }}</template>
          <template #unchecked>{{ $t('common.no') }}</template>
        </a-switch>
        <div class="form-item-help">
          {{ $t('cmdb.expiry.send_notification.help') }}
        </div>
      </a-form-item>

      <a-form-item
        field="update_only_same_status"
        :label="$t('cmdb.expiry.update_only_same_status')"
      >
        <a-switch v-model="form.update_only_same_status">
          <template #checked>{{ $t('common.yes') }}</template>
          <template #unchecked>{{ $t('common.no') }}</template>
        </a-switch>
        <div class="form-item-help">
          {{ $t('cmdb.expiry.update_only_same_status.help') }}
        </div>
      </a-form-item>

      <!-- 预览受影响的记录 -->
      <a-divider>{{ $t('cmdb.expiry.affected_records') }}</a-divider>

      <div class="affected-records">
        <a-spin :loading="previewLoading">
          <a-table
            :data="affectedRecords"
            :pagination="false"
            size="small"
            :scroll="{ y: 200 }"
          >
            <template #columns>
              <a-table-column
                :title="$t('cmdb.expiry.ci_name')"
                data-index="ci_name"
                :width="150"
              />
              <a-table-column
                :title="$t('cmdb.expiry.attribute')"
                data-index="attribute_name"
                :width="120"
              />
              <a-table-column
                :title="$t('cmdb.expiry.current_status')"
                data-index="status"
                :width="100"
                align="center"
              >
                <template #cell="{ record }">
                  <a-tag :color="getStatusColor(record.status)" size="small">
                    {{ $t(`cmdb.expiry.status.${record.status}`) }}
                  </a-tag>
                </template>
              </a-table-column>
              <a-table-column
                :title="$t('cmdb.expiry.due_date')"
                data-index="due_date"
                :width="100"
                align="center"
              >
                <template #cell="{ record }">
                  {{ $formatDate(record.due_date) }}
                </template>
              </a-table-column>
            </template>
          </a-table>
        </a-spin>
      </div>
    </a-form>
  </a-modal>
</template>

<script lang="ts" setup>
  import { ref, reactive, computed, watch } from 'vue';
  import { useI18n } from 'vue-i18n';
  import { Message } from '@arco-design/web-vue';
  import type { FormInstance } from '@arco-design/web-vue/es/form';
  import {
    batchUpdateExpiryRecords,
    getExpiryRecordsByIds,
    type ExpiryRecord,
  } from '@/api/cmdb/expiry-record';

  interface Props {
    visible: boolean;
    selectedIds: string[];
  }

  interface Emits {
    (e: 'update:visible', visible: boolean): void;
    (e: 'success'): void;
  }

  const props = withDefaults(defineProps<Props>(), {
    visible: false,
    selectedIds: () => [],
  });

  const emit = defineEmits<Emits>();
  const { t } = useI18n();

  const formRef = ref<FormInstance>();
  const previewLoading = ref(false);
  const affectedRecords = ref<ExpiryRecord[]>([]);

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
    send_notification: false,
    update_only_same_status: false,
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

  // 获取受影响的记录
  const fetchAffectedRecords = async () => {
    if (props.selectedIds.length === 0) {
      affectedRecords.value = [];
      return;
    }

    try {
      previewLoading.value = true;
      const { data } = await getExpiryRecordsByIds(props.selectedIds);
      affectedRecords.value = data;
    } catch (err) {
      console.error(err);
    } finally {
      previewLoading.value = false;
    }
  };

  // 监听选中的ID变化
  watch(
    () => props.selectedIds,
    () => {
      if (props.visible) {
        fetchAffectedRecords();
      }
    },
    { immediate: true }
  );

  // 监听弹窗显示状态
  watch(
    () => props.visible,
    (visible) => {
      if (visible) {
        fetchAffectedRecords();
        // 重置表单
        form.status = '';
        form.remark = '';
        form.resolution = '';
        form.send_notification = false;
        form.update_only_same_status = false;
      }
    }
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

    if (props.selectedIds.length === 0) {
      Message.warning(t('cmdb.expiry.no_records_selected'));
      return false;
    }

    try {
      await batchUpdateExpiryRecords({
        ids: props.selectedIds,
        status: form.status,
        remark: form.remark,
        resolution: form.resolution,
        send_notification: form.send_notification,
        update_only_same_status: form.update_only_same_status,
      });

      Message.success(
        t('cmdb.expiry.batch_update.success', {
          count: props.selectedIds.length,
        })
      );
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
  .form-item-help {
    margin-top: 4px;
    font-size: 12px;
    color: var(--color-text-3);
    line-height: 1.4;
  }

  .affected-records {
    border: 1px solid var(--color-border-2);
    border-radius: 4px;
    overflow: hidden;
  }
</style>
