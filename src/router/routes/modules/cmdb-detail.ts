import { DEFAULT_LAYOUT } from '../base';
import { AppRouteRecordRaw } from '../types';

const CMDB_DETAIL: AppRouteRecordRaw = {
  path: '/cmdb',
  name: 'cmdb-detail',
  component: DEFAULT_LAYOUT,
  meta: {
    locale: 'menu.cmdb',
    requiresAuth: true,
    icon: 'icon-storage',
    order: 5,
  },
  children: [
    {
      path: 'model-detail/:id',
      name: 'CmdbModelDetail',
      component: () => import('@/views/cmdb/model-detail/index.vue'),
      meta: {
        locale: 'menu.cmdb.modelDetail',
        requiresAuth: true,
        roles: ['*'],
        hideInMenu: true,
      },
    },
  ],
};

export default CMDB_DETAIL;
