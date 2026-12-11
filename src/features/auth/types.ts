import type { RoleType } from '@/lib/rbac';

export type { RoleType };

export interface User {
  id: string;
  nik: string;
  name: string;
  email: string;
  departmentId?: string | null;
  department: string;
  businessUnit?: string;
  role: RoleType;
  isActive: boolean;
  avatarInitials: string;
}
