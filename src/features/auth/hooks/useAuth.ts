import { useAppStore } from '@/stores/useAppStore';

export function useAuth() {
  const isAuthenticated = useAppStore((s) => s.isAuthenticated);
  const activeRole = useAppStore((s) => s.activeRole);
  const currentUser = useAppStore((s) => s.currentUser);
  const login = useAppStore((s) => s.login);
  const logout = useAppStore((s) => s.logout);
  const refreshSession = useAppStore((s) => s.refreshSession);
  const showToast = useAppStore((s) => s.showToast);

  return {
    isAuthenticated,
    activeRole,
    currentUser,
    login,
    logout,
    refreshSession,
    showToast,
  };
}
