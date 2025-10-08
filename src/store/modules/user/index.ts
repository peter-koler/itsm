import { defineStore } from 'pinia';
import {
  login as userLogin,
  logout as userLogout,
  getUserInfo,
  LoginData,
} from '@/api/user';
import { setToken, clearToken } from '@/utils/auth';
import { removeRouteListener } from '@/utils/route-listener';
import { UserState } from './types';
import useAppStore from '../app';

const useUserStore = defineStore('user', {
  state: (): UserState => ({
    name: undefined,
    avatar: undefined,
    job: undefined,
    organization: undefined,
    location: undefined,
    email: undefined,
    introduction: undefined,
    personalWebsite: undefined,
    jobName: undefined,
    organizationName: undefined,
    locationName: undefined,
    phone: undefined,
    registrationDate: undefined,
    accountId: undefined,
    certification: undefined,
    role: '',
    roles: [],
    permissions: [],
    organizations: [],
  }),

  getters: {
    userInfo(state: UserState): UserState {
      return { ...state };
    },

    // Check if user has a specific permission
    hasPermission: (state) => (permission: string) => {
      return state.permissions.includes(permission);
    },

    // Check if user has any of the specified permissions
    hasAnyPermission: (state) => (permissions: string[]) => {
      return permissions.some((permission) =>
        state.permissions.includes(permission)
      );
    },

    // Check if user has all of the specified permissions
    hasAllPermissions: (state) => (permissions: string[]) => {
      return permissions.every((permission) =>
        state.permissions.includes(permission)
      );
    },
  },

  actions: {
    switchRoles() {
      return new Promise((resolve) => {
        this.role = this.role === 'user' ? 'admin' : 'user';
        resolve(this.role);
      });
    },
    // Set user's information
    setInfo(partial: Partial<UserState>) {
      this.$patch(partial);
    },

    // Reset user's information
    resetInfo() {
      this.$reset();
    },

    // Get user's information
    async info() {
      const res = await getUserInfo();
      const userInfo = res.data;

      // Map the backend response to our store state
      this.setInfo({
        name: userInfo.name,
        email: userInfo.email,
        phone: userInfo.phone,
        role: userInfo.role, // Legacy role field
        roles: userInfo.roles,
        permissions: userInfo.permissions,
        organizations: userInfo.organizations,
        // Set other fields if available
        organization: userInfo.organizations?.[0], // First organization as default
      });
    },

    // Login
    async login(loginForm: LoginData) {
      try {
        const res = await userLogin(loginForm);
        setToken(res.data.token || res.data.access_token);
      } catch (err) {
        clearToken();
        throw err;
      }
    },
    logoutCallBack() {
      const appStore = useAppStore();
      this.resetInfo();
      clearToken();
      removeRouteListener();
      appStore.clearServerMenu();
    },
    // Logout
    async logout() {
      try {
        await userLogout();
      } finally {
        this.logoutCallBack();
      }
    },
  },
});

export default useUserStore;
