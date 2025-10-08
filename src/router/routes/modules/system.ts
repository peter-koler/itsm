import { DEFAULT_LAYOUT } from '../base';
import { AppRouteRecordRaw } from '../types';

const SYSTEM: AppRouteRecordRaw = {
  path: '/system',
  name: 'system',
  component: DEFAULT_LAYOUT,
  meta: {
    locale: 'menu.system',
    requiresAuth: true,
    icon: 'icon-settings',
    order: 10,
    permissions: ['system'], // System menu permission
  },
  children: [
    {
      path: 'organization',
      name: 'OrganizationManagement',
      component: () => import('@/views/system/organization/index.vue'),
      meta: {
        locale: 'menu.system.organization',
        requiresAuth: true,
        permissions: ['system:organization'], // Organization management permission
      },
    },
    {
      path: 'user',
      name: 'UserManagement',
      component: () => import('@/views/system/user/index.vue'),
      meta: {
        locale: 'menu.system.user',
        requiresAuth: true,
        permissions: ['system:user'], // User management permission
      },
    },
    {
      path: 'role',
      name: 'RoleManagement',
      component: () => import('@/views/system/role/index.vue'),
      meta: {
        locale: 'menu.system.role',
        requiresAuth: true,
        permissions: ['system:role'], // Role management permission
      },
    },
    {
      path: 'settings',
      name: 'SystemSettings',
      component: () => import('@/views/system/settings/index.vue'),
      meta: {
        locale: 'menu.system.settings',
        requiresAuth: true,
        permissions: ['system:settings'], // System settings permission
      },
    },
  ],
};

export default SYSTEM;
