import axios from 'axios';
import type { HttpResponse } from '@/api/interceptor';

const API_BASE = '/api/cmdb';

// 触发器条件类型定义
export interface TriggerCondition {
  id: string;
  trigger_id: string;
  attribute_id: string;
  operator: string;
  value?: string;
  combine_with_next: 'AND' | 'OR';
  attribute?: {
    id: string;
    name: string;
  };
}

// 触发器动作类型定义
export interface TriggerAction {
  id: string;
  trigger_id: string;
  action_type: 'email' | 'webhook' | 'notification';
  config: string | object;
}

// 触发器相关类型定义
export interface TriggerRecord {
  id: string;
  name: string;
  description?: string;
  trigger_type: 'date_expiry' | 'value_change' | 'threshold';
  model_id: string;
  is_active: boolean;
  last_execution_time?: string;
  created_time: string;
  updated_time: string;
  model?: {
    id: string;
    name: string;
  };
  conditions: TriggerCondition[];
  actions: TriggerAction[];
}

export interface TriggerExecutionLog {
  id: string;
  trigger_id: string;
  execution_time: string;
  status: 'success' | 'failed';
  matched_records: number;
  result?: string;
}

export interface TriggerParams {
  name?: string;
  status?: boolean;
  trigger_type?: string;
  page?: number;
  size?: number;
}

export interface TriggerCreate {
  name: string;
  description?: string;
  trigger_type: string;
  model_id: string;
  is_active?: boolean;
  conditions: Array<{
    attribute_id: string;
    operator: string;
    value?: string;
    combine_with_next?: string;
  }>;
  actions: Array<{
    action_type: string;
    config: string | object;
  }>;
}

export interface TriggerUpdate extends Partial<TriggerCreate> {
  id: string;
}

// 触发器管理API
export function queryTriggers(params: TriggerParams) {
  return axios.get<
    HttpResponse<{
      items: TriggerRecord[];
      total: number;
      page: number;
      size: number;
    }>
  >(`${API_BASE}/triggers/`, { params });
}

export function getTriggerDetail(id: string) {
  return axios.get<HttpResponse<TriggerRecord>>(`${API_BASE}/triggers/${id}`);
}

export function createTrigger(data: TriggerCreate) {
  return axios.post<HttpResponse<TriggerRecord>>(`${API_BASE}/triggers/`, data);
}

export function updateTrigger(id: string, data: Partial<TriggerCreate>) {
  return axios.put<HttpResponse<TriggerRecord>>(
    `${API_BASE}/triggers/${id}`,
    data
  );
}

export function deleteTrigger(id: string) {
  return axios.delete<HttpResponse<void>>(`${API_BASE}/triggers/${id}`);
}

export function updateTriggerStatus(id: string, isActive: boolean) {
  return axios.patch<HttpResponse<TriggerRecord>>(
    `${API_BASE}/triggers/${id}/status`,
    {
      is_active: isActive,
    }
  );
}

export function executeTrigger(id: string) {
  return axios.post<
    HttpResponse<{
      matched_records: number;
      execution_time: string;
      result: string;
    }>
  >(`${API_BASE}/triggers/${id}/execute`);
}

export function getTriggerExecutionLogs(
  id: string,
  params: { page?: number; size?: number }
) {
  return axios.get<
    HttpResponse<{
      items: TriggerExecutionLog[];
      total: number;
      page: number;
      size: number;
    }>
  >(`${API_BASE}/triggers/${id}/logs`, { params });
}

// 触发器条件管理API
export function createTriggerCondition(
  triggerId: string,
  data: {
    attribute_id: string;
    operator: string;
    value?: string;
    combine_with_next?: string;
  }
) {
  return axios.post<HttpResponse<TriggerCondition>>(
    `${API_BASE}/triggers/${triggerId}/conditions`,
    data
  );
}

export function updateTriggerCondition(
  triggerId: string,
  conditionId: string,
  data: Partial<{
    attribute_id: string;
    operator: string;
    value?: string;
    combine_with_next?: string;
  }>
) {
  return axios.put<HttpResponse<TriggerCondition>>(
    `${API_BASE}/triggers/${triggerId}/conditions/${conditionId}`,
    data
  );
}

export function deleteTriggerCondition(triggerId: string, conditionId: string) {
  return axios.delete<HttpResponse<void>>(
    `${API_BASE}/triggers/${triggerId}/conditions/${conditionId}`
  );
}

// 触发器动作管理API
export function createTriggerAction(
  triggerId: string,
  data: {
    action_type: string;
    config: string | object;
  }
) {
  return axios.post<HttpResponse<TriggerAction>>(
    `${API_BASE}/triggers/${triggerId}/actions`,
    data
  );
}

export function updateTriggerAction(
  triggerId: string,
  actionId: string,
  data: Partial<{
    action_type: string;
    config: string | object;
  }>
) {
  return axios.put<HttpResponse<TriggerAction>>(
    `${API_BASE}/triggers/${triggerId}/actions/${actionId}`,
    data
  );
}

export function deleteTriggerAction(triggerId: string, actionId: string) {
  return axios.delete<HttpResponse<void>>(
    `${API_BASE}/triggers/${triggerId}/actions/${actionId}`
  );
}
