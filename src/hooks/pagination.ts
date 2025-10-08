import { ref, reactive, computed } from 'vue';

export interface PaginationConfig {
  current: number;
  pageSize: number;
  total: number;
  showTotal: boolean;
  showJumper: boolean;
  showPageSize: boolean;
  pageSizeOptions: number[];
}

export function usePagination(initialPageSize = 10) {
  const current = ref(1);
  const pageSize = ref(initialPageSize);
  const total = ref(0);

  const pagination = reactive({
    current: computed({
      get: () => current.value,
      set: (val: number) => {
        current.value = val;
      },
    }),
    pageSize: computed({
      get: () => pageSize.value,
      set: (val: number) => {
        pageSize.value = val;
      },
    }),
    total: computed(() => total.value),
    showTotal: true,
    showJumper: true,
    showPageSize: true,
    pageSizeOptions: [10, 20, 50, 100],
  });

  const setTotal = (newTotal: number) => {
    total.value = newTotal;
  };

  const setPageSize = (newPageSize: number) => {
    pageSize.value = newPageSize;
    current.value = 1; // 重置到第一页
  };

  const setCurrent = (newCurrent: number) => {
    current.value = newCurrent;
  };

  const reset = () => {
    current.value = 1;
    total.value = 0;
  };

  return {
    pagination,
    current,
    pageSize,
    total,
    setTotal,
    setPageSize,
    setCurrent,
    reset,
  };
}
