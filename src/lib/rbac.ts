export type RoleType =
  | 'PELAPOR'
  | 'K3_SUPER'
  | 'K3_REP'
  | 'LEADER_DEPT'
  | 'AKTOR_CAPA';

export type Permission =
  | 'VIEW_DASHBOARD'
  | 'MANAGE_MASTER_AREA'
  | 'VIEW_INSPECTION'
  | 'VIEW_INCIDENTS'
  | 'CREATE_INCIDENT'
  | 'APPROVE_INCIDENT'
  | 'CREATE_CAPA'
  | 'VIEW_CAPA_DASHBOARD'
  | 'VIEW_CAPA_KANBAN'
  | 'DELEGATE_CAPA'
  | 'VERIFY_CAPA'
  | 'VIEW_MY_CAPA_TASKS'
  | 'EXECUTE_CAPA';

export interface RoleMeta {
  role: RoleType;
  label: string;
  shortLabel: string;
  description: string;
  badgeColor: string;
  defaultRoute: string;
}

export const ROLE_METADATA: Record<RoleType, RoleMeta> = {
  PELAPOR: {
    role: 'PELAPOR',
    label: 'Pelapor (Karyawan)',
    shortLabel: 'Pelapor',
    description: 'Melaporkan insiden K3 dan memantau status laporannya sendiri.',
    badgeColor: 'bg-sky-50 text-sky-700 border-sky-200',
    defaultRoute: '/incident',
  },
  K3_SUPER: {
    role: 'K3_SUPER',
    label: 'K3 Super (Admin HSE)',
    shortLabel: 'K3 Super',
    description: 'Akses penuh seluruh modul termasuk Master Area & Role K3 Rep.',
    badgeColor: 'bg-emerald-50 text-brand-primary border-emerald-200',
    defaultRoute: '/dashboard',
  },
  K3_REP: {
    role: 'K3_REP',
    label: 'K3 Rep (PIC Area)',
    shortLabel: 'K3 Rep',
    description: 'Approval insiden, melengkapi dokumen korban, buat CAPA & verifikasi foto.',
    badgeColor: 'bg-amber-50 text-amber-700 border-amber-200',
    defaultRoute: '/incident',
  },
  LEADER_DEPT: {
    role: 'LEADER_DEPT',
    label: 'Leader Departemen',
    shortLabel: 'Leader Dept',
    description: 'Melihat dashboard CAPA dan mendelegasikan tugas ke Aktor CAPA.',
    badgeColor: 'bg-purple-50 text-purple-700 border-purple-200',
    defaultRoute: '/capa/kanban',
  },
  AKTOR_CAPA: {
    role: 'AKTOR_CAPA',
    label: 'Aktor CAPA (Eksekutor)',
    shortLabel: 'Aktor CAPA',
    description: 'Mengerjakan tugas CAPA yang didelegasikan & unggah foto bukti.',
    badgeColor: 'bg-orange-50 text-orange-700 border-orange-200',
    defaultRoute: '/capa/my-tasks',
  },
};

const ROLE_PERMISSIONS: Record<RoleType, Permission[]> = {
  PELAPOR: [
    'VIEW_DASHBOARD',
    'VIEW_INSPECTION',
    'VIEW_INCIDENTS',
    'CREATE_INCIDENT',
  ],
  K3_SUPER: [
    'VIEW_DASHBOARD',
    'MANAGE_MASTER_AREA',
    'VIEW_INSPECTION',
    'VIEW_INCIDENTS',
    'CREATE_INCIDENT',
    'APPROVE_INCIDENT',
    'CREATE_CAPA',
    'VIEW_CAPA_DASHBOARD',
    'VIEW_CAPA_KANBAN',
    'DELEGATE_CAPA',
    'VERIFY_CAPA',
    'VIEW_MY_CAPA_TASKS',
    'EXECUTE_CAPA',
  ],
  K3_REP: [
    'VIEW_DASHBOARD',
    'VIEW_INSPECTION',
    'VIEW_INCIDENTS',
    'CREATE_INCIDENT',
    'APPROVE_INCIDENT',
    'CREATE_CAPA',
    'VIEW_CAPA_DASHBOARD',
    'VIEW_CAPA_KANBAN',
    'VERIFY_CAPA',
  ],
  LEADER_DEPT: [
    'VIEW_DASHBOARD',
    'VIEW_INSPECTION',
    'VIEW_INCIDENTS',
    'VIEW_CAPA_DASHBOARD',
    'VIEW_CAPA_KANBAN',
    'DELEGATE_CAPA',
  ],
  AKTOR_CAPA: [
    'VIEW_DASHBOARD',
    'VIEW_MY_CAPA_TASKS',
    'EXECUTE_CAPA',
  ],
};

export function hasPermission(role: RoleType | null, permission: Permission): boolean {
  if (!role) return false;
  return ROLE_PERMISSIONS[role]?.includes(permission) ?? false;
}

export function canAccessRoute(role: RoleType | null, allowedRoles: RoleType[]): boolean {
  if (!role) return false;
  return allowedRoles.includes(role);
}
