import localeMessageBox from '@/components/message-box/locale/zh-CN';
import localeLogin from '@/views/login/locale/zh-CN';

import localeWorkplace from '@/views/dashboard/workplace/locale/zh-CN';

import localeMonitor from '@/views/dashboard/monitor/locale/zh-CN';

import localeSearchTable from '@/views/list/search-table/locale/zh-CN';
import localeCardList from '@/views/list/card/locale/zh-CN';

import localeStepForm from '@/views/form/step/locale/zh-CN';
import localeGroupForm from '@/views/form/group/locale/zh-CN';

import localeBasicProfile from '@/views/profile/basic/locale/zh-CN';

import localeDataAnalysis from '@/views/visualization/data-analysis/locale/zh-CN';
import localeMultiDAnalysis from '@/views/visualization/multi-dimension-data-analysis/locale/zh-CN';

import localeSuccess from '@/views/result/success/locale/zh-CN';
import localeError from '@/views/result/error/locale/zh-CN';

import locale403 from '@/views/exception/403/locale/zh-CN';
import locale404 from '@/views/exception/404/locale/zh-CN';
import locale500 from '@/views/exception/500/locale/zh-CN';

import localeUserInfo from '@/views/user/info/locale/zh-CN';
import localeUserSetting from '@/views/user/setting/locale/zh-CN';
import localeOrganization from '@/views/system/organization/locale/zh-CN';
import localeRole from '@/views/system/role/locale/zh-CN';
import localeSystemSettings from '@/views/system/settings/locale/zh-CN';
import localeModelManagement from '@/views/cmdb/model-management/locale/zh-CN';
import localeConfigRepository from '@/views/cmdb/config-repository/locale/zh-CN';
import localeRelationGraph from '@/views/cmdb/relation-graph/locale/zh-CN';
import localeModelDetail from '@/views/cmdb/model-detail/locale/zh-CN';
import localeSettings from './zh-CN/settings';
import localeDictionary from './zh-CN/dictionary';
import localeCmdb from './zh-CN/cmdb';
import localeTrigger from './zh-CN/trigger';
import localeRelationType from './zh-CN/relation-type';

export default {
  'menu.dashboard': '仪表盘',
  'menu.server.dashboard': '仪表盘-服务端',
  'menu.server.workplace': '工作台-服务端',
  'menu.server.monitor': '实时监控-服务端',
  'menu.list': '列表页',
  'menu.result': '结果页',
  'menu.exception': '异常页',
  'menu.form': '表单页',
  'menu.profile': '详情页',
  'menu.visualization': '数据可视化',
  'menu.user': '个人中心',
  'menu.system': '系统管理',
  'menu.system.organization': '组织管理',
  'menu.system.user': '用户管理',
  'menu.system.role': '角色管理',
  'menu.system.settings': '系统设置',
  'menu.cmdb': '配置中心',
  'menu.cmdb.modelManagement': '模型管理',
  'menu.cmdb.configRepository': '配置仓库',
  'menu.cmdb.relationGraph': '关系图谱',
  'menu.cmdb.triggers': '触发器配置',
  'menu.cmdb.expiry_records': '到期数据展示',
  'menu.dictionary': '数据字典',
  'menu.dictionary.management': '字典管理',
  'menu.arcoWebsite': 'Arco Design',
  'menu.faq': '常见问题',
  'navbar.docs': '文档中心',
  'navbar.action.locale': '切换为中文',

  // 通用翻译键值
  'common.keyword': '关键字',
  'common.status': '状态',
  'common.search': '搜索',
  'common.reset': '重置',
  'common.createTime': '创建时间',
  'common.operations': '操作',
  'common.active': '启用',
  'common.inactive': '禁用',
  'common.all': '全部',

  ...localeSystemSettings,
  ...localeSettings,
  ...localeMessageBox,
  ...localeLogin,
  ...localeWorkplace,

  ...localeMonitor,
  ...localeSearchTable,
  ...localeCardList,
  ...localeStepForm,
  ...localeGroupForm,
  ...localeBasicProfile,
  ...localeDataAnalysis,
  ...localeMultiDAnalysis,
  ...localeSuccess,
  ...localeError,
  ...locale403,
  ...locale404,
  ...locale500,
  ...localeUserInfo,
  ...localeUserSetting,
  ...localeOrganization,
  ...localeRole,
  ...localeModelManagement,
  ...localeConfigRepository,
  ...localeRelationGraph,
  ...localeModelDetail,
  ...localeDictionary,
  ...localeCmdb,
  ...localeTrigger,
  ...localeRelationType,
};
