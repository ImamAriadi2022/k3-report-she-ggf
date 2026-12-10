import type { RoleType } from '@/lib/rbac';

export type { RoleType };

export interface User {
  id: string;
  nik: string;
  name: string;
  email: string;
  department: string;
  role: RoleType;
  isActive: boolean;
  avatarInitials: string;
}
