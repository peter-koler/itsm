<template>
  <div class="container">
    <Breadcrumb :items="['menu.system', 'menu.system.organization']" />
    <a-card class="general-card" :title="$t('menu.system.organization')">
      <!-- Search Form -->
      <a-row>
        <a-col :flex="1">
          <a-form
            :model="formModel"
            :label-col-props="{ span: 6 }"
            :wrapper-col-props="{ span: 18 }"
            label-align="left"
          >
            <a-row :gutter="16">
              <a-col :span="8">
                <a-form-item
                  field="search"
                  :label="$t('organization.form.search')"
                >
                  <a-input
                    v-model="formModel.search"
                    :placeholder="$t('organization.form.search.placeholder')"
                    allow-clear
                  />
                </a-form-item>
              </a-col>
              <a-col :span="8">
                <a-form-item
                  field="status"
                  :label="$t('organization.form.status')"
                >
                  <a-select
                    v-model="formModel.status"
                    :placeholder="$t('organization.form.selectDefault')"
                    allow-clear
                  >
                    <a-option :value="1">{{
                      $t('organization.form.status.enabled')
                    }}</a-option>
                    <a-option :value="0">{{
                      $t('organization.form.status.disabled')
                    }}</a-option>
                  </a-select>
                </a-form-item>
              </a-col>
              <a-col :span="8">
                <a-form-item
                  field="createdTime"
                  :label="$t('organization.form.createdTime')"
                >
                  <a-range-picker
                    v-model="formModel.createdTime"
                    style="width: 100%"
                  />
                </a-form-item>
              </a-col>
            </a-row>
          </a-form>
        </a-col>
        <a-divider style="height: 84px" direction="vertical" />
        <a-col :flex="'86px'" style="text-align: right">
          <a-space direction="vertical" :size="18">
            <a-button type="primary" @click="search">
              <template #icon>
                <icon-search />
              </template>
              {{ $t('organization.form.search') }}
            </a-button>
            <a-button @click="reset">
              <template #icon>
                <icon-refresh />
              </template>
              {{ $t('organization.form.reset') }}
            </a-button>
          </a-space>
        </a-col>
      </a-row>
      <a-divider style="margin-top: 0" />

      <!-- Operation Bar -->
      <a-row style="margin-bottom: 16px">
        <a-col :span="12">
          <a-space>
            <a-button type="primary" @click="showCreateModal">
              <template #icon>
                <icon-plus />
              </template>
              {{ $t('organization.operation.create') }}
            </a-button>
            <a-button @click="handleRefresh">
              <template #icon>
                <icon-refresh />
              </template>
              {{ $t('organization.operation.refresh') }}
            </a-button>
          </a-space>
        </a-col>
        <a-col
          :span="12"
          style="display: flex; align-items: center; justify-content: end"
        >
          <a-tooltip :content="$t('organization.actions.refresh')">
            <div class="action-icon" @click="handleRefresh">
              <icon-refresh size="18" />
            </div>
          </a-tooltip>
          <a-dropdown @select="handleSelectDensity">
            <a-tooltip :content="$t('organization.actions.density')">
              <div class="action-icon"><icon-line-height size="18" /></div>
            </a-tooltip>
            <template #content>
              <a-doption
                v-for="item in densityList"
                :key="item.value"
                :value="item.value"
                :class="{ active: item.value === size }"
              >
                <span>{{ item.name }}</span>
              </a-doption>
            </template>
          </a-dropdown>
          <a-tooltip :content="$t('organization.actions.columnSetting')">
            <a-popover
              trigger="click"
              position="bl"
              @popup-visible-change="popupVisibleChange"
            >
              <div class="action-icon"><icon-settings size="18" /></div>
              <template #content>
                <div id="organizationTableSetting">
                  <div
                    v-for="(item, index) in showColumns"
                    :key="item.dataIndex"
                    class="setting"
                  >
                    <div style="margin-right: 4px; cursor: move">
                      <icon-drag-arrow />
                    </div>
                    <div>
                      <a-checkbox
                        v-model="item.checked"
                        @change="
                          handleChange($event, item as TableColumnData, index)
                        "
                      >
                      </a-checkbox>
                    </div>
                    <div class="title">
                      {{ item.title === '#' ? '序列号' : item.title }}
                    </div>
                  </div>
                </div>
              </template>
            </a-popover>
          </a-tooltip>
        </a-col>
      </a-row>

      <!-- Main Content: Responsive Split Layout -->
      <a-row :gutter="20">
        <!-- Left Side: Organization Tree -->
        <a-col
          :xs="24"
          :sm="24"
          :md="8"
          :lg="6"
          :xl="6"
          :xxl="5"
          class="tree-column"
        >
          <a-card
            class="tree-card"
            :title="$t('organization.tree.title')"
            size="small"
          >
            <template #extra>
              <a-space>
                <a-tooltip :content="$t('organization.tree.expandAll')">
                  <a-button type="text" size="small" @click="expandAllNodes">
                    <template #icon><icon-expand /></template>
                  </a-button>
                </a-tooltip>
                <a-tooltip :content="$t('organization.tree.collapseAll')">
                  <a-button type="text" size="small" @click="collapseAllNodes">
                    <template #icon><icon-shrink /></template>
                  </a-button>
                </a-tooltip>
                <a-tooltip :content="$t('organization.tree.refresh')">
                  <a-button type="text" size="small" @click="refreshTree">
                    <template #icon><icon-refresh /></template>
                  </a-button>
                </a-tooltip>
              </a-space>
            </template>
            <a-spin :loading="organizationStore.treeLoading">
              <div class="tree-container">
                <a-tree
                  v-model:selected-keys="selectedTreeKeys"
                  v-model:expanded-keys="expandedKeys"
                  :data="organizationTreeData"
                  :show-line="true"
                  :block-node="true"
                  :virtual-list-props="{
                    height: treeHeight,
                    threshold: 100,
                  }"
                  @select="handleTreeSelect"
                >
                  <template #title="nodeData">
                    <a-dropdown
                      trigger="contextMenu"
                      @select="(value: string) => handleContextMenu(value, nodeData)"
                    >
                      <div
                        class="tree-node-wrapper"
                        :class="{
                          'tree-node-selected': selectedTreeKeys.includes(
                            nodeData.key
                          ),
                        }"
                      >
                        <span class="tree-node-title">
                          {{ nodeData.title }}
                        </span>
                        <a-space class="tree-node-extra" size="mini">
                          <a-tag
                            v-if="nodeData.user_count !== undefined"
                            size="small"
                            color="blue"
                          >
                            {{ nodeData.user_count }}
                          </a-tag>
                          <a-tag
                            v-if="nodeData.status !== undefined"
                            size="small"
                            :color="nodeData.status === 1 ? 'green' : 'red'"
                          >
                            {{
                              nodeData.status === 1
                                ? $t('organization.form.status.enabled')
                                : $t('organization.form.status.disabled')
                            }}
                          </a-tag>
                        </a-space>
                      </div>
                      <template #content>
                        <a-doption value="add-child">
                          <template #icon><icon-plus /></template>
                          {{ $t('organization.contextMenu.addChild') }}
                        </a-doption>
                        <a-doption value="edit">
                          <template #icon><icon-edit /></template>
                          {{ $t('organization.contextMenu.edit') }}
                        </a-doption>
                        <a-doption
                          :value="nodeData.status === 1 ? 'disable' : 'enable'"
                        >
                          <template #icon>
                            <icon-poweroff v-if="nodeData.status === 1" />
                            <icon-check-circle v-else />
                          </template>
                          {{
                            nodeData.status === 1
                              ? $t('organization.contextMenu.disable')
                              : $t('organization.contextMenu.enable')
                          }}
                        </a-doption>
                        <a-doption value="delete" class="text-red-500">
                          <template #icon><icon-delete /></template>
                          {{ $t('organization.contextMenu.delete') }}
                        </a-doption>
                      </template>
                    </a-dropdown>
                  </template>
                </a-tree>
              </div>
            </a-spin>
          </a-card>
        </a-col>

        <!-- Right Side: Organization Table -->
        <a-col
          :xs="24"
          :sm="24"
          :md="16"
          :lg="18"
          :xl="18"
          :xxl="19"
          class="table-column"
        >
          <a-table
            row-key="id"
            :loading="loading"
            :pagination="pagination"
            :columns="(cloneColumns as TableColumnData[])"
            :data="renderData"
            :bordered="false"
            :size="size"
            @page-change="onPageChange"
          >
            <template #index="{ rowIndex }">
              {{
                rowIndex + 1 + (pagination.current - 1) * pagination.pageSize
              }}
            </template>

            <template #status="{ record }">
              <a-switch
                :model-value="record.status === 1"
                :loading="switchLoading[record.id]"
                @change="
                  (value) => handleStatusChange(record.id, value ? 1 : 0)
                "
              />
            </template>

            <template #user_count="{ record }">
              <a-space>
                <a-tag color="blue">{{ record.user_count || 0 }}</a-tag>
                <a-tag color="green">{{ record.active_user_count || 0 }}</a-tag>
              </a-space>
            </template>

            <template #operations="{ record }">
              <a-space>
                <a-button
                  type="text"
                  size="small"
                  @click="showEditModal(record)"
                >
                  {{ $t('organization.columns.operations.edit') }}
                </a-button>
                <a-button
                  type="text"
                  size="small"
                  @click="showCreateChildModal(record)"
                >
                  {{ $t('organization.columns.operations.addChild') }}
                </a-button>
                <a-popconfirm
                  :content="$t('organization.delete.confirm')"
                  @ok="handleDelete(record.id)"
                >
                  <a-button type="text" status="danger" size="small">
                    {{ $t('organization.columns.operations.delete') }}
                  </a-button>
                </a-popconfirm>
              </a-space>
            </template>
          </a-table>
        </a-col>
      </a-row>
    </a-card>

    <!-- Create/Edit Modal -->
    <a-modal
      v-model:visible="modalVisible"
      :title="modalTitle"
      width="500px"
      @ok="handleSubmit"
      @cancel="handleCancel"
    >
      <a-form
        ref="formRef"
        :model="formData"
        :rules="formRules"
        layout="vertical"
      >
        <a-form-item label="组织名称" field="name">
          <a-input v-model="formData.name" placeholder="请输入组织名称" />
        </a-form-item>

        <a-form-item label="组织编码" field="code">
          <a-input v-model="formData.code" placeholder="请输入组织编码" />
        </a-form-item>

        <a-form-item label="上级组织" field="parent_id">
          <a-tree-select
            v-model="formData.parent_id"
            :data="parentOrgOptions"
            placeholder="选择上级组织（可选）"
            :allow-clear="!isCreatingChild"
            :disabled="isCreatingChild"
          />
        </a-form-item>

        <a-form-item label="状态" field="status">
          <a-select v-model="formData.status">
            <a-option :value="1">启用</a-option>
            <a-option :value="0">停用</a-option>
          </a-select>
        </a-form-item>
      </a-form>
    </a-modal>

    <!-- Column Config Modal -->
    <a-modal
      v-model:visible="columnConfigVisible"
      title="列配置"
      @ok="
        () => {
          columnConfigVisible = false;
        }
      "
      @cancel="columnConfigVisible = false"
    >
      <a-checkbox-group v-model="selectedColumns" direction="vertical">
        <a-checkbox
          v-for="column in allColumns"
          :key="column.key"
          :value="column.key"
          :disabled="column.required"
        >
          {{ column.title }}
        </a-checkbox>
      </a-checkbox-group>
    </a-modal>
  </div>
</template>

<script setup lang="ts">
  import {
    computed,
    ref,
    reactive,
    watch,
    nextTick,
    onMounted,
    onUnmounted,
  } from 'vue';
  import { useI18n } from 'vue-i18n';
  import { Message, Modal } from '@arco-design/web-vue';
  import { useOrganizationStore } from '@/store/modules/system/organization';
  import { useAppStore } from '@/store';
  import useLoading from '@/hooks/loading';
  import useResponsive from '@/hooks/responsive';
  import type {
    Organization,
    OrganizationCreateRequest,
  } from '@/api/system/organization';
  import type { TableColumnData } from '@arco-design/web-vue/es/table/interface';
  import cloneDeep from 'lodash/cloneDeep';
  import Sortable from 'sortablejs';

  type SizeProps = 'mini' | 'small' | 'medium' | 'large';
  type Column = TableColumnData & { checked?: true };

  const generateFormModel = () => {
    return {
      search: '',
      status: undefined as number | undefined,
      createdTime: [],
    };
  };

  const { loading, setLoading } = useLoading(true);
  const { t } = useI18n();
  const organizationStore = useOrganizationStore();
  const appStore = useAppStore();
  const renderData = ref<Organization[]>([]);
  const formModel = ref(generateFormModel());
  const cloneColumns = ref<Column[]>([]);
  const showColumns = ref<Column[]>([]);
  const size = ref<SizeProps>('medium');

  // Responsive state
  const treeHeight = ref(400);
  const windowWidth = ref(window.innerWidth);

  // Initialize responsive hook
  useResponsive(false);

  const basePagination = {
    current: 1,
    pageSize: 20,
    total: 0,
  };
  const pagination = reactive({
    ...basePagination,
  });

  // Tree state
  const selectedTreeKeys = ref<string[]>([]);
  const expandedKeys = ref<string[]>([]);
  const switchLoading = ref<Record<number, boolean>>({});

  // Modal state
  const modalVisible = ref(false);
  const isEdit = ref(false);
  const isCreatingChild = ref(false);
  const editingId = ref<number | undefined>();
  const parentOrgForChild = ref<Organization | undefined>();

  // Form state
  const formRef = ref();
  const formData = reactive<
    Partial<OrganizationCreateRequest & { id?: number }>
  >({
    name: '',
    code: '',
    status: 1,
    parent_id: undefined,
  });

  const formRules = {
    name: [{ required: true, message: '请输入组织名称' }],
    code: [{ required: true, message: '请输入组织编码' }],
    status: [{ required: true, message: '请选择状态' }],
  };

  // Column configuration
  const columnConfigVisible = ref(false);
  const selectedColumns = ref([...organizationStore.visibleColumns]);

  const allColumns = [
    { key: 'name', title: '组织名称', required: true },
    { key: 'code', title: '组织编码', required: true },
    { key: 'status', title: '状态', required: false },
    { key: 'user_count', title: '人数统计', required: false },
    { key: 'created_at', title: '创建时间', required: false },
    { key: 'updated_at', title: '更新时间', required: false },
    { key: 'operations', title: '操作', required: true },
  ];

  // Helper functions
  const transformToTreeData = (data: Organization[]): any[] => {
    return data.map((item) => ({
      key: item.id.toString(),
      title: item.name,
      id: item.id,
      status: item.status,
      user_count: item.user_count,
      children: item.children ? transformToTreeData(item.children) : [],
    }));
  };

  const transformToSelectOptions = (data: Organization[]): any[] => {
    const options: any[] = [];

    const addOptions = (items: Organization[], level = 0) => {
      items.forEach((item) => {
        options.push({
          key: item.id,
          title: '  '.repeat(level) + item.name,
          value: item.id,
          disabled: false,
        });
        if (item.children) {
          addOptions(item.children, level + 1);
        }
      });
    };

    addOptions(data);
    return options;
  };

  const resetForm = () => {
    formData.name = '';
    formData.code = '';
    formData.status = 1;
    formData.parent_id = undefined;
    editingId.value = undefined;
    formRef.value?.clearValidate();
  };

  // Computed properties
  const modalTitle = computed(() => {
    if (isCreatingChild.value && parentOrgForChild.value) {
      return `新增子组织到 - ${parentOrgForChild.value.name}`;
    }
    return isEdit.value ? `编辑组织 - ${formData.name}` : '新增组织';
  });

  const organizationTreeData = computed(() => {
    return transformToTreeData(organizationStore.organizationTree);
  });

  const parentOrgOptions = computed(() => {
    return transformToSelectOptions(organizationStore.organizationTree);
  });

  const densityList = computed(() => [
    {
      name: t('organization.size.mini'),
      value: 'mini',
    },
    {
      name: t('organization.size.small'),
      value: 'small',
    },
    {
      name: t('organization.size.medium'),
      value: 'medium',
    },
    {
      name: t('organization.size.large'),
      value: 'large',
    },
  ]);

  const columns = computed<TableColumnData[]>(() => [
    {
      title: t('organization.columns.index'),
      dataIndex: 'index',
      slotName: 'index',
      width: 80,
    },
    {
      title: t('organization.columns.name'),
      dataIndex: 'name',
      ellipsis: true,
      tooltip: true,
    },
    {
      title: t('organization.columns.code'),
      dataIndex: 'code',
      width: 120,
    },
    {
      title: t('organization.columns.status'),
      dataIndex: 'status',
      slotName: 'status',
      width: 100,
    },
    {
      title: t('organization.columns.userCount'),
      dataIndex: 'user_count',
      slotName: 'user_count',
      width: 150,
    },
    {
      title: t('organization.columns.createdTime'),
      dataIndex: 'created_at',
      width: 180,
      render: ({ record }: any) => {
        return new Date(record.created_at).toLocaleString();
      },
    },
    {
      title: t('organization.columns.operations'),
      dataIndex: 'operations',
      slotName: 'operations',
      width: 200,
      fixed: 'right',
    },
  ]);

  // Event handlers
  const search = () => {
    // Apply search filters to organization list
    fetchData({
      ...pagination,
      current: 1,
      search: formModel.value.search,
      status: formModel.value.status,
      createdTime: formModel.value.createdTime,
    });
  };

  const reset = () => {
    formModel.value = generateFormModel();
    search();
  };

  const fetchData = async (params: any = { current: 1, pageSize: 20 }) => {
    setLoading(true);
    try {
      await organizationStore.fetchOrganizations();
      renderData.value = organizationStore.organizations;
      pagination.current = params.current;
      pagination.total = organizationStore.total || 0;
    } catch (err) {
      Message.error('获取数据失败');
    } finally {
      setLoading(false);
    }
  };

  const onPageChange = (current: number) => {
    pagination.current = current;
    fetchData({ ...pagination, current });
  };

  const handleRefresh = async () => {
    await Promise.all([
      organizationStore.fetchOrganizations(),
      organizationStore.fetchOrganizationTree(),
    ]);
    Message.success(t('organization.message.refreshSuccess'));
  };

  const handleSelectDensity = (
    val: string | number | Record<string, any> | undefined
  ) => {
    size.value = val as SizeProps;
  };

  const handleChange = (
    checked: boolean | (string | boolean | number)[],
    column: Column,
    index: number
  ) => {
    if (!checked) {
      cloneColumns.value = showColumns.value.filter(
        (item) => item.dataIndex !== column.dataIndex
      );
    } else {
      cloneColumns.value.splice(index, 0, column);
    }
  };

  const exchangeArray = <T extends Array<any>>(
    array: T,
    beforeIdx: number,
    newIdx: number,
    isDeep = false
  ): T => {
    const newArray = isDeep ? cloneDeep(array) : array;
    if (beforeIdx > -1 && newIdx > -1) {
      newArray.splice(
        beforeIdx,
        1,
        newArray.splice(newIdx, 1, newArray[beforeIdx]).pop()
      );
    }
    return newArray;
  };

  const popupVisibleChange = (val: boolean) => {
    if (val) {
      nextTick(() => {
        const el = document.getElementById(
          'organizationTableSetting'
        ) as HTMLElement;
        const sortable = new Sortable(el, {
          onEnd(e: any) {
            const { oldIndex, newIndex } = e;
            exchangeArray(cloneColumns.value, oldIndex, newIndex);
            exchangeArray(showColumns.value, oldIndex, newIndex);
          },
        });
      });
    }
  };

  const handleStatusChange = async (id: number, status: number) => {
    switchLoading.value[id] = true;
    try {
      await organizationStore.updateStatus(id, status);
      Message.success(
        t(
          `organization.message.${
            status === 1 ? 'enableSuccess' : 'disableSuccess'
          }`
        )
      );
    } catch (error: any) {
      Message.error(
        error.response?.data?.detail ||
          t('organization.message.operationFailed')
      );
    } finally {
      switchLoading.value[id] = false;
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await organizationStore.deleteOrg(id);
      Message.success(t('organization.message.deleteSuccess'));
    } catch (error: any) {
      Message.error(
        error.response?.data?.detail || t('organization.message.deleteFailed')
      );
    }
  };

  const showCreateChildModal = (parentOrg: Organization) => {
    isEdit.value = false;
    isCreatingChild.value = true;
    parentOrgForChild.value = parentOrg;
    resetForm();
    formData.parent_id = parentOrg.id;
    modalVisible.value = true;
  };

  const showEditModal = (org: Organization) => {
    isEdit.value = true;
    isCreatingChild.value = false;
    parentOrgForChild.value = undefined;
    editingId.value = org.id;
    formData.name = org.name;
    formData.code = org.code;
    formData.status = org.status;
    formData.parent_id = org.parent_id;
    modalVisible.value = true;
  };

  const handleTreeSelect = (selectedKeys: string[]) => {
    if (selectedKeys.length > 0) {
      const orgId = parseInt(selectedKeys[0], 10);
      organizationStore.setSelectedOrg(orgId);
    }
  };

  const handleContextMenu = async (action: string, nodeData: any) => {
    const org = organizationStore.findNodeInTree(
      organizationStore.organizationTree,
      nodeData.id
    );
    if (!org) return;

    switch (action) {
      case 'add-child':
        showCreateChildModal(org);
        break;
      case 'edit':
        showEditModal(org);
        break;
      case 'enable':
      case 'disable':
        await handleStatusChange(org.id, action === 'enable' ? 1 : 0);
        break;
      case 'delete':
        Modal.confirm({
          title: t('organization.delete.title'),
          content: t('organization.delete.content', { name: org.name }),
          onOk: () => handleDelete(org.id),
        });
        break;
      default:
        break;
    }
  };

  // Modal handlers
  const showCreateModal = () => {
    isEdit.value = false;
    isCreatingChild.value = false;
    parentOrgForChild.value = undefined;
    resetForm();
    modalVisible.value = true;
  };

  const handleSubmit = async () => {
    try {
      await formRef.value?.validate();

      if (isEdit.value && editingId.value) {
        await organizationStore.updateExistingOrganization(editingId.value, {
          name: formData.name,
          code: formData.code,
          status: formData.status,
          parent_id: formData.parent_id,
        });
        Message.success(t('organization.message.updateSuccess'));
      } else {
        const newOrg = await organizationStore.createNewOrganization({
          name: formData.name || '',
          code: formData.code || '',
          status: formData.status || 1,
          parent_id: formData.parent_id,
        });

        // Expand to show the new organization
        if (newOrg.parent_id) {
          const expandPath = organizationStore.expandToNode(
            organizationStore.organizationTree,
            newOrg.id
          );
          expandedKeys.value = [
            ...new Set([...expandedKeys.value, ...expandPath.map(String)]),
          ];
        }

        Message.success(t('organization.message.createSuccess'));
      }

      modalVisible.value = false;
      resetForm();
    } catch (error: any) {
      if (error.fields) {
        return; // Form validation error
      }
      Message.error(
        error.response?.data?.detail ||
          t('organization.message.operationFailed')
      );
    }
  };

  const handleCancel = () => {
    modalVisible.value = false;
    resetForm();
  };

  // Responsive tree management functions
  const calculateTreeHeight = () => {
    const viewportHeight = window.innerHeight;
    const headerHeight = 140; // Approximate header and breadcrumb height
    const footerHeight = 60;
    const cardPadding = 40;
    const cardHeaderHeight = 56;

    return Math.max(
      300,
      viewportHeight -
        headerHeight -
        footerHeight -
        cardPadding -
        cardHeaderHeight
    );
  };

  const expandAllNodes = () => {
    const getAllNodeKeys = (nodes: any[]): string[] => {
      let keys: string[] = [];
      nodes.forEach((node) => {
        keys.push(node.key);
        if (node.children && node.children.length > 0) {
          keys = keys.concat(getAllNodeKeys(node.children));
        }
      });
      return keys;
    };

    expandedKeys.value = getAllNodeKeys(organizationTreeData.value);
  };

  const collapseAllNodes = () => {
    expandedKeys.value = [];
  };

  const refreshTree = async () => {
    try {
      await organizationStore.fetchOrganizationTree();
      Message.success(t('organization.message.refreshSuccess'));
    } catch (error) {
      Message.error(t('organization.message.operationFailed'));
    }
  };

  const handleResize = () => {
    windowWidth.value = window.innerWidth;
    treeHeight.value = calculateTreeHeight();
  };

  // Responsive behavior based on screen size
  const isMobile = computed(() => windowWidth.value < 768);
  const isTablet = computed(
    () => windowWidth.value >= 768 && windowWidth.value < 1200
  );
  const isDesktop = computed(() => windowWidth.value >= 1200);

  // Use responsive behavior in tree expansion
  const shouldAutoExpand = computed(() => {
    return isDesktop.value || (isTablet.value && !isMobile.value);
  });

  // Initialize data
  fetchData();

  // Watch columns for dynamic updates
  watch(
    () => columns.value,
    (val) => {
      cloneColumns.value = cloneDeep(val);
      cloneColumns.value.forEach((item) => {
        item.checked = true;
      });
      showColumns.value = cloneDeep(cloneColumns.value);
    },
    { deep: true, immediate: true }
  );

  // Initialize tree data
  Promise.all([
    organizationStore.fetchOrganizations(),
    organizationStore.fetchOrganizationTree(),
  ]).then(() => {
    renderData.value = organizationStore.organizations;
    pagination.total = organizationStore.total || 0;
  });

  // Lifecycle hooks for responsive behavior
  onMounted(() => {
    treeHeight.value = calculateTreeHeight();
    window.addEventListener('resize', handleResize);

    // Auto-expand first level on desktop and tablet
    if (shouldAutoExpand.value && organizationTreeData.value.length > 0) {
      expandedKeys.value = organizationTreeData.value.map((node) => node.key);
    }
  });

  onUnmounted(() => {
    window.removeEventListener('resize', handleResize);
  });

  // Watch for responsive changes
  watch(
    () => appStore.device,
    (device) => {
      if (device === 'mobile') {
        // On mobile, collapse all nodes by default
        expandedKeys.value = [];
      } else if (organizationTreeData.value.length > 0) {
        // On desktop/tablet, expand first level
        expandedKeys.value = organizationTreeData.value.map((node) => node.key);
      }
    },
    { immediate: true }
  );
</script>

<script lang="ts">
  export default {
    name: 'Organization',
  };
</script>

<style scoped lang="less">
  .container {
    padding: 0 20px 20px 20px;
  }

  .tree-card {
    height: fit-content;

    :deep(.arco-card-body) {
      padding: 16px;
      overflow: hidden;
    }

    :deep(.arco-card-header) {
      border-bottom: 1px solid var(--color-border-2);
      padding: 12px 16px;
    }
  }

  .tree-container {
    height: 100%;
    min-height: 300px;
    max-height: 70vh;
    overflow: hidden;
  }

  .tree-column {
    margin-bottom: 16px;

    @media (max-width: 767px) {
      margin-bottom: 20px;
    }
  }

  .table-column {
    @media (max-width: 767px) {
      margin-top: 16px;
    }
  }

  .tree-node-wrapper {
    display: flex;
    align-items: center;
    justify-content: space-between;
    width: 100%;
    padding: 4px 8px;
    border-radius: 4px;
    transition: all 0.2s;
    min-height: 32px;

    &:hover {
      background-color: var(--color-fill-2);
    }

    &.tree-node-selected {
      background-color: var(--color-primary-light-1);
      color: var(--color-primary-6);
    }
  }

  .tree-node-title {
    flex: 1;
    font-size: 14px;
    font-weight: 500;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;

    @media (max-width: 767px) {
      font-size: 13px;
    }
  }

  .tree-node-extra {
    flex-shrink: 0;
    margin-left: 8px;

    @media (max-width: 767px) {
      margin-left: 4px;

      :deep(.arco-tag) {
        font-size: 11px;
        padding: 1px 4px;
      }
    }
  }

  .action-icon {
    margin-left: 12px;
    cursor: pointer;
    padding: 4px;
    border-radius: 4px;
    transition: all 0.2s;

    &:hover {
      background-color: var(--color-fill-2);
    }
  }

  .active {
    color: #0960bd;
    background-color: #e3f4fc;
  }

  .setting {
    display: flex;
    align-items: center;
    width: 200px;

    .title {
      margin-left: 12px;
      cursor: pointer;
    }
  }

  .ml-1 {
    margin-left: 4px;
  }

  .mb-4 {
    margin-bottom: 16px;
  }

  .text-red-500 {
    color: #f53f3f;
  }

  :deep(.arco-table) {
    .arco-table-th {
      background-color: var(--color-fill-1);
    }
  }

  :deep(.arco-tree) {
    .arco-tree-node-title {
      width: 100%;
      overflow: visible;
    }

    .arco-tree-node {
      .arco-tree-node-title {
        padding: 0;
      }
    }

    .arco-tree-node-indent {
      @media (max-width: 767px) {
        width: 16px;
      }
    }

    .arco-tree-node-switcher {
      @media (max-width: 767px) {
        width: 16px;
        height: 24px;
        margin-right: 4px;
      }
    }
  }

  // Responsive layout adjustments
  @media (max-width: 1199px) {
    .container {
      padding: 0 16px 16px 16px;
    }
  }

  @media (max-width: 767px) {
    .container {
      padding: 0 12px 12px 12px;
    }

    :deep(.general-card) {
      .arco-card-body {
        padding: 16px;
      }
    }

    // Stack layout on mobile
    .tree-column,
    .table-column {
      margin-bottom: 16px;
    }

    // Smaller form on mobile
    :deep(.arco-form) {
      .arco-form-item {
        margin-bottom: 16px;
      }

      .arco-form-item-label {
        font-size: 13px;
      }
    }

    // Adjust table for mobile
    :deep(.arco-table) {
      font-size: 13px;

      .arco-table-th,
      .arco-table-td {
        padding: 8px 4px;
      }
    }
  }

  :deep(.arco-card-meta-title) {
    font-size: 14px;
  }

  :deep(.general-card) {
    .arco-card-body {
      padding: 20px;
    }
  }
</style>
