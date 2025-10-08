import axios from 'axios';
import type { HttpResponse } from '@/api/interceptor';

// 数据字典分类接口类型定义
export interface DictionaryCategory {
  id: number;
  name: string;
  code: string;
  description?: string;
  sort_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface DictionaryCategoryCreate {
  name: string;
  code: string;
  description?: string;
  sort_order?: number;
  is_active?: boolean;
}

export interface DictionaryCategoryUpdate {
  name?: string;
  code?: string;
  description?: string;
  sort_order?: number;
  is_active?: boolean;
}

// 数据字典接口类型定义
export interface Dictionary {
  id: number;
  category_id: number;
  name: string;
  code: string;
  description?: string;
  sort_order: number;
  is_active: boolean;
  is_system: boolean;
  created_at: string;
  updated_at: string;
  category?: DictionaryCategory;
}

export interface DictionaryCreate {
  category_id: number;
  name: string;
  code: string;
  description?: string;
  sort_order?: number;
  is_active?: boolean;
  is_system?: boolean;
}

export interface DictionaryUpdate {
  category_id?: number;
  name?: string;
  code?: string;
  description?: string;
  sort_order?: number;
  is_active?: boolean;
  is_system?: boolean;
}

// 数据字典项接口类型定义
export interface DictionaryItem {
  id: number;
  dictionary_id: number;
  label: string;
  value: string;
  description?: string;
  sort_order: number;
  is_default: boolean;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface DictionaryItemCreate {
  dictionary_id: number;
  label: string;
  value: string;
  description?: string;
  sort_order?: number;
  is_default?: boolean;
  is_active?: boolean;
}

export interface DictionaryItemUpdate {
  label?: string;
  value?: string;
  description?: string;
  sort_order?: number;
  is_default?: boolean;
  is_active?: boolean;
}

// 数据字典分类 API
export const dictionaryCategoryApi = {
  /**
   * 获取分类列表
   */
  getCategories(params?: { is_active?: boolean }) {
    return axios.get<HttpResponse<DictionaryCategory[]>>(
      '/api/dictionary/categories',
      { params }
    );
  },

  /**
   * 获取分类详情
   */
  getCategoryDetail(id: number) {
    return axios.get<HttpResponse<DictionaryCategory>>(
      `/api/dictionary/categories/${id}`
    );
  },

  /**
   * 创建分类
   */
  createCategory(data: DictionaryCategoryCreate) {
    return axios.post<HttpResponse<DictionaryCategory>>(
      '/api/dictionary/categories',
      data
    );
  },

  /**
   * 更新分类
   */
  updateCategory(id: number, data: DictionaryCategoryUpdate) {
    return axios.put<HttpResponse<DictionaryCategory>>(
      `/api/dictionary/categories/${id}`,
      data
    );
  },

  /**
   * 删除分类
   */
  deleteCategory(id: number) {
    return axios.delete<HttpResponse<null>>(
      `/api/dictionary/categories/${id}`
    );
  },
};

// 数据字典 API
export const dictionaryApi = {
  /**
   * 获取字典列表
   */
  getDictionaries(params?: {
    skip?: number;
    limit?: number;
    category_id?: number;
    is_active?: boolean;
  }) {
    return axios.get<
      HttpResponse<{
        items: Dictionary[];
        total: number;
      }>
    >('/api/v1/dictionary/dictionaries', { params });
  },

  /**
   * 获取字典详情
   */
  getDictionaryDetail(id: number) {
    return axios.get<HttpResponse<Dictionary>>(
      `/api/v1/dictionary/dictionaries/${id}`
    );
  },

  /**
   * 创建字典
   */
  createDictionary(data: DictionaryCreate) {
    return axios.post<HttpResponse<Dictionary>>(
      '/api/v1/dictionary/dictionaries',
      data
    );
  },

  /**
   * 更新字典
   */
  updateDictionary(id: number, data: DictionaryUpdate) {
    return axios.put<HttpResponse<Dictionary>>(
      `/api/v1/dictionary/dictionaries/${id}`,
      data
    );
  },

  /**
   * 删除字典
   */
  deleteDictionary(id: number) {
    return axios.delete<HttpResponse<null>>(
      `/api/dictionary/dictionaries/${id}`
    );
  },
};

// 数据字典项 API
export const dictionaryItemApi = {
  /**
   * 获取字典项列表
   */
  getDictionaryItems(dictionaryId: number) {
    return axios.get<HttpResponse<DictionaryItem[]>>(
      `/api/dictionary/dictionaries/${dictionaryId}/items`
    );
  },

  /**
   * 获取字典项详情
   */
  getDictionaryItemDetail(id: number) {
    return axios.get<HttpResponse<DictionaryItem>>(
      `/api/dictionary/items/${id}`
    );
  },

  /**
   * 创建字典项
   */
  createDictionaryItem(data: DictionaryItemCreate) {
    return axios.post<HttpResponse<DictionaryItem>>(
      '/api/dictionary/items',
      data
    );
  },

  /**
   * 更新字典项
   */
  updateDictionaryItem(id: number, data: DictionaryItemUpdate) {
    return axios.put<HttpResponse<DictionaryItem>>(
      `/api/dictionary/items/${id}`,
      data
    );
  },

  /**
   * 删除字典项
   */
  deleteDictionaryItem(id: number) {
    return axios.delete<HttpResponse<null>>(`/api/dictionary/items/${id}`);
  },

  /**
   * 批量创建字典项
   */
  batchCreateDictionaryItems(
    dictionaryId: number,
    data: { items: DictionaryItemCreate[] }
  ) {
    return axios.post<HttpResponse<DictionaryItem[]>>(
      `/api/dictionary/dictionaries/${dictionaryId}/items/batch`,
      data
    );
  },
};