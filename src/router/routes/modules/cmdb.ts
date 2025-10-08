import { DEFAULT_LAYOUT } from '../base';
import { AppRouteRecordRaw } from '../types';

const CMDB: AppRouteRecordRaw = {
  path: '/cmdb',
  name: 'cmdb',
  component: DEFAULT_LAYOUT,
  meta: {
    locale: 'menu.cmdb',
    requiresAuth: true,
    icon: 'icon-settings',
    order: 5,
    permissions: ['cmdb'], // CMDB menu permission
  },
  children: [
    {
      path: 'model-management',
      name: 'ModelManagement',
      component: () => import('@/views/cmdb/model-management/index.vue'),
      meta: {
        locale: 'menu.cmdb.modelManagement',
        requiresAuth: true,
        permissions: ['cmdb:model'], // Model management permission
      },
    },
    {
      path: 'validation-rules',
      name: 'ValidationRules',
      component: () => import('@/views/cmdb/validation-rules/index.vue'),
      meta: {
        locale: 'menu.cmdb.validationRules',
        requiresAuth: true,
        permissions: ['cmdb:validation'], // Validation rules permission
      },
    },
    {
      path: 'config-repository',
      name: 'ConfigRepository',
      component: () => import('@/views/cmdb/config-repository/index.vue'),
      meta: {
        locale: 'menu.cmdb.configRepository',
        requiresAuth: true,
        permissions: ['cmdb:config'], // Configuration repository permission
      },
    },
    {
      path: 'relation-graph',
      name: 'RelationGraph',
      component: () => import('@/views/cmdb/relation-graph/index.vue'),
      meta: {
        locale: 'menu.cmdb.relationGraph',
        requiresAuth: true,
        permissions: ['cmdb:relation'], // Relation graph permission
      },
    },
    {
      path: 'triggers',
      name: 'Triggers',
      component: () => import('@/views/cmdb/triggers/index.vue'),
      meta: {
        locale: 'menu.cmdb.triggers',
        requiresAuth: true,
        permissions: ['cmdb:trigger'], // Trigger management permission
      },
    },
    {
      path: 'expiry-records',
      name: 'ExpiryRecords',
      component: () => import('@/views/cmdb/expiry-records/index.vue'),
      meta: {
        locale: 'menu.cmdb.expiry_records',
        requiresAuth: true,
        permissions: ['cmdb:expiry'], // Expiry records permission
      },
    },
    {
      path: 'relation-types',
      name: 'RelationTypes',
      component: () => import('@/views/cmdb/relation-types/index.vue'),
      meta: {
        locale: 'menu.cmdb.relation-types',
        requiresAuth: true,
        permissions: ['cmdb:relation_type'], // Relation types permission
      },
    },
  ],
};

export default CMDB;
