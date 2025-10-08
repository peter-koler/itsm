import { DirectiveBinding } from 'vue';
import { useUserStore } from '@/store';

function checkPermission(el: HTMLElement, binding: DirectiveBinding) {
  const { value } = binding;
  const userStore = useUserStore();

  if (Array.isArray(value)) {
    if (value.length > 0) {
      const permissionValues = value;

      // Check if user has any of the required permissions
      const hasPermission = userStore.hasAnyPermission(permissionValues);
      if (!hasPermission) {
        // Use CSS to hide element instead of unsafe DOM manipulation
        el.style.display = 'none';
        el.setAttribute('data-permission-hidden', 'true');
      } else if (el.getAttribute('data-permission-hidden') === 'true') {
        // Show element if permission is granted and it was previously hidden
        el.style.display = '';
        el.removeAttribute('data-permission-hidden');
      }
    }
  } else {
    throw new Error(
      `need permissions! Like v-permission="['system:user','system:role']"`
    );
  }
}

export default {
  mounted(el: HTMLElement, binding: DirectiveBinding) {
    checkPermission(el, binding);
  },
  updated(el: HTMLElement, binding: DirectiveBinding) {
    checkPermission(el, binding);
  },
  beforeUnmount(el: HTMLElement) {
    // Cleanup: restore display if element is being unmounted
    if (el.getAttribute('data-permission-hidden') === 'true') {
      el.style.display = '';
      el.removeAttribute('data-permission-hidden');
    }
  },
};
