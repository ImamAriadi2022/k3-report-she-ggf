import { create } from 'zustand';
import type { RoleType } from '@/lib/rbac';
import { getStorageItem, removeStorageItem, setStorageItem, STORAGE_KEYS } from '@/lib/storage';
import { DEMO_USERS, initializeSeedData, resetSeedData } from '@/mocks/seedData';
import type { User } from '@/features/auth/types';

export type SidebarMode = 'INCIDENT' | 'CAPA';

export interface ToastMessage {
  id: number;
  message: string;
  type: 'success' | 'info' | 'warning' | 'error';
}

interface PersistedSession {
  isAuthenticated: boolean;
  activeRole: RoleType;
}

function getDefaultSidebarMode(role: RoleType): SidebarMode {
  return role === 'AKTOR_CAPA' || role === 'LEADER_DEPT' ? 'CAPA' : 'INCIDENT';
}

interface AppState {
  isAuthenticated: boolean;
  activeRole: RoleType;
  currentUser: User;
  sidebarMode: SidebarMode;
  dataVersion: number;
  toast: ToastMessage | null;
  login: (role: RoleType) => void;
  logout: () => void;
  switchRole: (role: RoleType) => void;
  setSidebarMode: (mode: SidebarMode) => void;
  bumpDataVersion: () => void;
  resetDemoData: () => void;
  showToast: (message: string, type?: ToastMessage['type']) => void;
  clearToast: () => void;
}

initializeSeedData();

const initialSession = getStorageItem<PersistedSession | null>(
  STORAGE_KEYS.AUTH_SESSION,
  null
);

const defaultRole: RoleType = initialSession?.activeRole ?? 'K3_SUPER';

export const useAppStore = create<AppState>((set) => ({
  isAuthenticated: initialSession?.isAuthenticated ?? false,
  activeRole: defaultRole,
  currentUser: DEMO_USERS[defaultRole],
  sidebarMode: getDefaultSidebarMode(defaultRole),
  dataVersion: 0,
  toast: null,

  login: (role) => {
    setStorageItem<PersistedSession>(STORAGE_KEYS.AUTH_SESSION, {
      isAuthenticated: true,
      activeRole: role,
    });
    set({
      isAuthenticated: true,
      activeRole: role,
      currentUser: DEMO_USERS[role],
      sidebarMode: getDefaultSidebarMode(role),
    });
  },

  logout: () => {
    removeStorageItem(STORAGE_KEYS.AUTH_SESSION);
    set({
      isAuthenticated: false,
    });
  },

  switchRole: (role) => {
    setStorageItem<PersistedSession>(STORAGE_KEYS.AUTH_SESSION, {
      isAuthenticated: true,
      activeRole: role,
    });
    set((state) => ({
      isAuthenticated: true,
      activeRole: role,
      currentUser: DEMO_USERS[role],
      sidebarMode: getDefaultSidebarMode(role),
      dataVersion: state.dataVersion + 1,
    }));
  },

  setSidebarMode: (mode) => set({ sidebarMode: mode }),

  bumpDataVersion: () =>
    set((state) => ({ dataVersion: state.dataVersion + 1 })),

  resetDemoData: () => {
    resetSeedData();
    set((state) => ({
      dataVersion: state.dataVersion + 1,
    }));
  },

  showToast: (message, type = 'success') => {
    const id = Date.now();
    set({ toast: { id, message, type } });
    setTimeout(() => {
      set((state) => (state.toast?.id === id ? { toast: null } : state));
    }, 3500);
  },

  clearToast: () => set({ toast: null }),
}));
