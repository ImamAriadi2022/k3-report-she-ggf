export type RoleType =
  | 'EMPLOYEE'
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
  | 'MANAGE_DOWNLOAD_FEATURES'
  | 'MANAGE_AREA_MAP';

export interface RoleMeta {
  role: RoleType;
  label: string;
  shortLabel: string;
  description: string;
  badgeColor: string;
  defaultRoute: string;
}

export const ROLE_METADATA: Record<RoleType, RoleMeta> = {
  EMPLOYEE: {
    role: 'EMPLOYEE',
    label: 'Employee',
    shortLabel: 'Employee',
    description:
      'Karyawan yang dapat melaporkan insiden dan memantau riwayat laporannya sendiri.',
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
    description:
      'Persetujuan insiden di area kelolaan, dokumen korban, verifikasi CAPA, dan pelaporan insiden.',
    badgeColor: 'bg-amber-50 text-amber-700 border-amber-200',
    defaultRoute: '/dashboard',
  },
  LEADER_DEPT: {
    role: 'LEADER_DEPT',
    label: 'Leader Departemen',
    shortLabel: 'Leader Dept',
    description:
      'Monitoring CAPA departemen, delegasi tugas, dan pelaporan insiden pribadi.',
    badgeColor: 'bg-purple-50 text-purple-700 border-purple-200',
    defaultRoute: '/dashboard',
  },
  AKTOR_CAPA: {
    role: 'AKTOR_CAPA',
    label: 'Eksekutor CAPA',
    shortLabel: 'Eksekutor',
    description:
      'Mengerjakan tindak lanjut CAPA, unggah bukti, dan pelaporan insiden pribadi.',
    badgeColor: 'bg-orange-50 text-orange-700 border-orange-200',
    defaultRoute: '/dashboard',
  },
  DEVELOPER: {
    role: 'DEVELOPER',
    label: 'Developer',
    shortLabel: 'Developer',
    description: 'Mengelola koordinat peta area dan daftar fitur Website dan Mobile.',
    badgeColor: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    defaultRoute: '/developer/download-features',
  },
};

const ROLE_PERMISSIONS: Record<RoleType, Permission[]> = {
  EMPLOYEE: [
    'VIEW_DASHBOARD',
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
    'CREATE_INCIDENT',
    'VIEW_CAPA_DASHBOARD',
    'VIEW_CAPA_KANBAN',
    'DELEGATE_CAPA',
  ],
  AKTOR_CAPA: [
    'VIEW_DASHBOARD',
    'VIEW_INCIDENTS',
    'CREATE_INCIDENT',
    'VIEW_MY_CAPA_TASKS',
    'EXECUTE_CAPA',
  ],
  DEVELOPER: ['MANAGE_DOWNLOAD_FEATURES', 'MANAGE_AREA_MAP'],
};

export function hasPermission(role: RoleType | null, permission: Permission): boolean {
  if (!role) return false;
  return ROLE_PERMISSIONS[role]?.includes(permission) ?? false;
}

export function canAccessRoute(role: RoleType | null, allowedRoles: RoleType[]): boolean {
  if (!role) return false;
  return allowedRoles.includes(role);
}

/**
 * Role yang hanya boleh melihat laporan insiden miliknya sendiri.
 * K3_SUPER melihat semua laporan; K3_REP melihat area kelolaannya.
 */
export function isSelfOnlyIncidentRole(role: RoleType | null): boolean {
  return (
    role === 'EMPLOYEE' ||
    role === 'LEADER_DEPT' ||
    role === 'AKTOR_CAPA'
  );
}
