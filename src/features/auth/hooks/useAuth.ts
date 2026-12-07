import { useAppStore } from '@/stores/useAppStore';

export function useAuth() {
  const isAuthenticated = useAppStore((s) => s.isAuthenticated);
  const activeRole = useAppStore((s) => s.activeRole);
  const currentUser = useAppStore((s) => s.currentUser);
  const login = useAppStore((s) => s.login);
  const logout = useAppStore((s) => s.logout);
  const switchRole = useAppStore((s) => s.switchRole);
  const showToast = useAppStore((s) => s.showToast);

  return {
    isAuthenticated,
    activeRole,
    currentUser,
    login,
    logout,
    switchRole,
    showToast,
  };
}
