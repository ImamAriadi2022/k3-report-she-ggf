import { api } from '@/lib/api';
import type { RoleType } from '@/lib/rbac';
import type { User } from '@/features/auth/types';

export interface UserAccessUpdate {
  role: RoleType;
  isActive: boolean;
}

export const userManagementService = {
  list(): Promise<User[]> {
    return api.get<User[]>('/admin/users');
  },

  updateAccess(id: string, input: UserAccessUpdate): Promise<User> {
    return api.patch<User>(
      `/admin/users/${encodeURIComponent(id)}`,
      input
    );
  },
};
