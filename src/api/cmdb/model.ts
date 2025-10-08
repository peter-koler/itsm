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
  model_id: string;
  data_type:
    | 'string'
    | 'text'
    | 'integer'
    | 'float'
    | 'boolean'
    | 'date'
    | 'datetime'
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

// 查询模型分类
export function queryModelCategories() {
  return axios.get<ModelCategory[]>('/api/cmdb/categories');
}

// 获取分类树
export function getCategoryTree() {
  return axios.get<ModelCategory[]>('/api/cmdb/categories/tree');
}

// 查询模型列表
export function queryModels(params?: {
  category_id?: string;
  query?: string;
  is_active?: boolean;
  page?: number;
  size?: number;
}) {
  return axios.get<{
    items: Model[];
    total: number;
  }>('/api/cmdb/models', { params });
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
