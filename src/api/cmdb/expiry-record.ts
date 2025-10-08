import axios from 'axios';
import type { HttpResponse } from '@/types/global';

const API_BASE = '/api/cmdb';

// 到期记录相关类型定义
export interface ExpiryRecord {
  id: string;
  trigger_id: string;
  ci_id: string;
  ci_name: string;
  attribute_id: string;
  attribute_name: string;
  current_value: string;
  due_date: string;
  days_remaining: number;
  status: 'pending' | 'notified' | 'expired' | 'resolved';
  detected_time: string;
  last_notified_time?: string;
  resolution?: string;
  remark?: string;
  trigger?: {
    id: string;
    name: string;
    trigger_type: string;
    description?: string;
    conditions: Array<{
      id: string;
      attribute_id: string;
      operator: string;
      value?: string;
      combine_with_next: string;
      attribute?: {
        id: string;
        name: string;
      };
    }>;
    actions: Array<{
      id: string;
      action_type: string;
      config: string | object;
    }>;
  };
  trigger_name?: string;
}

export interface ExpiryRecordParams {
  ci_name?: string;
  status?: string;
  trigger_id?: string;
  due_date_range?: string[];
  start_date?: string;
  end_date?: string;
  page?: number;
  size?: number;
}

export interface ExpiryRecordStats {
  pending: number;
  notified: number;
  expired: number;
  resolved: number;
}

export interface ExpiryRecordNotification {
  id: string;
  expiry_record_id: string;
  notification_time: string;
  notification_type: string;
  status: 'success' | 'failed';
  result?: string;
}

export interface ExpiryRecordStatusUpdate {
  status: string;
  remark?: string;
  resolution?: string;
}

export interface BatchUpdateParams {
  ids: string[];
  status: string;
  remark?: string;
  resolution?: string;
  send_notification?: boolean;
  update_only_same_status?: boolean;
}

// 到期记录查询API
export function queryExpiryRecords(params: ExpiryRecordParams) {
  return axios.get<HttpResponse<{
    items: ExpiryRecord[];
    total: number;
    page: number;
    size: number;
  }>>(`${API_BASE}/expiry-records/`, { params });
}

export function getExpiryRecordDetail(id: string) {
  return axios.get<HttpResponse<ExpiryRecord>>(`${API_BASE}/expiry-records/${id}`);
}

export function getExpiryRecordStats() {
  return axios.get<HttpResponse<ExpiryRecordStats>>(`${API_BASE}/expiry-records/stats`);
}

export function getExpiryRecordsByIds(ids: string[]) {
  return axios.post<HttpResponse<ExpiryRecord[]>>(`${API_BASE}/expiry-records/by-ids`, {
    ids,
  });
}

// 到期记录状态管理API
export function updateExpiryRecordStatus(id: string, data: ExpiryRecordStatusUpdate) {
  return axios.patch<HttpResponse<ExpiryRecord>>(`${API_BASE}/expiry-records/${id}/status`, data);
}

export function batchUpdateExpiryRecords(data: BatchUpdateParams) {
  return axios.patch<HttpResponse<{
    updated_count: number;
    failed_count: number;
    results: Array<{
      id: string;
      success: boolean;
      error?: string;
    }>;
  }>>(`${API_BASE}/expiry-records/batch-update`, data);
}

export function deleteExpiryRecord(id: string) {
  return axios.delete<HttpResponse<void>>(`${API_BASE}/expiry-records/${id}`);
}

// 通知相关API
export function notifyExpiryRecord(id: string) {
  return axios.post<HttpResponse<{
    notification_count: number;
    results: Array<{
      action_type: string;
      success: boolean;
      result?: string;
    }>;
  }>>(`${API_BASE}/expiry-records/${id}/notify`);
}

export function getExpiryRecordNotificationHistory(
  id: string,
  params: { page?: number; size?: number }
) {
  return axios.get<HttpResponse<{
    items: ExpiryRecordNotification[];
    total: number;
    page: number;
    size: number;
  }>>(`${API_BASE}/expiry-records/${id}/notifications`, { params });
}

// 导出API
export function exportExpiryRecords(params: ExpiryRecordParams) {
  return axios.get(`${API_BASE}/expiry-records/export`, {
    params,
    responseType: 'blob',
  });
}

// 手动检测API
export function detectExpiryRecords(triggerId?: string) {
  const params = triggerId ? { trigger_id: triggerId } : {};
  return axios.post<HttpResponse<{
    detected_count: number;
    updated_count: number;
    results: Array<{
      trigger_id: string;
      trigger_name: string;
      detected_count: number;
      updated_count: number;
    }>;
  }>>(`${API_BASE}/expiry-records/detect`, params);
}

// 清理API
export function cleanupExpiryRecords(params: {
  status?: string;
  days_before?: number;
  dry_run?: boolean;
}) {
  return axios.post<HttpResponse<{
    deleted_count: number;
    dry_run: boolean;
    results: Array<{
      id: string;
      ci_name: string;
      status: string;
      due_date: string;
    }>;
  }>>(`${API_BASE}/expiry-records/cleanup`, params);
}