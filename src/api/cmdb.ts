import axios from 'axios';

// 模型相关接口
export interface ModelCategory {
  id: string;
  name: string;
  display_name: string;
  description?: string;
  parent_id?: string;
  children?: ModelCategory[];
}

export interface ValidationRule {
  id: string;
  name: string;
  rule_type: 'regex' | 'length' | 'format' | 'composite';
  rule_expression?: string;
  regex_pattern?: string;
  min_length?: number;
  max_length?: number;
  format_type?: string;
  error_message: string;
  description?: string;
  is_active: boolean;
}

export interface ModelAttribute {
  id: string;
  name: string;
  display_name: string;
  description?: string;
  data_type:
    | 'string'
    | 'integer'
    | 'float'
    | 'boolean'
    | 'date'
    | 'datetime'
    | 'text'
    | 'enum';
  is_required: boolean;
  is_unique: boolean;
  is_indexed: boolean;
  default_value?: string;
  enum_values?: string[];
  validation_rule_id?: string;
  validation_rule?: ValidationRule;
  order: number;
}

export interface Model {
  id: string;
  name: string;
  display_name: string;
  description?: string;
  category_id: string;
  category?: ModelCategory;
  attributes?: ModelAttribute[];
  icon?: string;
  color?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

// 模型分类创建类型
export interface ModelCategoryCreate {
  name: string;
  display_name: string;
  description?: string;
  parent_id?: string;
}

// 配置项模型创建类型
export interface ConfigurationItemModelCreate {
  name: string;
  display_name: string;
  description?: string;
  category_id: string;
  icon?: string;
  color?: string;
  is_active?: boolean;
}

// 配置项模型类型
export type ConfigurationItemModel = Model;

// 查询模型分类
export function queryModelCategories() {
  return axios.get<ModelCategory[]>('/api/cmdb/categories/tree');
}

// 获取分类树
export function getCategoryTree(params?: { name?: string }) {
  return axios.get<ModelCategory[]>('/api/cmdb/categories/tree', { params });
}

// 创建模型分类
export function createCategory(data: ModelCategoryCreate) {
  return axios.post<ModelCategory>('/api/cmdb/categories', data);
}

// 更新模型分类
export function updateCategory(id: string, data: Partial<ModelCategoryCreate>) {
  return axios.put<ModelCategory>(`/api/cmdb/categories/${id}`, data);
}

// 删除模型分类
export function deleteCategory(id: string) {
  return axios.delete(`/api/cmdb/categories/${id}`);
}

export function queryModels(params?: {
  category_id?: string;
  keyword?: string;
  is_active?: boolean;
  page?: number;
  size?: number;
}) {
  return axios.get<{
    items: Model[];
    total: number;
  }>('/api/cmdb/models', { params });
}
// 获取模型列表（别名）
export function getModelList(params?: {
  category_id?: string;
  keyword?: string;
  is_active?: boolean;
  page?: number;
  size?: number;
}) {
  return queryModels(params);
}

// 查询模型列表（分页）
export function getModels(params?: {
  category_id?: string;
  keyword?: string;
  is_active?: boolean;
  page?: number;
  size?: number;
}) {
  return queryModels(params);
}

// 获取模型详情
export function getModel(id: string) {
  return axios.get<Model>(`/api/cmdb/models/${id}`);
}

// 创建模型
export function createModel(
  data: Omit<Model, 'id' | 'created_at' | 'updated_at'>
) {
  return axios.post<Model>('/api/cmdb/models', data);
}

// 更新模型
export function updateModel(id: string, data: Partial<Model>) {
  return axios.put<Model>(`/api/cmdb/models/${id}`, data);
}

// 删除模型
export function deleteModel(id: string) {
  return axios.delete(`/api/cmdb/models/${id}`);
}

// 查询模型属性
export function queryModelAttributes(params: {
  model_id: string;
  include_validation?: boolean;
}) {
  return axios.get<ModelAttribute[]>(
    `/api/cmdb/model-attributes/${params.model_id}`
  );
}

// 获取模型属性详情
export function getModelAttribute(id: string) {
  return axios.get<ModelAttribute>(`/api/cmdb/model-attributes/${id}`);
}

// 创建模型属性
export function createModelAttribute(data: Omit<ModelAttribute, 'id'>) {
  return axios.post<ModelAttribute>('/api/cmdb/model-attributes', data);
}

// 更新模型属性
export function updateModelAttribute(
  id: string,
  data: Partial<ModelAttribute>
) {
  return axios.put<ModelAttribute>(`/api/cmdb/model-attributes/${id}`, data);
}

// 删除模型属性
export function deleteModelAttribute(id: string) {
  return axios.delete(`/api/cmdb/model-attributes/${id}`);
}

// 批量更新属性顺序
export function updateAttributeOrder(
  modelId: number,
  data: Array<{ id: string; order: number }>
) {
  return axios.put('/api/cmdb/model-attributes/batch/orders', {
    model_id: modelId,
    orders: data,
  });
}

// 校验规则相关接口
export function queryValidationRules(params?: {
  rule_type?: string;
  is_active?: boolean;
  keyword?: string;
  page?: number;
  size?: number;
}) {
  return axios.get<{
    items: ValidationRule[];
    total: number;
  }>('/api/cmdb/validation-rules', { params });
}

// 获取校验规则详情
export function getValidationRule(id: string) {
  return axios.get<ValidationRule>(`/api/cmdb/validation-rules/${id}`);
}

// 创建校验规则
export function createValidationRule(data: Omit<ValidationRule, 'id'>) {
  return axios.post<ValidationRule>('/api/cmdb/validation-rules', data);
}

// 更新校验规则
export function updateValidationRule(
  id: string,
  data: Partial<ValidationRule>
) {
  return axios.put<ValidationRule>(`/api/cmdb/validation-rules/${id}`, data);
}

// 删除校验规则
export function deleteValidationRule(id: string) {
  return axios.delete(`/api/cmdb/validation-rules/${id}`);
}

// 校验属性值
export function validateAttributeValue(data: {
  attribute_id: string;
  value: string;
}) {
  return axios.post<{
    valid: boolean;
    message: string;
  }>('/api/cmdb/model-attributes/validate/single', data);
}

// 批量校验属性值
export function batchValidateAttributes(data: {
  validations: Array<{
    attribute_id: string;
    value: string;
  }>;
}) {
  return axios.post<
    Array<{
      attribute_id: string;
      valid: boolean;
      message: string;
    }>
  >('/api/cmdb/model-attributes/validate/batch', data);
}

// 测试校验规则
export function testValidationRule(data: {
  rule_type: string;
  rule_expression?: string;
  regex_pattern?: string;
  min_length?: number;
  max_length?: number;
  format_type?: string;
  test_value: string;
}) {
  return axios.post<{
    valid: boolean;
    message: string;
  }>('/api/cmdb/validation-rules/test', data);
}

// 获取预定义格式模板
export function getPredefinedFormats() {
  return axios.get<{
    [key: string]: {
      name: string;
      pattern: string;
      description: string;
      example: string;
    };
  }>('/api/cmdb/validation-rules/predefined-formats');
}

// 关系类型相关接口
export interface RelationType {
  id: string;
  name: string;
  display_name: string;
  description?: string;
  source_model_id?: string;
  target_model_id?: string;
  is_directed: boolean;
  is_active: boolean;
}

export function queryRelationTypes(params?: {
  source_model_id?: string;
  target_model_id?: string;
  is_active?: boolean;
  page?: number;
  size?: number;
}) {
  return axios.get<{
    items: RelationType[];
    total: number;
  }>('/api/cmdb/relation-types', { params });
}

export function createRelationType(data: Omit<RelationType, 'id'>) {
  return axios.post<RelationType>('/api/cmdb/relation-types', data);
}

export function updateRelationType(id: string, data: Partial<RelationType>) {
  return axios.put<RelationType>(`/api/cmdb/relation-types/${id}`, data);
}

export function deleteRelationType(id: string) {
  return axios.delete(`/api/cmdb/relation-types/${id}`);
}

// 关系生成规则相关接口
export interface RelationGenerationRule {
  id: string;
  name: string;
  description?: string;
  source_model_id: string;
  target_model_id: string;
  relation_type_id: string;
  condition_expression: string;
  is_active: boolean;
  priority: number;
}

export function queryRelationRules(params?: {
  source_model_id?: string;
  target_model_id?: string;
  is_active?: boolean;
  page?: number;
  size?: number;
}) {
  return axios.get<{
    items: RelationGenerationRule[];
    total: number;
  }>('/api/cmdb/relation-rules', { params });
}

export function createRelationRule(data: Omit<RelationGenerationRule, 'id'>) {
  return axios.post<RelationGenerationRule>('/api/cmdb/relation-rules', data);
}

export function updateRelationRule(
  id: string,
  data: Partial<RelationGenerationRule>
) {
  return axios.put<RelationGenerationRule>(
    `/api/cmdb/relation-rules/${id}`,
    data
  );
}

export function deleteRelationRule(id: string) {
  return axios.delete(`/api/cmdb/relation-rules/${id}`);
}

// 执行关系生成规则
export function executeRelationRule(ruleId: string, configItemId: string) {
  return axios.post(`/api/cmdb/relation-rules/${ruleId}/execute`, {
    config_item_id: configItemId,
  });
}

// 获取活跃的关系生成规则
export function getActiveRelationRules() {
  return axios.get<RelationGenerationRule[]>('/api/cmdb/relation-rules/active');
}

// 模型导入导出
export function exportModel(modelId: string) {
  return axios.get(`/api/cmdb/models/${modelId}/export`, {
    responseType: 'blob',
  });
}

export function importModel(file: File) {
  const formData = new FormData();
  formData.append('file', file);

  return axios.post('/api/cmdb/models/import', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
}

// 模型统计信息
export function getModelStats(modelId: string) {
  return axios.get(`/api/cmdb/models/${modelId}/stats`);
}

// 获取模型使用情况
export function getModelUsage(modelId: string) {
  return axios.get(`/api/cmdb/models/${modelId}/usage`);
}
