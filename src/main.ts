import { createApp } from 'vue';
import ArcoVue from '@arco-design/web-vue';
import ArcoVueIcon from '@arco-design/web-vue/es/icon';
import globalComponents from '@/components';
import store, { useUserStore } from '@/store';
import router from './router';
import i18n from './locale';
import directive from './directive';
import './mock';
import App from './App.vue';
// Styles are imported via arco-plugin. See config/plugin/arcoStyleImport.ts in the directory for details
// 样式通过 arco-plugin 插件导入。详见目录文件 config/plugin/arcoStyleImport.ts
// https://arco.design/docs/designlab/use-theme-package
import '@/assets/style/global.less';
import '@/api/interceptor';

const app = createApp(App);

app.use(ArcoVue, {});
app.use(ArcoVueIcon);

app.use(router);
app.use(store);
app.use(i18n);
app.use(globalComponents);
app.use(directive);

// 全局挂载权限判断，兼容 $hasPermission 旧用法
const userStore = useUserStore();
app.config.globalProperties.$hasPermission = (
  permission: string | string[]
) => {
  if (Array.isArray(permission)) {
    // 任一权限即可
    return userStore.hasAnyPermission(permission);
  }
  return userStore.hasPermission(permission);
};
app.config.globalProperties.$hasAnyPermission = (permissions: string[]) => {
  return userStore.hasAnyPermission(permissions);
};

app.mount('#app');
