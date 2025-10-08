import { RouteLocationNormalized, RouteRecordRaw } from 'vue-router';
import { useUserStore } from '@/store';

export default function usePermission() {
  const userStore = useUserStore();
  return {
    accessRouter(route: RouteLocationNormalized | RouteRecordRaw) {
      // If route doesn't require auth, allow access
      if (!route.meta?.requiresAuth) {
        return true;
      }

      // Check if route has permission requirements
      if (route.meta?.permissions) {
        // Check if user has any of the required permissions
        const hasPermission = userStore.hasAnyPermission(
          route.meta.permissions as string[]
        );
        return hasPermission;
      }

      // Fallback to role-based check for backwards compatibility
      if (route.meta?.roles) {
        const hasRole =
          route.meta.roles.includes('*') ||
          route.meta.roles.includes(userStore.role);
        return hasRole;
      }

      // If no specific requirements, allow access
      return true;
    },

    findFirstPermissionRoute(_routers: any, role = 'admin') {
      const cloneRouters = [..._routers];
      while (cloneRouters.length) {
        const firstElement = cloneRouters.shift();

        // Check permissions first
        if (firstElement?.meta?.permissions) {
          if (userStore.hasAnyPermission(firstElement.meta.permissions)) {
            return { name: firstElement.name };
          }
        }
        // Fallback to role check
        else if (
          firstElement?.meta?.roles?.find((el: string[]) => {
            return el.includes('*') || el.includes(role);
          })
        ) {
          return { name: firstElement.name };
        }

        if (firstElement?.children) {
          cloneRouters.push(...firstElement.children);
        }
      }
      return null;
    },

    // Helper functions for permission checking
    hasPermission(permission: string) {
      return userStore.hasPermission(permission);
    },

    hasAnyPermission(permissions: string[]) {
      return userStore.hasAnyPermission(permissions);
    },

    hasAllPermissions(permissions: string[]) {
      return userStore.hasAllPermissions(permissions);
    },
  };
}
