// CMDB API 统一导出
export * from './model';
export * from './model-attribute';
export * from './relation-type';
export * from './trigger';
export * from './expiry-record';
export * from './enhanced-api';

// 类型定义
export interface ConfigurationItemModel {
  id: number;
  name: string;
  model_id: string;
  category_id?: number;
  category_name?: string;
  icon?: string;
  description?: string;
  is_active?: boolean;
  created_at?: string;
  updated_at?: string;
  created_by?: string;
  updated_by?: string;
}

export interface ModelAttribute {
  id: number;
  model_id: number;
  name: string;
  type: string;
  config?: Record<string, any>;
  layout?: string;
  required?: boolean;
  readonly?: boolean;
  order?: number;
  description?: string;
  created_at?: string;
  updated_at?: string;
}

export interface UniqueConstraint {
  id: number;
  model_id: number;
  name: string;
  field_ids: number[];
  description?: string;
  is_system?: boolean;
  created_at?: string;
}

export interface AttributeTemplate {
  id: number;
  name: string;
  description?: string;
  category_id?: number;
  category_name?: string;
  attributes: ModelAttribute[];
  created_by?: string;
  created_at?: string;
}

export interface TemplateCategory {
  id: number;
  name: string;
  icon?: string;
  templateCount?: number;
}

export interface ValidationRule {
  id: number;
  name: string;
  type: string;
  config: Record<string, any>;
  description?: string;
  is_active?: boolean;
}