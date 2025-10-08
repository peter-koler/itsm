import { onMounted, onBeforeMount, onBeforeUnmount } from 'vue';
import { useDebounceFn } from '@vueuse/core';
import { useAppStore } from '@/store';
import { addEventListen, removeEventListen } from '@/utils/event';

const WIDTH = 992; // https://arco.design/vue/component/grid#responsivevalue

function queryDevice() {
  const rect = document.body.getBoundingClientRect();
  return rect.width - 1 < WIDTH;
}

export default function useResponsive(immediate?: boolean) {
  const appStore = useAppStore();
  let isUpdating = false;

  function resizeHandler() {
    if (!document.hidden && document.body && !isUpdating) {
      const isMobile = queryDevice();
      const currentDevice = isMobile ? 'mobile' : 'desktop';

      // Only update if there's actually a change to prevent circular updates
      if (appStore.device !== currentDevice) {
        isUpdating = true;
        try {
          appStore.toggleDevice(currentDevice);
          appStore.toggleMenu(isMobile);
        } finally {
          // Use nextTick to ensure the update is complete before allowing new updates
          setTimeout(() => {
            isUpdating = false;
          }, 0);
        }
      }
    }
  }
  const debounceFn = useDebounceFn(resizeHandler, 100);

  onMounted(() => {
    if (immediate && document.body) {
      // Add a small delay to ensure the DOM is fully ready
      setTimeout(() => {
        debounceFn();
      }, 50);
    }
  });
  onBeforeMount(() => {
    addEventListen(window, 'resize', debounceFn);
  });
  onBeforeUnmount(() => {
    removeEventListen(window, 'resize', debounceFn);
  });
}
