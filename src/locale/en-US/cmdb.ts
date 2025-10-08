export default {
  'menu.cmdb': 'Configuration Center',
  'menu.cmdb.modelManagement': 'Model Management',
  'menu.cmdb.configRepository': 'Configuration Repository',
  'menu.cmdb.relationGraph': 'Relation Generation Rules',
  'menu.cmdb.relation-types': 'Relation Types',
  'menu.cmdb.triggers': 'Trigger Configuration',
  'menu.cmdb.validationRules': 'Validation Rules',
  'menu.cmdb.expiry_records': 'Data Dictionary',

  'cmdb': {
    modelManagement: {
      // Page title and navigation
      title: 'Model Management',

      // Search and filter
      searchCategory: 'Search Category',
      searchModel: 'Search Model Name or ID',

      // Category related
      addCategory: 'Add Category',
      addSubCategory: 'Add Sub Category',
      editCategory: 'Edit Category',
      deleteCategory: 'Delete Category',
      categoryName: 'Category Name',
      categoryId: 'Category ID',
      parentCategory: 'Parent Category',
      selectParentCategory: 'Select Parent Category',
      noCategoryData: 'No category data',

      // Model related
      addModel: 'Add Configuration Item Type',
      editModel: 'Edit Model',
      deleteModel: 'Delete Model',
      modelName: 'Model Name',
      modelId: 'Model ID',
      modelIcon: 'Model Icon',
      selectIcon: 'Select Icon',
      belongCategory: 'Belong Category',
      selectCategory: 'Select Category',

      // Operation confirmation
      confirmDeleteCategory: 'Confirm Delete Category',
      confirmDeleteModel: 'Confirm Delete Model',
      deleteConfirmMessage:
        'This action cannot be undone. Are you sure to delete?',
      deleteModelConfirmMessage: 'Are you sure to delete model "{name}"?',

      // Form validation
      categoryNameRequired: 'Please enter category name',
      categoryIdRequired: 'Please enter category ID',
      categoryRequired: 'Please select category',
      modelNameRequired: 'Please enter model name',
      modelIdRequired: 'Please enter model ID',

      // Operation results
      createSuccess: 'Created successfully',
      updateSuccess: 'Updated successfully',
      deleteSuccess: 'Deleted successfully',
      saveFailed: 'Save failed',
      deleteFailed: 'Delete failed',
      fetchCategoryTreeFailed: 'Failed to fetch category tree',
      fetchModelListFailed: 'Failed to fetch model list',

      // Pagination
      totalItems: 'Total {total} items',
    },

    validationRules: {
      // Page title and navigation
      title: 'Validation Rules Management',

      // Search and operations
      searchPlaceholder: 'Search rule name, ID or description',
      create: 'Create Validation Rule',
      edit: 'Edit Validation Rule',
      batchDelete: 'Batch Delete',

      // Table columns
      name: 'Rule Name',
      ruleId: 'Rule ID',
      regex: 'Regular Expression',
      description: 'Description',

      // Form fields
      namePlaceholder: 'Please enter rule name',
      ruleIdPlaceholder: 'Please enter rule ID',
      regexPlaceholder: 'Please enter regular expression',
      descriptionPlaceholder: 'Please enter description',

      // Regex testing
      testStringPlaceholder: 'Enter test string',
      testRegex: 'Test Regex',
      testPass: 'Match Success',
      testFail: 'Match Failed',
      testInputRequired: 'Please enter regex and test string',

      // Form validation
      nameRequired: 'Please enter rule name',
      ruleIdRequired: 'Please enter rule ID',
      regexRequired: 'Please enter regular expression',
      regexInvalid: 'Invalid regular expression format',

      // Delete confirmation
      deleteConfirm: 'Confirm Delete',
      deleteContent: 'Are you sure to delete validation rule "{name}"?',
      batchDeleteConfirm: 'Batch Delete Confirmation',
      batchDeleteContent:
        'Are you sure to delete {count} selected validation rules?',

      // Operation results
      createSuccess: 'Validation rule created successfully',
      updateSuccess: 'Validation rule updated successfully',
      deleteSuccess: 'Validation rule deleted successfully',
      batchDeleteSuccess: 'Validation rules deleted successfully',
      saveError: 'Failed to save validation rule',
      deleteError: 'Failed to delete validation rule',
      batchDeleteError: 'Failed to batch delete validation rules',
      fetchError: 'Failed to fetch validation rules list',
    },

    configRepository: {
      // Page titles
      'models': 'Models',
      'allModels': 'All Models',
      'configItems': 'Configuration Items',
      'itemDetail': 'Item Detail',

      // Search and filter
      'modelPlaceholder': 'Search model name or ID',
      'selectStatus': 'Select status',
      'button': 'Search',
      'reset': 'Reset',

      // Status
      'active': 'Active',
      'inactive': 'Inactive',
      'deprecated': 'Deprecated',

      // Model list
      'noDescription': 'No description',
      'totalItems': 'Total Items',
      'activeItems': 'Active Items',

      // Item list
      'itemList.searchPlaceholder': 'Search configuration item name or ID',
      'itemList.selectStatus': 'Select status',
      'itemList.name': 'Name',
      'itemList.ciId': 'CI ID',
      'itemList.description': 'Description',
      'itemList.status': 'Status',
      'itemList.createdAt': 'Created At',
      'itemList.actions': 'Actions',
      'itemList.view': 'View',
      'itemList.edit': 'Edit',

      // Navigation
      'backToModels': 'Back to Models',
      'backToItems': 'Back to Items',

      // Error messages
      'fetchModelsFailed': 'Failed to fetch models',
      'fetchItemsFailed': 'Failed to fetch configuration items',
      'fetchCategoryTreeFailed': 'Failed to fetch category tree',
    },
  },
};
