import axios from 'axios';
import type { HttpResponse } from '@/api/interceptor';

// 关系类型接口类型定义
export interface RelationType {
  id: number;
  name: string;
  code: string;
  description?: string;
  is_active: boolean;
  is_bidirectional: boolean;
  created_at: string;
  updated_at: string;
}

export interface RelationTypeCreate {
  name: string;
  code: string;
  description?: string;
  is_active?: boolean;
  is_bidirectional?: boolean;
}

export interface RelationTypeUpdate {
  name?: string;
  code?: string;
  description?: string;
  is_active?: boolean;
  is_bidirectional?: boolean;
}

export interface RelationTypeQuery {
  page?: number;
  size?: number;
  name?: string;
  code?: string;
  is_active?: boolean;
  is_bidirectional?: boolean;
}

export interface RelationTypeUsageStats {
  usage_count: number;
  active_relations: number;
  related_models: string[];
}

// API 接口函数

/**
 * 获取关系类型列表
 */
export function getRelationTypes(params?: RelationTypeQuery) {
  return axios.get<
    HttpResponse<{
      items: RelationType[];
      total: number;
      page: number;
      size: number;
    }>
  >('/api/v1/relation-types/', { params });
}

/**
 * 获取关系类型详情
 */
export function getRelationTypeDetail(id: number) {
  return axios.get<HttpResponse<RelationType>>(`/api/v1/relation-types/${id}`);
}

/**
 * 创建关系类型
 */
export function createRelationType(data: RelationTypeCreate) {
  return axios.post<HttpResponse<RelationType>>(
    '/api/v1/relation-types/',
    data
  );
}

/**
 * 更新关系类型
 */
export function updateRelationType(id: number, data: RelationTypeUpdate) {
  return axios.put<HttpResponse<RelationType>>(
    `/api/v1/relation-types/${id}`,
    data
  );
}

/**
 * 删除关系类型
 */
export function deleteRelationType(id: number) {
  return axios.delete<HttpResponse<null>>(`/api/v1/relation-types/${id}`);
}

/**
 * 批量删除关系类型
 */
export function batchDeleteRelationTypes(ids: number[]) {
  return axios.delete<HttpResponse<null>>('/api/v1/relation-types/batch', {
    data: { ids },
  });
}

/**
 * 切换关系类型状态
 */
export function toggleRelationTypeStatus(id: number) {
  return axios.patch<HttpResponse<RelationType>>(
    `/api/v1/relation-types/${id}/toggle-status`
  );
}

/**
 * 批量切换关系类型状态
 */
export function batchToggleRelationTypeStatus(
  ids: number[],
  isActive: boolean
) {
  return axios.patch<HttpResponse<null>>(
    '/api/v1/relation-types/batch-toggle-status',
    {
      ids,
      is_active: isActive,
    }
  );
}

/**
 * 获取关系类型使用统计
 */
export function getRelationTypeUsageStats(id: number) {
  return axios.get<HttpResponse<RelationTypeUsageStats>>(
    `/api/v1/relation-types/${id}/usage-stats`
  );
}

/**
 * 检查关系类型代码是否可用
 */
export function checkRelationTypeCode(code: string, excludeId?: number) {
  return axios.get<HttpResponse<{ available: boolean }>>(
    '/api/v1/relation-types/check-code',
    {
      params: { code, excludeId },
    }
  );
}

/**
 * 获取所有活跃的关系类型（用于下拉选择）
 */
export function getActiveRelationTypes() {
  return axios.get<HttpResponse<RelationType[]>>(
    '/api/v1/relation-types/active'
  );
}

/**
 * 批量创建内置关系类型
 */
export function createBuiltinRelationTypes() {
  return axios.post<HttpResponse<RelationType[]>>(
    '/api/v1/relation-types/create-builtin'
  );
}

/**
 * 导出关系类型
 */
export function exportRelationTypes(params?: RelationTypeQuery) {
  return axios.get('/api/v1/relation-types/export', {
    params,
    responseType: 'blob',
  });
}

/**
 * 导入关系类型
 */
export function importRelationTypes(file: File) {
  const formData = new FormData();
  formData.append('file', file);

  return axios.post<
    HttpResponse<{
      success_count: number;
      error_count: number;
      errors: string[];
    }>
  >('/api/v1/relation-types/import', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
}

/**
 * 批量创建关系类型
 * 与前端 BatchCreateModal.vue 期望的数据结构对齐：
 * - created_count: 成功创建数量
 * - error_count: 失败数量
 * - errors: 错误信息列表
 */
export function batchCreateRelationTypes(
  items: Array<{
    name: string;
    code: string;
    description?: string;
    is_active?: boolean;
    is_bidirectional?: boolean;
  }>
) {
  return axios.post<
    HttpResponse<{
      created_count: number;
      error_count: number;
      errors: string[];
    }>
  >('/api/v1/relation-types/batch', { items });
}
