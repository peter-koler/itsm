import axios from 'axios';
import type { 
  ConfigurationItemModel, 
  ModelAttribute, 
  UniqueConstraint, 
  AttributeTemplate, 
  TemplateCategory 
} from './index';

// ==================== 增强的模型管理 API ====================

// 获取配置项模型详情
export function getConfigurationItemModel(id: number) {
  return axios.get<ConfigurationItemModel>(`/api/v1/cmdb/models/${id}`);
}

// 更新配置项模型
export function updateConfigurationItemModel(id: number, data: Partial<ConfigurationItemModel>) {
  return axios.put<ConfigurationItemModel>(`/api/v1/cmdb/models/${id}`, data);
}

// 获取模型分类
export function getCategories() {
  return axios.get<any[]>('/api/v1/cmdb/categories');
}

// 导出模型
export function exportModel(modelId: number, format: string) {
  return axios.get(`/api/v1/cmdb/models/${modelId}/export`, {
    params: { format },
    responseType: 'blob',
  });
}

// ==================== 模型属性管理 API ====================

// 获取模型属性列表
export function getModelAttributes(modelId: number) {
  return axios.get<ModelAttribute[]>(`/api/v1/cmdb/models/${modelId}/attributes`);
}

// 创建属性
export function createAttribute(data: Omit<ModelAttribute, 'id'>) {
  return axios.post<ModelAttribute>('/api/v1/cmdb/attributes', data);
}

// 更新属性
export function updateAttribute(id: number, data: Partial<ModelAttribute>) {
  return axios.put<ModelAttribute>(`/api/v1/cmdb/attributes/${id}`, data);
}

// 删除属性
export function deleteAttribute(id: number) {
  return axios.delete(`/api/v1/cmdb/attributes/${id}`);
}

// 更新属性排序
export function updateAttributeOrders(modelId: number, orderData: Array<{ id: number; order: number }>) {
  return axios.put(`/api/v1/cmdb/models/${modelId}/attributes/order`, { orders: orderData });
}

// ==================== 唯一性约束管理 API ====================

// 获取唯一性约束列表
export function getUniqueConstraints(modelId: number) {
  return axios.get<UniqueConstraint[]>(`/api/v1/cmdb/models/${modelId}/constraints`);
}

// 创建唯一性约束
export function createUniqueConstraint(data: Omit<UniqueConstraint, 'id'>) {
  return axios.post<UniqueConstraint>('/api/v1/cmdb/constraints', data);
}

// 更新唯一性约束
export function updateUniqueConstraint(id: number, data: Partial<UniqueConstraint>) {
  return axios.put<UniqueConstraint>(`/api/v1/cmdb/constraints/${id}`, data);
}

// 删除唯一性约束
export function deleteUniqueConstraint(id: number) {
  return axios.delete(`/api/v1/cmdb/constraints/${id}`);
}

// ==================== 属性模板管理 API ====================

// 获取模板分类
export function getTemplateCategories() {
  return axios.get<TemplateCategory[]>('/api/v1/cmdb/template-categories');
}

// 获取属性模板列表
export function getAttributeTemplates(params?: {
  category_id?: number;
  keyword?: string;
  page?: number;
  size?: number;
}) {
  return axios.get<AttributeTemplate[]>('/api/v1/cmdb/attribute-templates', { params });
}

// 获取模板详情
export function getAttributeTemplate(id: number) {
  return axios.get<AttributeTemplate>(`/api/v1/cmdb/attribute-templates/${id}`);
}

// 创建属性模板
export function createAttributeTemplate(data: Omit<AttributeTemplate, 'id'>) {
  return axios.post<AttributeTemplate>('/api/v1/cmdb/attribute-templates', data);
}

// 更新属性模板
export function updateAttributeTemplate(id: number, data: Partial<AttributeTemplate>) {
  return axios.put<AttributeTemplate>(`/api/v1/cmdb/attribute-templates/${id}`, data);
}

// 删除属性模板
export function deleteAttributeTemplate(id: number) {
  return axios.delete(`/api/v1/cmdb/attribute-templates/${id}`);
}

// 应用模板到模型
export function applyTemplateToModel(modelId: number, templateId: number) {
  return axios.post(`/api/v1/cmdb/models/${modelId}/apply-template`, { template_id: templateId });
}

// ==================== 验证规则管理 API ====================

// 获取验证规则列表
export function getValidationRules(params?: {
  type?: string;
  is_active?: boolean;
  keyword?: string;
  page?: number;
  size?: number;
}) {
  return axios.get<any[]>('/api/v1/cmdb/validation-rules', { params });
}

// 创建验证规则
export function createValidationRule(data: any) {
  return axios.post('/api/v1/cmdb/validation-rules', data);
}

// 更新验证规则
export function updateValidationRule(id: number, data: any) {
  return axios.put(`/api/v1/cmdb/validation-rules/${id}`, data);
}

// 删除验证规则
export function deleteValidationRule(id: number) {
  return axios.delete(`/api/v1/cmdb/validation-rules/${id}`);
}

// 测试验证规则
export function testValidationRule(data: {
  type: string;
  config: Record<string, any>;
  test_value: any;
}) {
  return axios.post<{ valid: boolean; message: string }>('/api/v1/cmdb/validation-rules/test', data);
}

// ==================== 关系管理 API ====================

// 获取模型关系
export function getModelRelations(modelId: number) {
  return axios.get(`/api/v1/cmdb/models/${modelId}/relations`);
}

// 创建模型关系
export function createModelRelation(data: {
  source_model_id: number;
  target_model_id: number;
  relation_type: string;
  name: string;
  description?: string;
}) {
  return axios.post('/api/v1/cmdb/model-relations', data);
}

// 更新模型关系
export function updateModelRelation(id: number, data: any) {
  return axios.put(`/api/v1/cmdb/model-relations/${id}`, data);
}

// 删除模型关系
export function deleteModelRelation(id: number) {
  return axios.delete(`/api/v1/cmdb/model-relations/${id}`);
}

// ==================== 配置项实例管理 API ====================

// 获取配置项实例列表
export function getConfigurationItems(modelId: number, params?: {
  page?: number;
  size?: number;
  keyword?: string;
  filters?: Record<string, any>;
}) {
  return axios.get(`/api/v1/cmdb/models/${modelId}/instances`, { params });
}

// 创建配置项实例
export function createConfigurationItem(modelId: number, data: Record<string, any>) {
  return axios.post(`/api/v1/cmdb/models/${modelId}/instances`, data);
}

// 更新配置项实例
export function updateConfigurationItem(modelId: number, instanceId: number, data: Record<string, any>) {
  return axios.put(`/api/v1/cmdb/models/${modelId}/instances/${instanceId}`, data);
}

// 删除配置项实例
export function deleteConfigurationItem(modelId: number, instanceId: number) {
  return axios.delete(`/api/v1/cmdb/models/${modelId}/instances/${instanceId}`);
}

// 批量导入配置项实例
export function importConfigurationItems(modelId: number, file: File) {
  const formData = new FormData();
  formData.append('file', file);
  
  return axios.post(`/api/v1/cmdb/models/${modelId}/instances/import`, formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
}

// 导出配置项实例
export function exportConfigurationItems(modelId: number, format: string = 'excel') {
  return axios.get(`/api/v1/cmdb/models/${modelId}/instances/export`, {
    params: { format },
    responseType: 'blob',
  });
}

// ==================== 统计和分析 API ====================

// 获取模型统计信息
export function getModelStatistics(modelId: number) {
  return axios.get(`/api/v1/cmdb/models/${modelId}/statistics`);
}

// 获取属性使用统计
export function getAttributeStatistics(modelId: number) {
  return axios.get(`/api/v1/cmdb/models/${modelId}/attribute-statistics`);
}

// 获取模型使用趋势
export function getModelUsageTrend(modelId: number, period: string = '30d') {
  return axios.get(`/api/v1/cmdb/models/${modelId}/usage-trend`, {
    params: { period }
  });
}

// ==================== 审计日志 API ====================

// 获取模型变更日志
export function getModelAuditLogs(modelId: number, params?: {
  page?: number;
  size?: number;
  start_date?: string;
  end_date?: string;
  action_type?: string;
}) {
  return axios.get(`/api/v1/cmdb/models/${modelId}/audit-logs`, { params });
}

// 获取配置项变更日志
export function getInstanceAuditLogs(modelId: number, instanceId: number, params?: {
  page?: number;
  size?: number;
  start_date?: string;
  end_date?: string;
}) {
  return axios.get(`/api/v1/cmdb/models/${modelId}/instances/${instanceId}/audit-logs`, { params });
}