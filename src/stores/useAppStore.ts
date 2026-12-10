import { create } from 'zustand';
import type { RoleType } from '@/lib/rbac';
import {
  getStorageItem,
  removeStorageItem,
  setStorageItem,
  STORAGE_KEYS,
} from '@/lib/storage';
import {
  api,
  getApiToken,
  setApiToken,
  setUnauthorizedHandler,
} from '@/lib/api';
import type { User } from '@/features/auth/types';

export type SidebarMode = 'INCIDENT' | 'CAPA';

export interface ToastMessage {
  id: number;
  message: string;
  type: 'success' | 'info' | 'warning' | 'error';
}

interface PersistedSession {
  user: User;
}

interface LoginResponse {
  token: string;
  tokenType: string;
  expiresAt: string;
  user: User;
}

const EMPTY_USER: User = {
  id: '',
  nik: '',
  name: '',
  email: '',
  department: '',
  role: 'EMPLOYEE',
  isActive: false,
  avatarInitials: '?',
};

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
  login: (email: string, password: string) => Promise<User>;
  logout: () => Promise<void>;
  refreshSession: () => Promise<void>;
  setSidebarMode: (mode: SidebarMode) => void;
  bumpDataVersion: () => void;
  showToast: (message: string, type?: ToastMessage['type']) => void;
  clearToast: () => void;
}

function normalizeStoredUser(user: User): User {
  // Kompatibilitas sesi lama sebelum role PELAPOR diganti menjadi EMPLOYEE.
  if ((user.role as string) === 'PELAPOR') {
    return { ...user, role: 'EMPLOYEE' };
  }
  return user;
}

const initialSession = getStorageItem<PersistedSession | null>(
  STORAGE_KEYS.AUTH_SESSION,
  null
);

const hasPersistedSession = Boolean(initialSession?.user && getApiToken());
const initialUser = hasPersistedSession
  ? normalizeStoredUser(initialSession!.user)
  : EMPTY_USER;
const initialRole = initialUser.role;

if (hasPersistedSession && initialUser !== initialSession!.user) {
  persistSession(initialUser);
}

function persistSession(user: User): void {
  setStorageItem<PersistedSession>(STORAGE_KEYS.AUTH_SESSION, { user });
}

function clearStoredSession(): void {
  setApiToken(null);
  removeStorageItem(STORAGE_KEYS.AUTH_SESSION);
}

export const useAppStore = create<AppState>((set) => ({
  isAuthenticated: hasPersistedSession,
  activeRole: initialRole,
  currentUser: initialUser,
  sidebarMode: getDefaultSidebarMode(initialRole),
  dataVersion: 0,
  toast: null,

  login: async (email, password) => {
    const response = await api.post<LoginResponse>(
      '/auth/login',
      { email, password, deviceName: 'web' },
      { auth: false }
    );

    setApiToken(response.token);
    persistSession(response.user);

    set((state) => ({
      isAuthenticated: true,
      activeRole: response.user.role,
      currentUser: response.user,
      sidebarMode: getDefaultSidebarMode(response.user.role),
      dataVersion: state.dataVersion + 1,
    }));

    return response.user;
  },

  logout: async () => {
    try {
      await api.post('/auth/logout');
    } catch {
      // Token mungkin sudah tidak valid; sesi lokal tetap dibersihkan.
    }

    clearStoredSession();

    set((state) => ({
      isAuthenticated: false,
      activeRole: 'EMPLOYEE',
      currentUser: EMPTY_USER,
      sidebarMode: 'INCIDENT',
      dataVersion: state.dataVersion + 1,
    }));
  },

  refreshSession: async () => {
    if (!getApiToken()) {
      return;
    }

    try {
      const user = await api.get<User>('/auth/me');
      persistSession(user);

      set((state) => ({
        isAuthenticated: true,
        activeRole: user.role,
        currentUser: user,
        sidebarMode: getDefaultSidebarMode(user.role),
        dataVersion: state.dataVersion + 1,
      }));
    } catch {
      // Error 401 sudah ditangani oleh handler global di bawah.
    }
  },

  setSidebarMode: (mode) => set({ sidebarMode: mode }),

  bumpDataVersion: () =>
    set((state) => ({ dataVersion: state.dataVersion + 1 })),

  showToast: (message, type = 'success') => {
    const id = Date.now();
    set({ toast: { id, message, type } });
    setTimeout(() => {
      set((state) => (state.toast?.id === id ? { toast: null } : state));
    }, 3500);
  },

  clearToast: () => set({ toast: null }),
}));

// Bersihkan sesi otomatis ketika API mengembalikan 401.
setUnauthorizedHandler(() => {
  clearStoredSession();
  const state = useAppStore.getState();
  useAppStore.setState({
    isAuthenticated: false,
    activeRole: 'EMPLOYEE',
    currentUser: EMPTY_USER,
    sidebarMode: 'INCIDENT',
    dataVersion: state.dataVersion + 1,
  });
});
