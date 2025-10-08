import { defineStore } from 'pinia';
import { ref } from 'vue';

export interface ValidationRule {
  id: string;
  name: string;
  description?: string;
  pattern: string;
  errorMessage: string;
  successMessage?: string;
  category: string;
  isSystem: boolean;
  createdAt: string;
  updatedAt: string;
  createdBy: string;
}

export const useValidationRuleStore = defineStore('validationRule', () => {
  // 状态
  const validationRules = ref<ValidationRule[]>([]);
  const loading = ref(false);

  // 方法
  const getValidationRule = (ruleId: string): ValidationRule | undefined => {
    return validationRules.value.find((r) => r.id === ruleId);
  };

  const loadValidationRules = async (): Promise<ValidationRule[] | null> => {
    try {
      loading.value = true;

      // 模拟API调用
      // const response = await getValidationRulesApi();
      // validationRules.value = response.data;

      // 模拟数据
      validationRules.value = [
        {
          id: '1',
          name: '手机号码',
          description: '验证中国大陆手机号码格式',
          pattern: '^1[3-9]\\d{9}$',
          errorMessage: '请输入正确的手机号码',
          successMessage: '手机号码格式正确',
          category: '联系方式',
          isSystem: true,
          createdAt: '2023-01-01T00:00:00Z',
          updatedAt: '2023-01-01T00:00:00Z',
          createdBy: 'system',
        },
        {
          id: '2',
          name: '邮箱地址',
          description: '验证邮箱地址格式',
          pattern: '^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}$',
          errorMessage: '请输入正确的邮箱地址',
          successMessage: '邮箱地址格式正确',
          category: '联系方式',
          isSystem: true,
          createdAt: '2023-01-01T00:00:00Z',
          updatedAt: '2023-01-01T00:00:00Z',
          createdBy: 'system',
        },
        {
          id: '3',
          name: '强密码',
          description: '至少8位，包含大小写字母、数字和特殊字符',
          pattern:
            '^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[@$!%*?&])[A-Za-z\\d@$!%*?&]{8,}$',
          errorMessage: '密码必须至少8位，包含大小写字母、数字和特殊字符',
          successMessage: '密码强度符合要求',
          category: '安全',
          isSystem: true,
          createdAt: '2023-01-01T00:00:00Z',
          updatedAt: '2023-01-01T00:00:00Z',
          createdBy: 'system',
        },
      ];

      return validationRules.value;
    } catch (error) {
      console.error('加载校验规则失败:', error);
      return null;
    } finally {
      loading.value = false;
    }
  };

  const createValidationRule = async (ruleData: Partial<ValidationRule>) => {
    try {
      // 模拟API调用
      // const response = await createValidationRuleApi(ruleData);
      // const newRule = response.data;

      // 模拟创建
      const newRule: ValidationRule = {
        id: Date.now().toString(),
        name: ruleData.name || '',
        description: ruleData.description,
        pattern: ruleData.pattern || '',
        errorMessage: ruleData.errorMessage || '',
        successMessage: ruleData.successMessage,
        category: ruleData.category || 'custom',
        isSystem: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        createdBy: 'current-user',
      };

      validationRules.value.push(newRule);
      return newRule;
    } catch (error) {
      console.error('创建校验规则失败:', error);
      throw error;
    }
  };

  const updateValidationRule = async (
    ruleId: string,
    updates: Partial<ValidationRule>
  ) => {
    try {
      // 模拟API调用
      // const response = await updateValidationRuleApi(ruleId, updates);
      // const updatedRule = response.data;

      // 模拟更新
      const index = validationRules.value.findIndex((r) => r.id === ruleId);
      if (index !== -1) {
        validationRules.value[index] = {
          ...validationRules.value[index],
          ...updates,
          updatedAt: new Date().toISOString(),
        };
      }
    } catch (error) {
      console.error('更新校验规则失败:', error);
      throw error;
    }
  };

  const deleteValidationRule = async (ruleId: string) => {
    try {
      // 检查是否为系统规则
      const rule = getValidationRule(ruleId);
      if (rule?.isSystem) {
        throw new Error('系统规则不能删除');
      }

      // 模拟API调用
      // await deleteValidationRuleApi(ruleId);

      // 模拟删除
      const index = validationRules.value.findIndex((r) => r.id === ruleId);
      if (index !== -1) {
        validationRules.value.splice(index, 1);
      }
    } catch (error) {
      console.error('删除校验规则失败:', error);
      throw error;
    }
  };

  const getValidationRuleByCategory = (category: string): ValidationRule[] => {
    return validationRules.value.filter((r) => r.category === category);
  };

  const loadValidationRule = async (
    ruleId: string
  ): Promise<ValidationRule | null> => {
    try {
      // 先从本地查找
      const localRule = getValidationRule(ruleId);
      if (localRule) {
        return localRule;
      }

      // 模拟API调用
      // const response = await getValidationRuleApi(ruleId);
      // return response.data;

      return null;
    } catch (error) {
      console.error('加载校验规则失败:', error);
      return null;
    }
  };

  const validatePattern = (
    pattern: string
  ): { isValid: boolean; error?: string } => {
    try {
      const regex = new RegExp(pattern);
      // 使用 regex 变量避免 no-new 错误
      if (regex) {
        return { isValid: true };
      }
      return { isValid: true };
    } catch (error) {
      return {
        isValid: false,
        error: (error as Error).message,
      };
    }
  };

  const testValidation = (
    pattern: string,
    testValue: string
  ): { isValid: boolean; error?: string } => {
    try {
      const regex = new RegExp(pattern);
      return { isValid: regex.test(testValue) };
    } catch (error) {
      return {
        isValid: false,
        error: (error as Error).message,
      };
    }
  };

  const searchValidationRules = (keyword: string): ValidationRule[] => {
    if (!keyword) return validationRules.value;

    const lowerKeyword = keyword.toLowerCase();
    return validationRules.value.filter(
      (rule) =>
        rule.name.toLowerCase().includes(lowerKeyword) ||
        rule.description?.toLowerCase().includes(lowerKeyword) ||
        rule.category.toLowerCase().includes(lowerKeyword)
    );
  };

  const getCategories = (): string[] => {
    const categories = new Set(validationRules.value.map((r) => r.category));
    return Array.from(categories).sort();
  };

  const validateRuleName = async (
    name: string,
    excludeId?: string
  ): Promise<boolean> => {
    try {
      // 模拟API调用检查唯一性
      // const response = await checkValidationRuleNameUnique(name, excludeId);
      // return response.data.isUnique;

      // 本地检查
      const existing = validationRules.value.find(
        (r) => r.name === name && r.id !== excludeId
      );
      return !existing;
    } catch (error) {
      console.error('验证规则名称失败:', error);
      return false;
    }
  };

  // 初始化
  const initialize = async () => {
    await loadValidationRules();
  };

  return {
    // 状态
    validationRules,
    loading,

    // 方法
    loadValidationRules,
    createValidationRule,
    updateValidationRule,
    deleteValidationRule,
    getValidationRule,
    getValidationRuleByCategory,
    loadValidationRule,
    validatePattern,
    testValidation,
    searchValidationRules,
    getCategories,
    validateRuleName,
    initialize,
  };
});
