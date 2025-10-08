import axios from 'axios';

// 模型相关接口
export interface Model {
  id: string;
  name: string;
  description?: string;
  icon?: string;
  status: 'active' | 'inactive';
  category_id?: string;
  config_item_count?: number;
  active_item_count?: number;
  created_at: string;
  updated_at: string;
}

// 模型属性接口
export interface ModelAttribute {
  id: string;
  name: string;
  code: string;
  type:
    | 'text'
    | 'textarea'
    | 'number'
    | 'select'
    | 'multiselect'
    | 'date'
    | 'datetime'
    | 'boolean';
  required: boolean;
  default_value?: any;
  placeholder?: string;
  options?: Array<{ label: string; value: any }>;
  validation_rules?: string[];
  dictionary_id?: string;
  group_id?: string;
  sort_order: number;
}

// 配置项接口
export interface ConfigurationItem {
  id: string;
  ci_id: string;
  name: string;
  description?: string;
  model: Model;
  status: 'active' | 'inactive' | 'deprecated';
  attributes: Record<string, any>;
  created_at: string;
  updated_at: string;
}

// 配置项查询参数
export interface ConfigItemQuery {
  keyword?: string;
  model_id?: string;
  status?: string;
  category_id?: string;
  page?: number;
  size?: number;
}

// 配置项关系
export interface ItemRelation {
  id: string;
  source_id: string;
  target_id: string;
  target_name: string;
  relation_type: string;
  direction: 'outgoing' | 'incoming' | 'bidirectional';
  created_at: string;
}

// 变更历史
export interface ChangeHistory {
  id: string;
  action: 'create' | 'update' | 'delete' | 'relation';
  operator: string;
  description?: string;
  changes?: Array<{
    field: string;
    old_value: any;
    new_value: any;
  }>;
  created_at: string;
}

// 拓扑节点
export interface TopologyNode {
  id: string;
  name: string;
  model_name: string;
  status: string;
  description?: string;
  x?: number;
  y?: number;
  fx?: number | null;
  fy?: number | null;
}

// 拓扑边
export interface TopologyEdge {
  id: string;
  source: string | TopologyNode;
  target: string | TopologyNode;
  relation_type: string;
}

const API_BASE_URL =
  import.meta?.env?.VITE_API_BASE_URL || 'http://localhost:8000';
const apiClient = axios.create({
  // 使用绝对路径，确保API请求正确转发到后端服务器
  baseURL: `${API_BASE_URL}/api`,
});

// 可选：统一拦截器（与其他模块风格一致）
apiClient.interceptors.request.use((config) => {
  try {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers = config.headers || {};
      (config.headers as any).Authorization = `Bearer ${token}`;
    }
  } catch (error) {
    // 忽略获取token时的错误，继续执行请求
    console.warn('Failed to get token from localStorage:', error);
  }
  return config;
});

// API 接口

/**
 * 查询模型列表
 */
export function queryModels(params?: {
  query?: string;
  status?: string;
  category_id?: string;
  page?: number;
  size?: number;
}) {
  return apiClient.request({
    url: '/cmdb/models',
    method: 'GET',
    params,
  });
}

/**
 * 获取模型详情
 */
export function getModel(id: string) {
  return apiClient.request({
    url: `/cmdb/models/${id}`,
    method: 'GET',
  });
}

/**
 * 获取模型属性
 */
export function getModelAttributes(modelId: string) {
  return apiClient.request({
    url: `/cmdb/models/${modelId}/attributes`,
    method: 'GET',
  });
}

/**
 * 查询配置项列表
 */
export function queryConfigurationItems(params: ConfigItemQuery) {
  return apiClient.request({
    url: '/cmdb/configuration-items',
    method: 'GET',
    params,
  });
}

/**
 * 获取配置项详情
 */
export function getConfigurationItem(id: string) {
  return apiClient.request({
    url: `/cmdb/configuration-items/${id}`,
    method: 'GET',
  });
}

/**
 * 创建配置项
 */
export function createConfigurationItem(data: {
  name: string;
  description?: string;
  model_id: string;
  attributes: Record<string, any>;
}) {
  return apiClient.request({
    url: '/cmdb/configuration-items',
    method: 'POST',
    data,
  });
}

/**
 * 更新配置项
 */
export function updateConfigurationItem(
  id: string,
  data: {
    name?: string;
    description?: string;
    status?: string;
    attributes?: Record<string, any>;
  }
) {
  return apiClient.request({
    url: `/cmdb/configuration-items/${id}`,
    method: 'PUT',
    data,
  });
}

/**
 * 删除配置项
 */
export function deleteConfigurationItem(id: string) {
  return apiClient.request({
    url: `/cmdb/configuration-items/${id}`,
    method: 'DELETE',
  });
}

/**
 * 批量删除配置项
 */
export function batchDeleteConfigurationItems(ids: string[]) {
  return apiClient.request({
    url: '/cmdb/configuration-items/batch-delete',
    method: 'POST',
    data: { ids },
  });
}

/**
 * 导出配置项
 */
export function exportConfigurationItem(id: string) {
  return apiClient.request({
    url: `/cmdb/configuration-items/${id}/export`,
    method: 'GET',
    responseType: 'blob',
  });
}

/**
 * 批量导出配置项
 */
export function batchExportConfigurationItems(ids: string[]) {
  return apiClient.request({
    url: '/cmdb/configuration-items/batch-export',
    method: 'POST',
    data: { ids },
    responseType: 'blob',
  });
}

/**
 * 获取配置项关系
 */
export function getItemRelations(itemId: string) {
  return apiClient.request({
    url: `/cmdb/configuration-items/${itemId}/relations`,
    method: 'GET',
  });
}

/**
 * 创建配置项关系
 */
export function createItemRelation(data: {
  source_id: string;
  target_id: string;
  relation_type: string;
}) {
  return apiClient.request({
    url: '/cmdb/configuration-items/relations',
    method: 'POST',
    data,
  });
}

/**
 * 删除配置项关系
 */
export function deleteItemRelation(id: string) {
  return apiClient.request({
    url: `/cmdb/configuration-items/relations/${id}`,
    method: 'DELETE',
  });
}

/**
 * 获取配置项变更历史
 */
export function getItemChangeHistory(itemId: string) {
  return apiClient.request({
    url: `/cmdb/configuration-items/${itemId}/history`,
    method: 'GET',
  });
}

/**
 * 获取配置项拓扑图
 */
export function getItemTopology(itemId: string, depth = 2) {
  return apiClient.request({
    url: `/cmdb/configuration-items/${itemId}/topology`,
    method: 'GET',
    params: { depth },
  });
}

/**
 * 搜索配置项
 */
export function searchConfigurationItems(params: {
  keyword: string;
  model_ids?: string[];
  status?: string;
  limit?: number;
}) {
  return apiClient.request({
    url: '/cmdb/configuration-items/search',
    method: 'GET',
    params,
  });
}

/**
 * 获取配置项统计信息
 */
export function getConfigItemStats(params?: {
  model_id?: string;
  category_id?: string;
  time_range?: string;
}) {
  return apiClient.request({
    url: '/cmdb/configuration-items/stats',
    method: 'GET',
    params,
  });
}

// 模型设计器相关接口

/**
 * 获取模型详情（设计器专用）
 */
export function getModelDetail(id: string) {
  return apiClient.request({
    url: `/cmdb/models/${id}/detail`,
    method: 'GET',
  });
}

/**
 * 保存模型架构
 */
export function saveModelSchema(id: string, schema: any) {
  return apiClient.request({
    url: `/cmdb/models/${id}/schema`,
    method: 'PUT',
    data: schema,
  });
}

/**
 * 获取约束列表
 */
export function getConstraints(modelId: string) {
  return apiClient.request({
    url: `/cmdb/models/${modelId}/constraints`,
    method: 'GET',
  });
}

/**
 * 创建约束
 */
export function createConstraint(modelId: string, constraint: any) {
  return apiClient.request({
    url: `/cmdb/models/${modelId}/constraints`,
    method: 'POST',
    data: constraint,
  });
}

/**
 * 更新约束
 */
export function updateConstraint(
  modelId: string,
  constraintId: string,
  constraint: any
) {
  return apiClient.request({
    url: `/cmdb/models/${modelId}/constraints/${constraintId}`,
    method: 'PUT',
    data: constraint,
  });
}

/**
 * 删除约束
 */
export function deleteConstraint(modelId: string, constraintId: string) {
  return apiClient.request({
    url: `/cmdb/models/${modelId}/constraints/${constraintId}`,
    method: 'DELETE',
  });
}

/**
 * 复制模型
 */
export function copyModel(modelId: string) {
  return apiClient.request({
    url: `/cmdb/models/${modelId}/copy`,
    method: 'POST',
  });
}

/**
 * 更新模型基本信息
 */
export function updateModelBasicInfo(modelId: string, data: any) {
  return apiClient.request({
    url: `/cmdb/models/${modelId}/basic-info`,
    method: 'PUT',
    data,
  });
}

/**
 * 导出模型架构
 */
export function exportModelSchema(modelId: string) {
  return apiClient.request({
    url: `/cmdb/models/${modelId}/schema/export`,
    method: 'GET',
    responseType: 'blob',
  });
}
