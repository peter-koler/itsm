import axios from 'axios';

const API_BASE_URL = import.meta?.env?.VITE_API_BASE_URL || 'http://localhost:8000';
const apiClient = axios.create({
  // 使用绝对路径，确保API请求正确转发到后端服务器
  baseURL: `${API_BASE_URL}/api/v1`,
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

export interface Model {
  id: string;
  name: string;
  display_name: string;
  description?: string;
  category_id: string;
  category?: {
    id: string;
    name: string;
  };
}

export interface ConfigItemAttribute {
  id: string;
  config_item_id: string;
  attribute_id: string;
  attribute_name: string;
  value: string;
  attribute?: {
    id: string;
    name: string;
    display_name: string;
    data_type: string;
  };
}

export interface ConfigItem {
  id: string;
  ci_id: string;
  name: string;
  description?: string;
  model_id: string;
  model?: Model;
  status: 'active' | 'inactive' | 'deprecated';
  attributes?: ConfigItemAttribute[];
  created_at: string;
  updated_at: string;
  created_by?: string;
  updated_by?: string;
}

export interface ConfigItemRelation {
  id: string;
  source_ci_id: string;
  target_ci_id: string;
  relation_type_id: string;
  source_ci?: ConfigItem;
  target_ci?: ConfigItem;
  relation_type?: {
    id: string;
    name: string;
    display_name: string;
  };
}

export interface ConfigItemQuery {
  keyword?: string;
  modelId?: string;
  status?: string;
  page?: number;
  size?: number;
}

export interface ConfigItemCreate {
  name: string;
  description?: string;
  model_id: string;
  status?: string;
  attributes?: Array<{
    attribute_id: string;
    value: string;
  }>;
}

export interface ConfigItemUpdate extends Partial<ConfigItemCreate> {
  id: string;
}

export interface ConfigItemListResponse {
  items: ConfigItem[];
  total: number;
  page: number;
  size: number;
}

export interface RelationType {
  id: string;
  name: string;
  display_name: string;
  description?: string;
}

// 查询配置项列表
export function queryConfigItems(params: ConfigItemQuery) {
  return apiClient.get<ConfigItemListResponse>('/config-repository/items', {
    params,
  });
}

// 获取配置项详情
export function getConfigItem(id: string) {
  return apiClient.get<ConfigItem>(`/config-repository/items/${id}`);
}

// 创建配置项
export function createConfigItem(data: ConfigItemCreate) {
  return apiClient.post<ConfigItem>('/config-repository/items', data);
}

// 更新配置项
export function updateConfigItem(data: ConfigItemUpdate) {
  return apiClient.put<ConfigItem>(`/config-repository/items/${data.id}`, data);
}

// 删除配置项
export function deleteConfigItem(id: string) {
  return apiClient.delete(`/config-repository/items/${id}`);
}

// 批量删除配置项
export function batchDeleteConfigItems(ids: string[]) {
  return apiClient.delete('/config-repository/items/batch', {
    data: { ids },
  });
}

// 获取配置项属性
export function getConfigItemAttributes(configItemId: string) {
  return apiClient.get<ConfigItemAttribute[]>(
    `/config-repository/items/${configItemId}/attributes`
  );
}

// 更新配置项属性
export function updateConfigItemAttributes(
  configItemId: string,
  attributes: Array<{ attribute_id: string; value: string }>
) {
  return apiClient.put(`/config-repository/items/${configItemId}/attributes`, {
    attributes,
  });
}

// 获取配置项关系
export function getConfigItemRelations(configItemId: string) {
  return apiClient.get<ConfigItemRelation[]>(
    `/config-repository/items/${configItemId}/relations`
  );
}

// 创建配置项关系
export function createConfigItemRelation(data: {
  source_ci_id: string;
  target_ci_id: string;
  relation_type_id: string;
}) {
  return apiClient.post<ConfigItemRelation>(
    '/config-repository/relations',
    data
  );
}

// 删除配置项关系
export function deleteConfigItemRelation(id: string) {
  return apiClient.delete(`/config-repository/relations/${id}`);
}

// 搜索配置项
export function searchConfigItems(params: {
  keyword: string;
  model_id?: string;
  limit?: number;
}) {
  return apiClient.get<ConfigItem[]>('/config-repository/search', {
    params,
  });
}

// 导入配置项
export function importConfigItems(file: File, modelId: string) {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('model_id', modelId);

  return apiClient.post('/config-repository/import', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
}

// 导出配置项
export function exportConfigItems(ids?: string[]) {
  return apiClient.post(
    '/config-repository/export',
    { ids },
    {
      responseType: 'blob',
    }
  );
}

// 获取模型列表（用于下拉选择）
export function queryModels() {
  return apiClient.get<Model[]>('/cmdb/models');
}

// 获取关系类型列表
export function queryRelationTypes() {
  return apiClient.get<RelationType[]>('/config-repository/relation-types');
}

// 获取配置项变更历史
export function getConfigItemHistory(configItemId: string) {
  return apiClient.get(`/config-repository/items/${configItemId}/history`);
}

// 批量更新配置项状态
export function batchUpdateConfigItemStatus(ids: string[], status: string) {
  return apiClient.put('/config-repository/items/batch-status', {
    ids,
    status,
  });
}

// 获取配置项拓扑关系图谱
export function getConfigItemTopology(
  configItemId: string,
  params?: {
    depth?: number;
    model_filter?: string[];
    relation_filter?: string[];
  }
) {
  return apiClient.get(`/config-repository/items/${configItemId}/topology`, {
    params,
  });
}

// 获取配置仓库分类树
export function getConfigRepositoryCategories() {
  return apiClient.get('/config-repository/categories/tree');
}

// 按模型获取配置项列表
export function getConfigItemsByModel(
  modelId: string,
  params?: {
    page?: number;
    size?: number;
    status?: string;
  }
) {
  return apiClient.get(`/config-repository/items/by-model/${modelId}`, {
    params,
  });
}

// 获取模型属性定义（用于配置仓库动态展示）
export function getModelAttributes(modelId: string) {
  return apiClient.get(`/config-repository/models/${modelId}/attributes`);
}

// 校验属性值
export function validateConfigItemAttribute(data: {
  attribute_id: string;
  value: string;
}) {
  return apiClient.post('/config-repository/attributes/validate', data);
}

// 批量校验属性值
export function batchValidateConfigItemAttributes(data: {
  validations: Array<{
    attribute_id: string;
    value: string;
  }>;
}) {
  return apiClient.post('/config-repository/attributes/validate/batch', data);
}

// 获取配置项操作历史
export function getConfigItemOperationHistory(configItemId: string) {
  return apiClient.get(`/config-repository/items/${configItemId}/operations`);
}

// 扩展配置项关系（获取指定节点的关系网络）
export function expandConfigItemRelations(
  configItemId: string,
  params?: {
    depth?: number;
    direction?: 'in' | 'out' | 'both';
  }
) {
  return apiClient.get(`/config-repository/items/${configItemId}/expand`, {
    params,
  });
}

// 查找配置项关系路径
export function findConfigItemRelationPath(
  sourceId: string,
  targetId: string,
  params?: {
    max_depth?: number;
  }
) {
  return apiClient.get(`/config-repository/items/${sourceId}/path/${targetId}`, {
    params,
  });
}

// 获取配置项影响分析
export function getConfigItemImpactAnalysis(
  configItemId: string,
  params?: {
    depth?: number;
    impact_type?: 'upstream' | 'downstream' | 'both';
  }
) {
  return apiClient.get(`/config-repository/items/${configItemId}/impact`, {
    params,
  });
}

// 配置项关系统计
export function getConfigItemRelationStats(configItemId: string) {
  return apiClient.get(`/config-repository/items/${configItemId}/relation-stats`);
}

// 获取配置项依赖关系
export function getConfigItemDependencies(
  configItemId: string,
  params?: {
    type?: 'depends_on' | 'depended_by' | 'both';
    depth?: number;
  }
) {
  return apiClient.get(`/config-repository/items/${configItemId}/dependencies`, {
    params,
  });
}
