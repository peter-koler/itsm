import { ref, onMounted, onUnmounted } from 'vue';
import { Modal } from '@arco-design/web-vue';
import { getSystemSettings } from '@/api/system/settings';
import useUser from './user';

export default function useIdleTimeout() {
  const { logout } = useUser();
  const isIdle = ref(false);
  const idleTimeoutMinutes = ref(30);
  let idleTimer: number | null = null;
  let warningTimer: number | null = null;
  let modalInstance: any = null;

  // Events that reset the idle timer
  const events = ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart'];

  // 先定义基础函数
  const handleIdleTimeout = () => {
    isIdle.value = true;

    // Close any existing warning modal
    if (modalInstance) {
      modalInstance.close();
      modalInstance = null;
    }

    // Perform logout
    logout();
  };

  function showIdleWarning() {
    modalInstance = Modal.warning({
      title: '会话即将过期',
      content:
        '您已经空闲较长时间，会话将在2分钟后自动过期。请点击"继续使用"来保持登录状态。',
      okText: '继续使用',
      cancelText: '立即退出',
      onOk: () => {
        // eslint-disable-next-line no-use-before-define
        resetIdleTimer();
        modalInstance = null;
      },
      onCancel: () => {
        handleIdleTimeout();
        modalInstance = null;
      },
    });
  }

  function resetIdleTimer() {
    if (idleTimer) {
      window.clearTimeout(idleTimer);
    }
    if (warningTimer) {
      window.clearTimeout(warningTimer);
    }
    if (modalInstance) {
      modalInstance.close();
      modalInstance = null;
    }

    isIdle.value = false;

    const warningTime = Math.max((idleTimeoutMinutes.value - 2) * 60 * 1000, 0);
    if (warningTime > 0) {
      warningTimer = window.setTimeout(() => {
        showIdleWarning();
      }, warningTime);
    }

    idleTimer = window.setTimeout(() => {
      handleIdleTimeout();
    }, idleTimeoutMinutes.value * 60 * 1000);
  }

  // 定义使用了基础函数的复合函数

  const loadIdleTimeout = async () => {
    try {
      const response = await getSystemSettings();
      if (response.data.idle_timeout_minutes) {
        idleTimeoutMinutes.value = response.data.idle_timeout_minutes;
      }
    } catch (error) {
      // Use default timeout if settings can't be loaded
      // Silently use default timeout
    }
  };

  const addEventListeners = () => {
    events.forEach((event) => {
      document.addEventListener(event, resetIdleTimer, true);
    });
  };

  const removeEventListeners = () => {
    events.forEach((event) => {
      document.removeEventListener(event, resetIdleTimer, true);
    });
  };

  const start = async () => {
    await loadIdleTimeout();
    resetIdleTimer();
    addEventListeners();
  };

  const stop = () => {
    if (idleTimer) {
      window.clearTimeout(idleTimer);
    }
    if (warningTimer) {
      window.clearTimeout(warningTimer);
    }
    if (modalInstance) {
      modalInstance.close();
    }
    removeEventListeners();
  };

  onMounted(() => {
    start();
  });

  onUnmounted(() => {
    stop();
  });

  return {
    isIdle,
    start,
    stop,
    resetIdleTimer,
  };
}
