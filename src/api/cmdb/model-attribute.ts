import axios from 'axios';

export interface ValidationRule {
  id: string;
  name: string;
  rule_type: 'regex' | 'range' | 'length' | 'custom';
  rule_expression: string;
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

// 测试校验规则
export function testValidationRule(data: {
  rule_type: string;
  rule_expression: string;
  test_value: string;
}) {
  return axios.post<{
    valid: boolean;
    message: string;
  }>('/api/cmdb/validation-rules/test', data);
}
