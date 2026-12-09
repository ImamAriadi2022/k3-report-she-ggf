export type RoleType =
  | 'PELAPOR'
  | 'K3_SUPER'
  | 'K3_REP'
  | 'LEADER_DEPT'
  | 'AKTOR_CAPA'
  | 'DEVELOPER';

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
  | 'EXECUTE_CAPA'
  | 'MANAGE_DOWNLOAD_FEATURES';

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
    label: 'Karyawan (Pelapor)',
    shortLabel: 'Pelapor',
    description: 'Melaporkan insiden dan memantau status laporan.',
    badgeColor: 'bg-sky-50 text-sky-700 border-sky-200',
    defaultRoute: '/dashboard',
  },
  K3_SUPER: {
    role: 'K3_SUPER',
    label: 'Admin HSE',
    shortLabel: 'Admin HSE',
    description: 'Akses penuh seluruh modul HSE dan master area.',
    badgeColor: 'bg-emerald-50 text-brand-primary border-emerald-200',
    defaultRoute: '/dashboard',
  },
  K3_REP: {
    role: 'K3_REP',
    label: 'K3 Rep (PIC Area)',
    shortLabel: 'K3 Rep',
    description: 'Persetujuan insiden, dokumen korban, dan verifikasi CAPA.',
    badgeColor: 'bg-amber-50 text-amber-700 border-amber-200',
    defaultRoute: '/dashboard',
  },
  LEADER_DEPT: {
    role: 'LEADER_DEPT',
    label: 'Leader Departemen',
    shortLabel: 'Leader Dept',
    description: 'Monitoring CAPA departemen dan delegasi tugas.',
    badgeColor: 'bg-purple-50 text-purple-700 border-purple-200',
    defaultRoute: '/dashboard',
  },
  AKTOR_CAPA: {
    role: 'AKTOR_CAPA',
    label: 'Eksekutor CAPA',
    shortLabel: 'Eksekutor',
    description: 'Mengerjakan tindak lanjut CAPA dan unggah bukti.',
    badgeColor: 'bg-orange-50 text-orange-700 border-orange-200',
    defaultRoute: '/dashboard',
  },
  DEVELOPER: {
    role: 'DEVELOPER',
    label: 'Developer',
    shortLabel: 'Developer',
    description: 'Mengelola daftar fitur Website dan Mobile pada halaman Unduh Aplikasi.',
    badgeColor: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    defaultRoute: '/developer/download-features',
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
  DEVELOPER: ['MANAGE_DOWNLOAD_FEATURES'],
};

export function hasPermission(role: RoleType | null, permission: Permission): boolean {
  if (!role) return false;
  return ROLE_PERMISSIONS[role]?.includes(permission) ?? false;
}

export function canAccessRoute(role: RoleType | null, allowedRoles: RoleType[]): boolean {
  if (!role) return false;
  return allowedRoles.includes(role);
}
