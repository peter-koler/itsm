import { defineStore } from 'pinia';
import { ref, reactive } from 'vue';

export interface DictionaryOption {
  label: string;
  value: string;
  sort: number;
  enabled: boolean;
  description?: string;
}

export interface Dictionary {
  id: string;
  name: string;
  code: string;
  description?: string;
  options: DictionaryOption[];
  isSystem: boolean;
  createdAt: string;
  updatedAt: string;
  createdBy: string;
}

export const useDictionaryStore = defineStore('dictionary', () => {
  // 状态
  const dictionaries = ref<Dictionary[]>([]);
  const loading = ref(false);
  const dictionaryOptionsCache = reactive<Record<string, DictionaryOption[]>>({});

  // 方法
  const loadDictionaries = async () => {
    loading.value = true;
    try {
      // 模拟API调用
      // const response = await getDictionaries();
      // dictionaries.value = response.data;
      
      // 模拟数据
      dictionaries.value = [
        {
          id: '1',
          name: '性别',
          code: 'gender',
          description: '性别选项',
          options: [
            { label: '男', value: 'male', sort: 0, enabled: true },
            { label: '女', value: 'female', sort: 1, enabled: true },
            { label: '其他', value: 'other', sort: 2, enabled: true },
          ],
          isSystem: true,
          createdAt: '2024-01-01T00:00:00Z',
          updatedAt: '2024-01-01T00:00:00Z',
          createdBy: 'system',
        },
        {
          id: '2',
          name: '学历',
          code: 'education',
          description: '学历选项',
          options: [
            { label: '小学', value: 'primary', sort: 0, enabled: true },
            { label: '初中', value: 'junior', sort: 1, enabled: true },
            { label: '高中', value: 'senior', sort: 2, enabled: true },
            { label: '大专', value: 'college', sort: 3, enabled: true },
            { label: '本科', value: 'bachelor', sort: 4, enabled: true },
            { label: '硕士', value: 'master', sort: 5, enabled: true },
            { label: '博士', value: 'doctor', sort: 6, enabled: true },
          ],
          isSystem: false,
          createdAt: '2024-01-01T00:00:00Z',
          updatedAt: '2024-01-01T00:00:00Z',
          createdBy: 'admin',
        },
        {
          id: '3',
          name: '优先级',
          code: 'priority',
          description: '优先级选项',
          options: [
            { label: '低', value: 'low', sort: 0, enabled: true },
            { label: '中', value: 'medium', sort: 1, enabled: true },
            { label: '高', value: 'high', sort: 2, enabled: true },
            { label: '紧急', value: 'urgent', sort: 3, enabled: true },
          ],
          isSystem: false,
          createdAt: '2024-01-01T00:00:00Z',
          updatedAt: '2024-01-01T00:00:00Z',
          createdBy: 'admin',
        },
      ];
    } catch (error) {
      console.error('加载数据字典失败:', error);
    } finally {
      loading.value = false;
    }
  };

  const createDictionary = async (dictionaryData: Partial<Dictionary>) => {
    try {
      // 模拟API调用
      // const response = await createDictionaryApi(dictionaryData);
      // const newDictionary = response.data;
      
      // 模拟创建
      const newDictionary: Dictionary = {
        id: Date.now().toString(),
        name: dictionaryData.name || '',
        code: dictionaryData.code || '',
        description: dictionaryData.description,
        options: dictionaryData.options || [],
        isSystem: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        createdBy: 'current-user',
      };

      dictionaries.value.push(newDictionary);
      return newDictionary;
    } catch (error) {
      console.error('创建数据字典失败:', error);
      throw error;
    }
  };

  const updateDictionary = async (dictionaryId: string, updates: Partial<Dictionary>) => {
    try {
      // 模拟API调用
      // const response = await updateDictionaryApi(dictionaryId, updates);
      // const updatedDictionary = response.data;

      // 模拟更新
      const index = dictionaries.value.findIndex(d => d.id === dictionaryId);
      if (index !== -1) {
        dictionaries.value[index] = {
          ...dictionaries.value[index],
          ...updates,
          updatedAt: new Date().toISOString(),
        };
        
        // 清除缓存
        delete dictionaryOptionsCache[dictionaryId];
      }
    } catch (error) {
      console.error('更新数据字典失败:', error);
      throw error;
    }
  };

  const deleteDictionary = async (dictionaryId: string) => {
    try {
      // 模拟API调用
      // await deleteDictionaryApi(dictionaryId);

      // 模拟删除
      const index = dictionaries.value.findIndex(d => d.id === dictionaryId);
      if (index !== -1) {
        dictionaries.value.splice(index, 1);
        
        // 清除缓存
        delete dictionaryOptionsCache[dictionaryId];
      }
    } catch (error) {
      console.error('删除数据字典失败:', error);
      throw error;
    }
  };

  const getDictionary = (dictionaryId: string): Dictionary | undefined => {
    return dictionaries.value.find(d => d.id === dictionaryId);
  };

  const getDictionaryByCode = (code: string): Dictionary | undefined => {
    return dictionaries.value.find(d => d.code === code);
  };

  const loadDictionaryOptions = async (dictionaryId: string) => {
    // 如果已缓存，直接返回
    if (dictionaryOptionsCache[dictionaryId]) {
      return dictionaryOptionsCache[dictionaryId];
    }

    try {
      // 模拟API调用
      // const response = await getDictionaryOptions(dictionaryId);
      // const options = response.data;

      // 从本地数据获取选项
      const dictionary = getDictionary(dictionaryId);
      const options = dictionary?.options.filter(opt => opt.enabled).sort((a, b) => a.sort - b.sort) || [];

      // 缓存选项
      dictionaryOptionsCache[dictionaryId] = options;
      return options;
    } catch (error) {
      console.error('加载字典选项失败:', error);
      return [];
    }
  };

  const getDictionaryOptions = (dictionaryId: string): DictionaryOption[] => {
    // 先从缓存获取
    if (dictionaryOptionsCache[dictionaryId]) {
      return dictionaryOptionsCache[dictionaryId];
    }

    // 从本地数据获取
    const dictionary = getDictionary(dictionaryId);
    const options = dictionary?.options.filter(opt => opt.enabled).sort((a, b) => a.sort - b.sort) || [];
    
    // 缓存选项
    dictionaryOptionsCache[dictionaryId] = options;
    return options;
  };

  const searchDictionaries = (keyword: string): Dictionary[] => {
    if (!keyword) return dictionaries.value;
    
    const lowerKeyword = keyword.toLowerCase();
    return dictionaries.value.filter(dict =>
      dict.name.toLowerCase().includes(lowerKeyword) ||
      dict.code.toLowerCase().includes(lowerKeyword) ||
      dict.description?.toLowerCase().includes(lowerKeyword)
    );
  };

  const validateDictionaryCode = async (code: string, excludeId?: string): Promise<boolean> => {
    try {
      // 模拟API调用检查唯一性
      // const response = await checkDictionaryCodeUnique(code, excludeId);
      // return response.data.isUnique;

      // 本地检查
      const existing = dictionaries.value.find(d => d.code === code && d.id !== excludeId);
      return !existing;
    } catch (error) {
      console.error('验证字典编码失败:', error);
      return false;
    }
  };

  const clearCache = () => {
    Object.keys(dictionaryOptionsCache).forEach(key => {
      delete dictionaryOptionsCache[key];
    });
  };

  // 初始化
  const initialize = async () => {
    await loadDictionaries();
  };

  return {
    // 状态
    dictionaries,
    loading,
    dictionaryOptionsCache,

    // 方法
    loadDictionaries,
    createDictionary,
    updateDictionary,
    deleteDictionary,
    getDictionary,
    getDictionaryByCode,
    loadDictionaryOptions,
    getDictionaryOptions,
    searchDictionaries,
    validateDictionaryCode,
    clearCache,
    initialize,
  };
});