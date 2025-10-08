export default {
  'menu.cmdb': '配置中心',
  'menu.cmdb.modelManagement': '模型管理',
  'menu.cmdb.configRepository': '配置仓库',
  'menu.cmdb.relationGraph': '关系生成规则',
  'menu.cmdb.relation-types': '关系类型',
  'menu.cmdb.triggers': '触发器配置',
  'menu.cmdb.validationRules': '校验规则管理',
  'menu.cmdb.expiry_records': '数据字典',

  'cmdb': {
    modelManagement: {
      // 页面标题和导航
      title: '模型管理',

      // 搜索和筛选
      searchCategory: '搜索分类',
      searchModel: '搜索模型名称或ID',

      // 分类相关
      addCategory: '新建分类',
      addSubCategory: '新增子分类',
      editCategory: '编辑分类',
      deleteCategory: '删除分类',
      categoryName: '分类名称',
      categoryId: '分类ID',
      parentCategory: '父级分类',
      selectParentCategory: '选择父级分类',
      noCategoryData: '暂无分类数据',

      // 模型相关
      addModel: '新增配置项类型',
      editModel: '编辑模型',
      deleteModel: '删除模型',
      modelName: '模型名称',
      modelId: '模型ID',
      modelIcon: '模型图标',
      selectIcon: '选择图标',
      belongCategory: '所属分类',
      selectCategory: '选择分类',

      // 操作确认
      confirmDeleteCategory: '确认删除分类',
      confirmDeleteModel: '确认删除模型',
      deleteConfirmMessage: '删除后不可恢复，确定要删除吗？',
      deleteModelConfirmMessage: '确定要删除模型 "{name}" 吗？',

      // 表单验证
      categoryNameRequired: '请输入分类名称',
      categoryIdRequired: '请输入分类ID',
      categoryRequired: '请选择所属分类',
      modelNameRequired: '请输入模型名称',
      modelIdRequired: '请输入模型ID',

      // 操作结果
      createSuccess: '创建成功',
      updateSuccess: '更新成功',
      deleteSuccess: '删除成功',
      saveFailed: '保存失败',
      deleteFailed: '删除失败',
      fetchCategoryTreeFailed: '获取分类树失败',
      fetchModelListFailed: '获取模型列表失败',

      // 分页
      totalItems: '共 {total} 条',
    },

    validationRules: {
      // 页面标题和导航
      title: '校验规则管理',

      // 搜索和操作
      searchPlaceholder: '搜索校验规则名称、ID或描述',
      create: '新增校验规则',
      edit: '编辑校验规则',
      batchDelete: '批量删除',

      // 表格列
      name: '规则名称',
      ruleId: '规则ID',
      regex: '正则表达式',
      description: '说明信息',

      // 表单字段
      namePlaceholder: '请输入校验规则名称',
      ruleIdPlaceholder: '请输入校验规则ID',
      regexPlaceholder: '请输入正则表达式',
      descriptionPlaceholder: '请输入说明信息',

      // 正则测试
      testStringPlaceholder: '输入测试字符串',
      testRegex: '测试正则',
      testPass: '匹配成功',
      testFail: '匹配失败',
      testInputRequired: '请输入正则表达式和测试字符串',

      // 表单验证
      nameRequired: '请输入校验规则名称',
      ruleIdRequired: '请输入校验规则ID',
      regexRequired: '请输入正则表达式',
      regexInvalid: '正则表达式格式无效',

      // 删除确认
      deleteConfirm: '确认删除',
      deleteContent: '确定要删除校验规则 "{name}" 吗？',
      batchDeleteConfirm: '批量删除确认',
      batchDeleteContent: '确定要删除选中的 {count} 条校验规则吗？',

      // 操作结果
      createSuccess: '创建校验规则成功',
      updateSuccess: '更新校验规则成功',
      deleteSuccess: '删除校验规则成功',
      batchDeleteSuccess: '批量删除校验规则成功',
      saveError: '保存校验规则失败',
      deleteError: '删除校验规则失败',
      batchDeleteError: '批量删除校验规则失败',
      fetchError: '获取校验规则列表失败',
    },

    configRepository: {
      // 页面标题
      'models': '模型',
      'allModels': '全部模型',
      'configItems': '配置项',
      'itemDetail': '配置项详情',

      // 搜索和筛选
      'modelPlaceholder': '搜索模型名称或ID',
      'selectStatus': '选择状态',
      'button': '搜索',
      'reset': '重置',

      // 状态
      'active': '激活',
      'inactive': '未激活',
      'deprecated': '已废弃',

      // 模型列表
      'noDescription': '暂无描述',
      'totalItems': '总配置项',
      'activeItems': '激活配置项',

      // 配置项列表
      'itemList.searchPlaceholder': '搜索配置项名称或ID',
      'itemList.selectStatus': '选择状态',
      'itemList.name': '名称',
      'itemList.ciId': '配置项ID',
      'itemList.description': '描述',
      'itemList.status': '状态',
      'itemList.createdAt': '创建时间',
      'itemList.actions': '操作',
      'itemList.view': '查看',
      'itemList.edit': '编辑',

      // 导航
      'backToModels': '返回模型列表',
      'backToItems': '返回配置项列表',

      // 错误信息
      'fetchModelsFailed': '获取模型列表失败',
      'fetchItemsFailed': '获取配置项列表失败',
      'fetchCategoryTreeFailed': '获取分类树失败',
    },
  },
};
