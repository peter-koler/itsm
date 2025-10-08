export default {
  // 关系类型管理
  'cmdb.relation_types.title': '关系类型管理',
  'cmdb.relation_types.subtitle': '管理配置项之间的关系类型定义',
  'cmdb.relation_types.list': '关系类型列表',
  'cmdb.relation_types.create': '新增关系类型',
  'cmdb.relation_types.edit': '编辑关系类型',
  'cmdb.relation_types.detail': '关系类型详情',
  'cmdb.relation_types.delete': '删除关系类型',
  'cmdb.relation_types.batch_delete': '批量删除',
  'cmdb.relation_types.batch_enable': '批量启用',
  'cmdb.relation_types.batch_disable': '批量禁用',
  'cmdb.relation_types.create_builtin': '创建内置类型',
  'cmdb.relation_types.import': '导入关系类型',
  'cmdb.relation_types.export': '导出关系类型',

  // 字段
  'cmdb.relation_types.name': '关系名称',
  'cmdb.relation_types.code': '关系代码',
  'cmdb.relation_types.description': '描述',
  'cmdb.relation_types.status': '状态',
  'cmdb.relation_types.is_bidirectional': '双向关系',
  'cmdb.relation_types.created_at': '创建时间',
  'cmdb.relation_types.updated_at': '更新时间',
  'cmdb.relation_types.usage_count': '使用次数',
  'cmdb.relation_types.basic_info': '基本信息',
  'cmdb.relation_types.usage_stats': '使用统计',
  'cmdb.relation_types.relationship_explanation': '关系说明',

  // 状态
  'cmdb.relation_types.status.active': '启用',
  'cmdb.relation_types.status.inactive': '禁用',
  'cmdb.relation_types.status.all': '全部状态',

  // 方向性
  'cmdb.relation_types.direction': '关系方向',
  'cmdb.relation_types.bidirectional': '双向关系',
  'cmdb.relation_types.unidirectional': '单向关系',
  'cmdb.relation_types.bidirectional.explanation':
    '关系双方可以互相引用，如"连接"关系',
  'cmdb.relation_types.unidirectional.explanation':
    '关系有明确的方向性，如"调用"关系',

  // 表单验证
  'cmdb.relation_types.name.required': '请输入关系名称',
  'cmdb.relation_types.name.length': '关系名称长度应在2-50个字符之间',
  'cmdb.relation_types.code.required': '请输入关系代码',
  'cmdb.relation_types.code.pattern': '关系代码只能包含字母、数字和下划线',
  'cmdb.relation_types.code.length': '关系代码长度应在2-30个字符之间',
  'cmdb.relation_types.code.exists': '关系代码已存在',
  'cmdb.relation_types.description.length': '描述长度不能超过500个字符',

  // 操作提示
  'cmdb.relation_types.create.success': '关系类型创建成功',
  'cmdb.relation_types.create.failed': '关系类型创建失败',
  'cmdb.relation_types.update.success': '关系类型更新成功',
  'cmdb.relation_types.update.failed': '关系类型更新失败',
  'cmdb.relation_types.update.error': '关系类型更新出错，缺少必要参数',
  'cmdb.relation_types.delete.success': '关系类型删除成功',
  'cmdb.relation_types.delete.failed': '关系类型删除失败',
  'cmdb.relation_types.delete.confirm': '确定要删除这个关系类型吗？',
  'cmdb.relation_types.delete.batch_confirm': '确定要删除选中的关系类型吗？',
  'cmdb.relation_types.enable.success': '关系类型启用成功',
  'cmdb.relation_types.disable.success': '关系类型禁用成功',
  'cmdb.relation_types.batch_delete.success': '批量删除成功',
  'cmdb.relation_types.batch_enable.success': '批量启用成功',
  'cmdb.relation_types.batch_disable.success': '批量禁用成功',
  'cmdb.relation_types.fetch_failed': '获取关系类型列表失败',
  'cmdb.relation_types.fetch_detail_failed': '获取关系类型详情失败',

  // 内置类型
  'cmdb.relation_types.builtin.title': '创建内置关系类型',
  'cmdb.relation_types.builtin.description': '系统将创建以下内置关系类型：',
  'cmdb.relation_types.builtin.types': [
    '调用-被调用：表示服务或组件之间的调用关系',
    '包含-属于：表示容器与内容的包含关系',
    '运行-运行于：表示软件在硬件或平台上的运行关系',
    '部署-部署于：表示应用在环境中的部署关系',
    '连接-连接：表示网络或物理连接关系',
    '依赖：表示组件之间的依赖关系',
    '管理：表示管理与被管理的关系',
    '监控：表示监控与被监控的关系',
  ],
  'cmdb.relation_types.builtin.confirm': '确定要创建这些内置关系类型吗？',
  'cmdb.relation_types.builtin.success': '内置关系类型创建成功',
  'cmdb.relation_types.builtin.failed': '内置关系类型创建失败',
  'cmdb.relation_types.builtin.partial_success': '部分内置关系类型创建成功',

  // 使用统计
  'cmdb.relation_types.relations': '个关系',
  'cmdb.relation_types.view_relations': '查看关系',
  'cmdb.relation_types.no_relations': '暂无关系',
  'cmdb.relation_types.view_relations.todo': '功能开发中，敬请期待',
  'cmdb.relation_types.usage_example': '使用示例',
  'cmdb.relation_types.related_types': '相关类型',

  // 导入导出
  'cmdb.relation_types.import.title': '导入关系类型',
  'cmdb.relation_types.import.description': '支持Excel文件导入，请下载模板文件',
  'cmdb.relation_types.import.download_template': '下载模板',
  'cmdb.relation_types.import.select_file': '选择文件',
  'cmdb.relation_types.import.success': '导入成功',
  'cmdb.relation_types.import.failed': '导入失败',
  'cmdb.relation_types.import.partial_success': '部分导入成功',
  'cmdb.relation_types.export.success': '导出成功',
  'cmdb.relation_types.export.failed': '导出失败',

  // 搜索和筛选
  'cmdb.relation_types.search.placeholder': '搜索关系名称或代码',
  'cmdb.relation_types.filter.status': '状态筛选',
  'cmdb.relation_types.filter.direction': '方向筛选',
  'cmdb.relation_types.filter.all_directions': '全部方向',
  'cmdb.relation_types.filter.reset': '重置筛选',

  // 批量操作
  'cmdb.relation_types.batch.select_all': '全选',
  'cmdb.relation_types.batch.select_none': '取消全选',
  'cmdb.relation_types.batch.selected': '已选择 {count} 项',
  'cmdb.relation_types.batch.no_selection': '请先选择要操作的关系类型',

  // 表格列
  'cmdb.relation_types.table.name': '关系名称',
  'cmdb.relation_types.table.code': '关系代码',
  'cmdb.relation_types.table.direction': '方向性',
  'cmdb.relation_types.table.status': '状态',
  'cmdb.relation_types.table.usage': '使用次数',
  'cmdb.relation_types.table.created_at': '创建时间',
  'cmdb.relation_types.table.actions': '操作',

  // 空状态
  'cmdb.relation_types.empty.title': '暂无关系类型',
  'cmdb.relation_types.empty.description':
    '还没有创建任何关系类型，点击按钮开始创建',
  'cmdb.relation_types.empty.create': '创建第一个关系类型',
  'cmdb.relation_types.empty.or': '或者',
  'cmdb.relation_types.empty.create_builtin': '创建内置类型',

  // 帮助信息
  'cmdb.relation_types.help.title': '关系类型说明',
  'cmdb.relation_types.help.content': [
    '关系类型定义了配置项之间的业务关系',
    '每个关系类型都有唯一的代码标识',
    '关系可以是单向的（如调用）或双向的（如连接）',
    '系统提供了常用的内置关系类型',
    '可以根据业务需要自定义新的关系类型',
  ],
};
