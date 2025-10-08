<template>
  <a-modal
    v-model:visible="modalVisible"
    title="成员配置"
    width="1200px"
    :footer="false"
    @cancel="handleCancel"
  >
    <div v-if="role">
      <a-alert type="info" :message="roleMessage" class="mb-4" show-icon />

      <a-row :gutter="16">
        <!-- Left Side: Organization Tree -->
        <a-col :span="8">
          <a-card title="组织架构" size="small">
            <template #extra>
              <a-tooltip content="刷新">
                <a-button
                  type="text"
                  size="small"
                  @click="refreshOrganizations"
                >
                  <template #icon>
                    <icon-refresh />
                  </template>
                </a-button>
              </a-tooltip>
            </template>
            <a-spin :loading="organizationStore.treeLoading">
              <a-tree
                v-model:selected-keys="selectedOrgKeys"
                :data="organizationTreeData"
                :show-line="true"
                :block-node="true"
                @select="handleOrgSelect"
              >
                <template #title="nodeData">
                  <div class="tree-node-wrapper">
                    <span class="tree-node-title">{{ nodeData.title }}</span>
                    <a-space class="tree-node-extra" size="mini">
                      <a-tooltip content="添加整个组织">
                        <a-button
                          type="text"
                          size="mini"
                          @click.stop="addOrganizationMembers(nodeData.id)"
                        >
                          <template #icon>
                            <icon-plus />
                          </template>
                        </a-button>
                      </a-tooltip>
                    </a-space>
                  </div>
                </template>
              </a-tree>
            </a-spin>
          </a-card>
        </a-col>

        <!-- Middle: Available Users -->
        <a-col :span="8">
          <a-card title="可用用户" size="small">
            <template #extra>
              <a-tooltip content="刷新">
                <a-button type="text" size="small" @click="refreshUsers">
                  <template #icon>
                    <icon-refresh />
                  </template>
                </a-button>
              </a-tooltip>
            </template>

            <!-- Search -->
            <div class="mb-3">
              <a-input
                v-model="userSearchText"
                placeholder="搜索用户"
                allow-clear
                @input="handleUserSearch"
              >
                <template #prefix>
                  <icon-search />
                </template>
              </a-input>
            </div>

            <a-spin :loading="userStore.loading">
              <div class="user-list">
                <div
                  v-for="user in availableUsers"
                  :key="user.id"
                  class="user-item"
                >
                  <div class="user-info">
                    <div class="user-name">{{ user.name }}</div>
                    <div class="user-details">
                      {{ user.username }} | {{ user.email || '-' }}
                    </div>
                    <div class="user-orgs">
                      <a-tag
                        v-for="org in user.organizations"
                        :key="org"
                        size="small"
                      >
                        {{ org }}
                      </a-tag>
                    </div>
                  </div>
                  <a-button
                    type="text"
                    size="small"
                    @click="addUserMember(user.id)"
                  >
                    <template #icon>
                      <icon-plus />
                    </template>
                  </a-button>
                </div>
                <a-empty
                  v-if="availableUsers.length === 0"
                  description="暂无可用用户"
                />
              </div>
            </a-spin>
          </a-card>
        </a-col>

        <!-- Right Side: Current Members -->
        <a-col :span="8">
          <a-card title="当前成员" size="small">
            <template #extra>
              <a-space>
                <span class="member-count"
                  >共 {{ currentMembers.length }} 人</span
                >
                <a-tooltip content="刷新">
                  <a-button type="text" size="small" @click="refreshMembers">
                    <template #icon>
                      <icon-refresh />
                    </template>
                  </a-button>
                </a-tooltip>
              </a-space>
            </template>

            <a-spin :loading="membersLoading">
              <div class="member-list">
                <div
                  v-for="member in currentMembers"
                  :key="member.id"
                  class="member-item"
                >
                  <div class="member-info">
                    <div class="member-name">{{ member.name }}</div>
                    <div class="member-details">
                      {{ member.username }} | {{ member.email || '-' }}
                    </div>
                    <div class="member-orgs">
                      <a-tag
                        v-for="org in member.organizations"
                        :key="org"
                        size="small"
                      >
                        {{ org }}
                      </a-tag>
                    </div>
                  </div>
                  <a-popconfirm
                    content="确定要移除此成员吗？"
                    @ok="removeMember(member.id)"
                  >
                    <a-button type="text" size="small" status="danger">
                      <template #icon>
                        <icon-minus />
                      </template>
                    </a-button>
                  </a-popconfirm>
                </div>
                <a-empty
                  v-if="currentMembers.length === 0"
                  description="暂无成员"
                />
              </div>
            </a-spin>
          </a-card>
        </a-col>
      </a-row>

      <!-- Footer Actions -->
      <div class="modal-footer">
        <a-space>
          <a-button @click="handleCancel">关闭</a-button>
        </a-space>
      </div>
    </div>
  </a-modal>
</template>

<script setup lang="ts">
  import { ref, computed, watch } from 'vue';
  import { Message } from '@arco-design/web-vue';
  import { useRoleStore } from '@/store/modules/system/role';
  import { useOrganizationStore } from '@/store/modules/system/organization';
  import { useUserStore } from '@/store/modules/system/user';
  import type { Role, RoleMemberResponse } from '@/api/system/role';
  import type { Organization } from '@/api/system/organization';

  const props = defineProps<{
    visible: boolean;
    role: Role | null;
  }>();

  const emit = defineEmits<{
    'update:visible': [value: boolean];
    'success': [];
  }>();

  const roleStore = useRoleStore();
  const organizationStore = useOrganizationStore();
  const userStore = useUserStore();

  // State
  const selectedOrgKeys = ref<string[]>([]);
  const userSearchText = ref('');
  const currentMembers = ref<RoleMemberResponse[]>([]);
  const membersLoading = ref(false);

  const modalVisible = computed({
    get: () => props.visible,
    set: (value) => emit('update:visible', value),
  });

  const roleMessage = computed(() => {
    return props.role ? `正在为角色 "${props.role.name}" 配置成员` : '';
  });

  // Computed
  const organizationTreeData = computed(() => {
    const transformToTreeData = (data: Organization[]): any[] => {
      return data.map((item) => ({
        key: item.id.toString(),
        title: item.name,
        id: item.id,
        children: item.children ? transformToTreeData(item.children) : [],
      }));
    };
    return transformToTreeData(organizationStore.organizationTree);
  });

  const availableUsers = computed(() => {
    // Filter out users who are already members
    const memberIds = new Set(currentMembers.value.map((m) => m.id));
    return userStore.users.filter((user) => !memberIds.has(user.id));
  });

  // Simple debounce for user search
  let searchTimeout: number;
  const handleUserSearch = () => {
    clearTimeout(searchTimeout);
    searchTimeout = window.setTimeout(() => {
      userStore.setSearch(userSearchText.value);
      userStore.fetchUsers();
    }, 300);
  };

  // Member operations
  const refreshMembers = async () => {
    if (!props.role) return;

    membersLoading.value = true;
    try {
      const members = await roleStore.fetchRoleMembers(props.role.id);
      currentMembers.value = members;
    } catch (error: any) {
      Message.error(error.response?.data?.detail || '加载成员列表失败');
    } finally {
      membersLoading.value = false;
    }
  };

  // Organization operations
  const handleOrgSelect = (selectedKeys: string[]) => {
    if (selectedKeys.length > 0) {
      const orgId = parseInt(selectedKeys[0], 10);
      userStore.setSelectedOrg(orgId);
      userStore.fetchUsers();
    }
  };

  const refreshOrganizations = async () => {
    await organizationStore.fetchOrganizationTree();
    Message.success('组织架构刷新成功');
  };

  const addOrganizationMembers = async (orgId: number) => {
    if (!props.role) return;

    try {
      await roleStore.addMembersToRole(props.role.id, { org_ids: [orgId] });
      await refreshMembers();
      Message.success('组织成员添加成功');
      emit('success');
    } catch (error: any) {
      Message.error(error.response?.data?.detail || '添加组织成员失败');
    }
  };

  // User operations
  const refreshUsers = async () => {
    await userStore.fetchUsers();
    Message.success('用户列表刷新成功');
  };

  const addUserMember = async (userId: number) => {
    if (!props.role) return;

    try {
      await roleStore.addMembersToRole(props.role.id, { user_ids: [userId] });
      await refreshMembers();
      Message.success('用户添加成功');
      emit('success');
    } catch (error: any) {
      Message.error(error.response?.data?.detail || '添加用户失败');
    }
  };

  const removeMember = async (userId: number) => {
    if (!props.role) return;

    try {
      await roleStore.removeMembersFromRole(props.role.id, [userId]);
      await refreshMembers();
      Message.success('成员移除成功');
      emit('success');
    } catch (error: any) {
      Message.error(error.response?.data?.detail || '移除成员失败');
    }
  };

  const handleCancel = () => {
    modalVisible.value = false;
  };

  // Load data when modal opens
  const loadModalData = async () => {
    if (!props.role) return;

    try {
      // Load organizations if not already loaded
      if (organizationStore.organizationTree.length === 0) {
        await organizationStore.fetchOrganizationTree();
      }

      // Load users
      await userStore.fetchUsers();

      // Load current members
      await refreshMembers();
    } catch (error: any) {
      Message.error(error.response?.data?.detail || '加载数据失败');
    }
  };

  // Watch modal visibility
  watch(
    () => props.visible,
    (visible) => {
      if (visible && props.role) {
        loadModalData();
      } else {
        // Reset state when modal closes
        selectedOrgKeys.value = [];
        userSearchText.value = '';
        currentMembers.value = [];
        userStore.clearFilters();
      }
    }
  );
</script>

<style scoped lang="less">
  .mb-3 {
    margin-bottom: 12px;
  }

  .mb-4 {
    margin-bottom: 16px;
  }

  .tree-node-wrapper {
    display: flex;
    align-items: center;
    justify-content: space-between;
    width: 100%;
    padding: 2px 0;

    .tree-node-title {
      flex: 1;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .tree-node-extra {
      opacity: 0;
      transition: opacity 0.2s;
    }

    &:hover .tree-node-extra {
      opacity: 1;
    }
  }

  .user-list,
  .member-list {
    max-height: 400px;
    overflow-y: auto;
  }

  .user-item,
  .member-item {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 8px;
    margin-bottom: 8px;
    border: 1px solid var(--color-border-2);
    border-radius: 4px;
    transition: all 0.2s;

    &:hover {
      border-color: var(--color-primary-6);
      background-color: var(--color-primary-light-1);
    }
  }

  .user-info,
  .member-info {
    flex: 1;
    min-width: 0;
  }

  .user-name,
  .member-name {
    font-weight: 500;
    color: var(--color-text-1);
    margin-bottom: 4px;
  }

  .user-details,
  .member-details {
    font-size: 12px;
    color: var(--color-text-3);
    margin-bottom: 4px;
  }

  .user-orgs,
  .member-orgs {
    display: flex;
    flex-wrap: wrap;
    gap: 4px;
  }

  .member-count {
    font-size: 12px;
    color: var(--color-text-3);
  }

  .modal-footer {
    margin-top: 16px;
    padding-top: 16px;
    border-top: 1px solid var(--color-border-2);
    text-align: right;
  }

  :deep(.arco-card-body) {
    padding: 12px;
  }

  :deep(.arco-tree) {
    .arco-tree-node {
      .arco-tree-node-title {
        width: 100%;
      }
    }
  }
</style>
