export default {
  'menu.dictionary': 'Dictionary',
  'menu.dictionary.management': 'Dictionary Management',

  // Dictionary Management
  'dictionary.management.title': 'Data Dictionary Management',
  'dictionary.list.title': 'Dictionary List',
  'dictionary.search.placeholder': 'Enter dictionary name or code',

  // Dictionary Category
  'dictionary.category.title': 'Dictionary Categories',
  'dictionary.category.create': 'Create Category',
  'dictionary.category.edit': 'Edit Category',
  'dictionary.category.deleteConfirm':
    'Are you sure to delete category "{name}"?',
  'dictionary.category.createSuccess': 'Category created successfully',
  'dictionary.category.updateSuccess': 'Category updated successfully',
  'dictionary.category.saveError': 'Failed to save category',

  // Dictionary Category Fields
  'dictionary.category.fields.name': 'Category Name',
  'dictionary.category.fields.name.placeholder': 'Enter category name',
  'dictionary.category.fields.name.required': 'Please enter category name',
  'dictionary.category.fields.name.maxLength':
    'Category name cannot exceed 100 characters',
  'dictionary.category.fields.code': 'Category Code',
  'dictionary.category.fields.code.placeholder': 'Enter category code',
  'dictionary.category.fields.code.required': 'Please enter category code',
  'dictionary.category.fields.code.maxLength':
    'Category code cannot exceed 50 characters',
  'dictionary.category.fields.code.pattern':
    'Code must start with a letter and contain only letters, numbers, and underscores',
  'dictionary.category.fields.description': 'Description',
  'dictionary.category.fields.description.placeholder': 'Enter description',
  'dictionary.category.fields.description.maxLength':
    'Description cannot exceed 500 characters',
  'dictionary.category.fields.sort_order': 'Sort Order',
  'dictionary.category.fields.sort_order.placeholder': 'Enter sort order',
  'dictionary.category.fields.sort_order.min':
    'Sort order cannot be less than 0',
  'dictionary.category.fields.is_active': 'Active',

  // Dictionary
  'dictionary.create': 'Create Dictionary',
  'dictionary.edit': 'Edit Dictionary',
  'dictionary.deleteConfirm': 'Are you sure to delete dictionary "{name}"?',
  'dictionary.createSuccess': 'Dictionary created successfully',
  'dictionary.updateSuccess': 'Dictionary updated successfully',
  'dictionary.saveError': 'Failed to save dictionary',
  'dictionary.system': 'System Dictionary',

  // Dictionary Fields
  'dictionary.fields.category': 'Category',
  'dictionary.fields.category.placeholder': 'Select category',
  'dictionary.fields.category.required': 'Please select category',
  'dictionary.fields.name': 'Dictionary Name',
  'dictionary.fields.name.placeholder': 'Enter dictionary name',
  'dictionary.fields.name.required': 'Please enter dictionary name',
  'dictionary.fields.name.maxLength':
    'Dictionary name cannot exceed 100 characters',
  'dictionary.fields.code': 'Dictionary Code',
  'dictionary.fields.code.placeholder': 'Enter dictionary code',
  'dictionary.fields.code.required': 'Please enter dictionary code',
  'dictionary.fields.code.maxLength':
    'Dictionary code cannot exceed 50 characters',
  'dictionary.fields.code.pattern':
    'Code must start with a letter and contain only letters, numbers, and underscores',
  'dictionary.fields.description': 'Description',
  'dictionary.fields.description.placeholder': 'Enter description',
  'dictionary.fields.description.maxLength':
    'Description cannot exceed 500 characters',
  'dictionary.fields.sort_order': 'Sort Order',
  'dictionary.fields.sort_order.placeholder': 'Enter sort order',
  'dictionary.fields.sort_order.min': 'Sort order cannot be less than 0',
  'dictionary.fields.is_active': 'Active',
  'dictionary.fields.is_system': 'System Dictionary',
  'dictionary.fields.is_system.help':
    'This property cannot be modified after creation for system dictionaries',

  // Dictionary Items
  'dictionary.items.manage': 'Manage Items',
  'dictionary.items.create': 'Create Item',
  'dictionary.items.edit': 'Edit Item',
  'dictionary.items.deleteConfirm': 'Are you sure to delete item "{label}"?',
  'dictionary.items.createSuccess': 'Item created successfully',
  'dictionary.items.updateSuccess': 'Item updated successfully',
  'dictionary.items.saveError': 'Failed to save item',
  'dictionary.items.default': 'Default',
  'dictionary.items.batchImport': 'Batch Import',

  // Dictionary Item Fields
  'dictionary.items.fields.label': 'Label',
  'dictionary.items.fields.label.placeholder': 'Enter label',
  'dictionary.items.fields.label.required': 'Please enter label',
  'dictionary.items.fields.label.maxLength':
    'Label cannot exceed 100 characters',
  'dictionary.items.fields.value': 'Value',
  'dictionary.items.fields.value.placeholder': 'Enter value',
  'dictionary.items.fields.value.required': 'Please enter value',
  'dictionary.items.fields.value.maxLength':
    'Value cannot exceed 100 characters',
  'dictionary.items.fields.description': 'Description',
  'dictionary.items.fields.description.placeholder': 'Enter description',
  'dictionary.items.fields.description.maxLength':
    'Description cannot exceed 500 characters',
  'dictionary.items.fields.sort_order': 'Sort Order',
  'dictionary.items.fields.sort_order.placeholder': 'Enter sort order',
  'dictionary.items.fields.sort_order.min': 'Sort order cannot be less than 0',
  'dictionary.items.fields.is_active': 'Active',
  'dictionary.items.fields.is_default': 'Default',
  'dictionary.items.fields.is_default.help':
    'Only one default value per dictionary',
  'dictionary.items.fields.extra_data': 'Extra Data',
  'dictionary.items.fields.extra_data.placeholder':
    'Enter JSON format extra data',
  'dictionary.items.fields.extra_data.help':
    'Optional JSON format extra data for additional information',
  'dictionary.items.fields.extra_data.invalidJson':
    'Extra data must be valid JSON format',

  // Batch Import
  'dictionary.items.import.manual': 'Manual Input',
  'dictionary.items.import.file': 'File Upload',
  'dictionary.items.import.format': 'Data Format',
  'dictionary.items.import.formatTip':
    'Please enter data in the following JSON format:',
  'dictionary.items.import.data': 'Import Data',
  'dictionary.items.import.dataPlaceholder':
    'Enter dictionary item data in JSON format',
  'dictionary.items.import.uploadFile': 'Upload File',
  'dictionary.items.import.selectFile': 'Select File',
  'dictionary.items.import.preview': 'Data Preview',
  'dictionary.items.import.confirm': 'Confirm Import',
  'dictionary.items.import.noData': 'Please enter data to import',
  'dictionary.items.import.noValidData': 'No valid data found',
  'dictionary.items.import.success': 'Successfully imported {count} items',
  'dictionary.items.import.error': 'Import failed, please check data format',
};
