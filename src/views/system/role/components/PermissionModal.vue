<template>
  <a-modal
    v-model:visible="modalVisible"
    title="权限配置"
    width="800px"
    :footer="false"
    @cancel="handleCancel"
  >
    <div v-if="role">
      <a-alert type="info" :message="roleMessage" class="mb-4" show-icon />

      <a-tabs default-active-key="function" type="rounded">
        <!-- Function Permissions Tab -->
        <a-tab-pane key="function" title="功能权限">
          <div class="permission-content">
            <div class="mb-4">
              <a-space>
                <a-button type="outline" @click="expandAll">
                  <template #icon>
                    <icon-expand />
                  </template>
                  全部展开
                </a-button>
                <a-button type="outline" @click="collapseAll">
                  <template #icon>
                    <icon-shrink />
                  </template>
                  全部收起
                </a-button>
                <a-button type="outline" @click="selectAll">
                  <template #icon>
                    <icon-check />
                  </template>
                  全选
                </a-button>
                <a-button type="outline" @click="selectNone">
                  <template #icon>
                    <icon-close />
                  </template>
                  清空
                </a-button>
              </a-space>
            </div>

            <a-spin :loading="roleStore.menuTreeLoading">
              <a-tree
                v-if="treeData.length > 0"
                ref="treeRef"
                v-model:checked-keys="checkedKeys"
                v-model:expanded-keys="expandedKeys"
                :data="treeData"
                :checkable="true"
                :check-strictly="false"
                :show-line="true"
                :virtual-list-props="{
                  height: 400,
                  threshold: 100,
                }"
                @check="handleTreeCheck"
              >
                <template #title="nodeData">
                  <div class="tree-node-title">
                    <span>{{ nodeData.name }}</span>
                    <a-tag
                      v-if="nodeData.permission_code"
                      size="small"
                      class="ml-2"
                    >
                      {{ nodeData.permission_code }}
                    </a-tag>
                  </div>
                </template>
              </a-tree>
              <a-empty v-else description="暂无权限数据" />
            </a-spin>
          </div>
        </a-tab-pane>

        <!-- Data Permissions Tab -->
        <a-tab-pane key="data" title="数据权限">
          <div class="permission-content">
            <a-alert
              type="warning"
              message="数据权限功能暂未开放"
              description="数据权限用于控制用户可以访问的数据范围，如只能查看自己创建的数据、部门数据或全部数据等。"
              show-icon
            />
          </div>
        </a-tab-pane>
      </a-tabs>

      <!-- Footer Actions -->
      <div class="modal-footer">
        <a-space>
          <a-button @click="handleCancel">取消</a-button>
          <a-button type="primary" :loading="saving" @click="handleSave">
            保存权限
          </a-button>
        </a-space>
      </div>
    </div>
  </a-modal>
</template>

<script setup lang="ts">
  import { ref, computed, watch, nextTick } from 'vue';
  import { Message } from '@arco-design/web-vue';
  import { useRoleStore } from '@/store/modules/system/role';
  import type { Role, MenuTreeNode } from '@/api/system/role';

  interface TreeNode {
    key: string;
    title: string;
    children?: TreeNode[];
    name: string;
    permission_code: string;
  }

  const props = defineProps<{
    visible: boolean;
    role: Role | null;
  }>();

  const emit = defineEmits<{
    'update:visible': [value: boolean];
    'success': [];
  }>();

  const roleStore = useRoleStore();
  const treeRef = ref();
  const saving = ref(false);
  const checkedKeys = ref<string[]>([]);
  const expandedKeys = ref<string[]>([]);

  const modalVisible = computed({
    get: () => props.visible,
    set: (value) => emit('update:visible', value),
  });

  const roleMessage = computed(() => {
    return props.role ? `正在为角色 "${props.role.name}" 配置权限` : '';
  });

  // Convert menu tree to tree component format
  const treeData = computed(() => {
    const convertNode = (node: MenuTreeNode): TreeNode => {
      return {
        key: node.permission_code, // Use permission_code as key for checking
        title: node.name,
        name: node.name,
        permission_code: node.permission_code,
        children: node.children?.map(convertNode) || [],
      };
    };

    return roleStore.menuTree.map(convertNode);
  });

  // Get all permission codes from tree (flat list)
  const getAllPermissionCodes = (
    nodes: TreeNode[] = treeData.value
  ): string[] => {
    const codes: string[] = [];
    const traverse = (nodeList: TreeNode[]) => {
      nodeList.forEach((node) => {
        if (node.permission_code) {
          codes.push(node.permission_code);
        }
        if (node.children) {
          traverse(node.children);
        }
      });
    };
    traverse(nodes);
    return codes;
  };

  // Get all keys for expansion
  const getAllKeys = (nodes: TreeNode[] = treeData.value): string[] => {
    const keys: string[] = [];
    const traverse = (nodeList: TreeNode[]) => {
      nodeList.forEach((node) => {
        keys.push(node.key);
        if (node.children) {
          traverse(node.children);
        }
      });
    };
    traverse(nodes);
    return keys;
  };

  // Tree operations
  const expandAll = () => {
    expandedKeys.value = getAllKeys();
  };

  const collapseAll = () => {
    expandedKeys.value = [];
  };

  const selectAll = () => {
    checkedKeys.value = getAllPermissionCodes();
  };

  const selectNone = () => {
    checkedKeys.value = [];
  };

  const handleTreeCheck = (checkedKeysValue: string[]) => {
    checkedKeys.value = checkedKeysValue;
  };

  // Load role permissions when modal opens
  const loadRolePermissions = async () => {
    if (!props.role) return;

    try {
      // Load menu tree if not already loaded
      if (roleStore.menuTree.length === 0) {
        await roleStore.fetchMenuTree();
      }

      // Load current role permissions
      const permissions = await roleStore.fetchRolePermissions(props.role.id);
      checkedKeys.value = permissions.permission_codes;

      // Auto expand first level
      nextTick(() => {
        const firstLevelKeys = treeData.value.map((node) => node.key);
        expandedKeys.value = firstLevelKeys;
      });
    } catch (error: any) {
      Message.error(error.response?.data?.detail || '加载权限数据失败');
    }
  };

  // Save permissions
  const handleSave = async () => {
    if (!props.role) return;

    saving.value = true;
    try {
      await roleStore.updateRolePermissions(props.role.id, checkedKeys.value);
      emit('success');
      modalVisible.value = false;
    } catch (error: any) {
      Message.error(error.response?.data?.detail || '保存权限失败');
    } finally {
      saving.value = false;
    }
  };

  const handleCancel = () => {
    modalVisible.value = false;
  };

  // Watch modal visibility
  watch(
    () => props.visible,
    (visible) => {
      if (visible && props.role) {
        loadRolePermissions();
      } else {
        // Reset state when modal closes
        checkedKeys.value = [];
        expandedKeys.value = [];
      }
    }
  );
</script>

<style scoped lang="less">
  .mb-4 {
    margin-bottom: 16px;
  }

  .ml-2 {
    margin-left: 8px;
  }

  .permission-content {
    min-height: 300px;
  }

  .tree-node-title {
    display: flex;
    align-items: center;
    width: 100%;
  }

  .modal-footer {
    margin-top: 16px;
    padding-top: 16px;
    border-top: 1px solid var(--color-border-2);
    text-align: right;
  }

  :deep(.arco-tree) {
    .arco-tree-node {
      .arco-tree-node-title {
        width: 100%;
      }
    }
  }
</style>
