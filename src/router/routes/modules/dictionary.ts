import { DEFAULT_LAYOUT } from '../base';
import { AppRouteRecordRaw } from '../types';

const DICTIONARY: AppRouteRecordRaw = {
  path: '/dictionary',
  name: 'dictionary',
  component: DEFAULT_LAYOUT,
  meta: {
    locale: 'menu.dictionary',
    requiresAuth: true,
    icon: 'icon-book',
    order: 6,
  },
  children: [
    {
      path: 'management',
      name: 'DictionaryManagement',
      component: () => import('@/views/dictionary/management/index.vue'),
      meta: {
        locale: 'menu.dictionary.management',
        requiresAuth: true,
        roles: ['*'],
      },
    },
  ],
};

export default DICTIONARY;
