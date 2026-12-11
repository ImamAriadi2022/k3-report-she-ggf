import { api } from '@/lib/api';
import type { RoleType } from '@/lib/rbac';
import type { User } from '@/features/auth/types';

export interface UserUpdateInput {
  name: string;
  email: string;
  role: RoleType;
  isActive: boolean;
  departmentId: string | null;
  businessUnit: string;
}

export const userManagementService = {
  list(): Promise<User[]> {
    return api.get<User[]>('/admin/users');
  },

  update(id: string, input: UserUpdateInput): Promise<User> {
    return api.patch<User>(
      `/admin/users/${encodeURIComponent(id)}`,
      input
    );
  },
};
