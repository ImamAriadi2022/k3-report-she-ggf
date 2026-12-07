import type { RoleType } from '@/lib/rbac';
import { formatDateKey } from '@/lib/number-generator';
import {
  clearHseStorage,
  getStorageItem,
  setStorageItem,
  STORAGE_KEYS,
} from '@/lib/storage';
import type { User } from '@/features/auth/types';
import type { MasterArea } from '@/features/master-area/types';
import type { Incident, VictimDocuments } from '@/features/incident/types';
import type { CapaItem, CapaLog } from '@/features/capa/types';

export const DEMO_USERS: Record<RoleType, User> = {
  PELAPOR: {
    id: 'usr-pelapor-01',
    nik: 'GGF-10421',
    name: 'Budi Santoso',
    email: 'budi.santoso@ggf.co.id',
    department: 'Produksi Canning',
    role: 'PELAPOR',
    avatarInitials: 'BS',
  },
  K3_SUPER: {
    id: 'usr-k3super-01',
    nik: 'GGF-00108',
    name: 'Hendra Wijaya',
    email: 'hendra.wijaya@ggf.co.id',
    department: 'Corporate HSE',
    role: 'K3_SUPER',
    avatarInitials: 'HW',
  },
  K3_REP: {
    id: 'usr-k3rep-01',
    nik: 'GGF-04512',
    name: 'Siti Rahmawati',
    email: 'siti.rahmawati@ggf.co.id',
    department: 'HSE Area Canning',
    role: 'K3_REP',
    avatarInitials: 'SR',
  },
  LEADER_DEPT: {
    id: 'usr-leader-01',
    nik: 'GGF-02219',
    name: 'Agus Prasetyo',
    email: 'agus.prasetyo@ggf.co.id',
    department: 'Engineering & Maintenance',
    role: 'LEADER_DEPT',
    avatarInitials: 'AP',
  },
  AKTOR_CAPA: {
    id: 'usr-aktor-01',
    nik: 'GGF-08834',
    name: 'Eko Kurniawan',
    email: 'eko.kurniawan@ggf.co.id',
    department: 'Engineering & Maintenance',
    role: 'AKTOR_CAPA',
    avatarInitials: 'EK',
  },
};

export const CAPA_ACTORS = [
  { id: 'usr-aktor-01', name: 'Eko Kurniawan', department: 'Engineering & Maintenance' },
  { id: 'usr-aktor-02', name: 'Rizky Ramadhan', department: 'Produksi Canning' },
  { id: 'usr-aktor-03', name: 'Dimas Saputra', department: 'Gudang & Logistik' },
];

export const DEPARTMENTS = [
  'Produksi Canning',
  'Engineering & Maintenance',
  'Gudang & Logistik',
  'Quality Control',
  'Plantation & WWTP',
];

export const CAUSE_TYPES = [
  'Unsafe Action (Tindakan Tidak Aman)',
  'Unsafe Condition (Kondisi Tidak Aman)',
  'Kegagalan Prosedur / SOP',
  'Kurangnya APD / Pelindung Mesin',
  'Faktor Lingkungan & Ergonomi',
];

const MOCK_EVIDENCE_SVG = `data:image/svg+xml;utf8,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="380" viewBox="0 0 640 380">
    <rect width="640" height="380" fill="#F1F5F9"/>
    <rect x="40" y="40" width="560" height="300" rx="16" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="2"/>
    <rect x="70" y="80" width="220" height="160" rx="12" fill="#ECFDF5" stroke="#0D683F" stroke-width="3"/>
    <path d="M120 165 L160 205 L240 120" fill="none" stroke="#0D683F" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>
    <text x="320" y="125" font-family="Arial, sans-serif" font-size="20" font-weight="bold" fill="#111827">Bukti Perbaikan Guarding Conveyor</text>
    <text x="320" y="158" font-family="Arial, sans-serif" font-size="14" fill="#475569">Safety cover baja &amp; sensor interlock terpasang</text>
    <text x="320" y="182" font-family="Arial, sans-serif" font-size="14" fill="#475569">Lokasi: Line 3 Pabrik Canning 1</text>
    <rect x="320" y="205" width="180" height="34" rx="8" fill="#0D683F"/>
    <text x="342" y="227" font-family="Arial, sans-serif" font-size="13" font-weight="bold" fill="#FFFFFF">VERIFIED PHOTO LOG</text>
    <text x="70" y="295" font-family="Arial, sans-serif" font-size="12" fill="#64748B">Diambil oleh: Eko Kurniawan (GGF-08834) • Timestamp: GGF Mobile HSE</text>
  </svg>`
)}`;

export function createMockVictimDocs(victimName: string, victimNik: string): VictimDocuments {
  return {
    ktpKorban: {
      nik: victimNik || 'GGF-10421',
      fullName: victimName || 'Budi Santoso',
      ktpNumber: '1871041508920004',
      address: 'Jl. Soekarno Hatta Km 12, Terbanggi Besar, Lampung Tengah',
      source: 'HRIS Data Karyawan (Read-Only)',
    },
    ktpSaksi: {
      nik: 'GGF-09311',
      fullName: 'Wahyu Hidayat',
      ktpNumber: '1871022103900002',
      department: 'Produksi Canning',
      source: 'HRIS Data Karyawan (Read-Only)',
    },
    slipGaji: {
      period: 'Desember 2026',
      employeeName: victimName || 'Budi Santoso',
      bpjsTkNumber: 'BPJS-TK-0092817412',
      baseSalaryLabel: 'Golongan III-B • Terverifikasi Payroll',
      source: 'HRIS Data Gaji (Read-Only)',
    },
    absensi3Hari: [
      {
        date: '2026-12-05',
        fromsysShift: 'Shift 1 (07:00 - 15:00)',
        fromsysStatus: 'Hadir Sesuai Jadwal',
        genesysCheckIn: '06:48 WIB',
        genesysCheckOut: '15:12 WIB',
      },
      {
        date: '2026-12-06',
        fromsysShift: 'Shift 1 (07:00 - 15:00)',
        fromsysStatus: 'Hadir Sesuai Jadwal',
        genesysCheckIn: '06:51 WIB',
        genesysCheckOut: '15:05 WIB',
      },
      {
        date: '2026-12-07',
        fromsysShift: 'Shift 1 (07:00 - 15:00)',
        fromsysStatus: 'Check-In Aktif (Hari Kejadian)',
        genesysCheckIn: '06:45 WIB',
        genesysCheckOut: '-',
      },
    ],
    mapsLocation: '-4.812451, 105.214820 (Pabrik Canning 1 - Line 3)',
    policeReportFileName: '',
  };
}

export const SEED_MASTER_AREAS: MasterArea[] = [
  {
    id: 'area-01',
    areaCode: 'AREA-CN1',
    areaName: 'Pabrik Canning 1',
    location: 'Gedung A - Lantai 1, Terbanggi Besar',
    k3RepName: 'Siti Rahmawati',
    k3RepNik: 'GGF-04512',
    k3RepEmail: 'siti.rahmawati@ggf.co.id',
    status: 'ACTIVE',
    updatedAt: '2026-12-01T08:00:00Z',
  },
  {
    id: 'area-05',
    areaCode: 'AREA-CN2',
    areaName: 'Pabrik Canning 2',
    location: 'Gedung B - Lantai 1, Terbanggi Besar',
    k3RepName: 'Siti Rahmawati',
    k3RepNik: 'GGF-04512',
    k3RepEmail: 'siti.rahmawati@ggf.co.id',
    status: 'ACTIVE',
    updatedAt: '2026-12-01T08:05:00Z',
  },
  {
    id: 'area-02',
    areaCode: 'AREA-LOG',
    areaName: 'Gudang Logistik & Forklift',
    location: 'Warehouse Utama Blok C',
    k3RepName: 'Dedi Mulyadi',
    k3RepNik: 'GGF-05104',
    k3RepEmail: 'dedi.mulyadi@ggf.co.id',
    status: 'ACTIVE',
    updatedAt: '2026-12-02T09:15:00Z',
  },
  {
    id: 'area-03',
    areaCode: 'AREA-ENG',
    areaName: 'Workshop Engineering & Boiler',
    location: 'Zona Utilitas Selatan',
    k3RepName: 'Ahmad Fauzi',
    k3RepNik: 'GGF-03890',
    k3RepEmail: 'ahmad.fauzi@ggf.co.id',
    status: 'ACTIVE',
    updatedAt: '2026-12-03T10:30:00Z',
  },
  {
    id: 'area-04',
    areaCode: 'AREA-WWT',
    areaName: 'Plant WWTP & Pengolahan Limbah',
    location: 'Area Barat Instalasi Air',
    k3RepName: 'Lestari Putri',
    k3RepNik: 'GGF-06210',
    k3RepEmail: 'lestari.putri@ggf.co.id',
    status: 'ACTIVE',
    updatedAt: '2026-12-04T11:00:00Z',
  },
];

function buildSeedIncidents(): Incident[] {
  const todayKey = formatDateKey();
  return [
    {
      id: 'inc-01',
      incidentCode: `INS/${todayKey}/001`,
      incidentDate: '2026-12-07',
      reportedTo: 'Supervisor Shift 1 & HSE',
      areaId: 'area-01',
      areaName: 'Pabrik Canning 1',
      picName: 'Siti Rahmawati',
      picNik: 'GGF-04512',
      incidentType: 'KORBAN',
      victimInfo: {
        victimName: 'Budi Santoso',
        victimNik: 'GGF-10421',
        injuryPart: 'Jari telunjuk tangan kanan (luka gores ringan)',
        victimNotes: 'Terjepit saat melakukan penyesuaian guide rail conveyor tanpa LOTO.',
      },
      status: 'PENDING_APPROVAL',
      reporterId: 'usr-pelapor-01',
      reporterName: 'Budi Santoso',
      reporterNik: 'GGF-10421',
      victimDocs: createMockVictimDocs('Budi Santoso', 'GGF-10421'),
      createdAt: '2026-12-07T08:30:00Z',
    },
    {
      id: 'inc-02',
      incidentCode: `INS/${todayKey}/002`,
      incidentDate: '2026-12-06',
      reportedTo: 'Kepala Gudang & K3 Rep',
      areaId: 'area-02',
      areaName: 'Gudang Logistik & Forklift',
      picName: 'Dedi Mulyadi',
      picNik: 'GGF-05104',
      incidentType: 'UNIT',
      unitInfo: {
        unitCode: 'FLT-GGF-09',
        unitName: 'Forklift Toyota 3 Ton #09',
        damageLevel: 'SEDANG',
        chronology:
          'Forklift menyenggol rak pallet sektor B3 saat mundur karena cermin cembung tikungan tertutup muatan.',
      },
      status: 'APPROVED',
      reporterId: 'usr-pelapor-01',
      reporterName: 'Budi Santoso',
      reporterNik: 'GGF-10421',
      causeType: 'Unsafe Condition (Kondisi Tidak Aman)',
      causeNotes: 'Cermin cembung blind-spot kusam dan marka jalur forklift pudar.',
      approvedBy: 'Siti Rahmawati',
      approvedAt: '2026-12-06T14:20:00Z',
      createdAt: '2026-12-06T11:10:00Z',
    },
    {
      id: 'inc-03',
      incidentCode: `INS/${todayKey}/003`,
      incidentDate: '2026-12-05',
      reportedTo: 'Shift Leader Engineering',
      areaId: 'area-03',
      areaName: 'Workshop Engineering & Boiler',
      picName: 'Ahmad Fauzi',
      picNik: 'GGF-03890',
      incidentType: 'KORBAN_DAN_UNIT',
      victimInfo: {
        victimName: 'Andi Pratama',
        victimNik: 'GGF-07741',
        injuryPart: 'Pergelangan kaki kiri terkilir',
        victimNotes: 'Terpeleset oli hidrolik yang bocor dari selang mesin press.',
      },
      unitInfo: {
        unitCode: 'PRS-ENG-04',
        unitName: 'Mesin Hydraulic Press #04',
        damageLevel: 'RINGAN',
        chronology:
          'Selang hidrolik tekanan tinggi mengalami rembesan pada fitting sambungan utama.',
      },
      status: 'APPROVED',
      reporterId: 'usr-k3rep-01',
      reporterName: 'Siti Rahmawati',
      reporterNik: 'GGF-04512',
      causeType: 'Kegagalan Prosedur / SOP',
      causeNotes: 'Inspeksi preventif selang hidrolik terlambat 2 minggu dari jadwal.',
      approvedBy: 'Hendra Wijaya',
      approvedAt: '2026-12-05T16:45:00Z',
      victimDocs: createMockVictimDocs('Andi Pratama', 'GGF-07741'),
      createdAt: '2026-12-05T09:50:00Z',
    },
  ];
}

function buildSeedCapas(): { capas: CapaItem[]; logs: CapaLog[] } {
  const todayKey = formatDateKey();
  const capas: CapaItem[] = [
    {
      id: 'capa-01',
      capaCode: `CAPA/${todayKey}/0001`,
      incidentId: 'inc-02',
      incidentCode: `INS/${todayKey}/002`,
      description: 'Penggantian cermin cembung blind-spot dan pengecatan ulang marka jalur forklift Gudang Blok C.',
      dueDate: '2026-12-14',
      department: 'Gudang & Logistik',
      priority: 'HIGH',
      status: 'OPEN',
      createdBy: 'Siti Rahmawati',
      createdAt: '2026-12-06T14:30:00Z',
      updatedAt: '2026-12-06T14:30:00Z',
    },
    {
      id: 'capa-02',
      capaCode: `CAPA/${todayKey}/0002`,
      incidentId: 'inc-03',
      incidentCode: `INS/${todayKey}/003`,
      description: 'Penggantian selang hidrolik Mesin Press #04 & pemasangan oil drip tray standar K3.',
      dueDate: '2026-12-10',
      department: 'Engineering & Maintenance',
      priority: 'HIGH',
      status: 'DELEGATED',
      createdBy: 'Hendra Wijaya',
      assigneeId: 'usr-aktor-01',
      assigneeName: 'Eko Kurniawan',
      delegatedBy: 'Agus Prasetyo',
      delegatedAt: '2026-12-06T08:15:00Z',
      createdAt: '2026-12-05T17:00:00Z',
      updatedAt: '2026-12-06T08:15:00Z',
    },
    {
      id: 'capa-03',
      capaCode: `CAPA/${todayKey}/0003`,
      incidentId: 'inc-03',
      incidentCode: `INS/${todayKey}/003`,
      description: 'Sosialisasi ulang SOP LOTO & penyediaan rambu lantai licin di Workshop Engineering.',
      dueDate: '2026-12-12',
      department: 'Engineering & Maintenance',
      priority: 'MEDIUM',
      status: 'IN_PROGRESS',
      createdBy: 'Hendra Wijaya',
      assigneeId: 'usr-aktor-01',
      assigneeName: 'Eko Kurniawan',
      delegatedBy: 'Agus Prasetyo',
      delegatedAt: '2026-12-06T08:20:00Z',
      createdAt: '2026-12-05T17:10:00Z',
      updatedAt: '2026-12-06T13:00:00Z',
    },
    {
      id: 'capa-04',
      capaCode: `CAPA/${todayKey}/0004`,
      incidentId: 'inc-02',
      incidentCode: `INS/${todayKey}/002`,
      description: 'Pemasangan safety guarding & sensor interlock pada Conveyor Line 3 Canning.',
      dueDate: '2026-12-09',
      department: 'Produksi Canning',
      priority: 'HIGH',
      status: 'NEED_VERIFICATION',
      createdBy: 'Siti Rahmawati',
      assigneeId: 'usr-aktor-01',
      assigneeName: 'Eko Kurniawan',
      delegatedBy: 'Agus Prasetyo',
      delegatedAt: '2026-12-05T10:00:00Z',
      evidencePhotoUrl: MOCK_EVIDENCE_SVG,
      evidenceFileName: 'guarding-conveyor-line3.jpg',
      evidenceNotes: 'Safety cover baja 3mm dan sensor interlock telah terpasang serta diuji coba.',
      submittedAt: '2026-12-07T09:15:00Z',
      createdAt: '2026-12-04T15:00:00Z',
      updatedAt: '2026-12-07T09:15:00Z',
    },
    {
      id: 'capa-05',
      capaCode: `CAPA/${todayKey}/0005`,
      incidentId: 'inc-02',
      incidentCode: `INS/${todayKey}/002`,
      description: 'Kalibrasi alarm mundur (reverse buzzer) pada seluruh unit forklift Warehouse C.',
      dueDate: '2026-12-08',
      department: 'Quality Control',
      priority: 'LOW',
      status: 'CLOSED',
      createdBy: 'Siti Rahmawati',
      assigneeId: 'usr-aktor-03',
      assigneeName: 'Dimas Saputra',
      delegatedBy: 'Agus Prasetyo',
      delegatedAt: '2026-12-04T09:00:00Z',
      evidencePhotoUrl: MOCK_EVIDENCE_SVG,
      evidenceFileName: 'kalibrasi-buzzer-forklift.jpg',
      evidenceNotes: 'Seluruh 6 unit forklift telah lulus uji desibel alarm mundur.',
      submittedAt: '2026-12-05T14:00:00Z',
      verifiedBy: 'Siti Rahmawati',
      verifiedAt: '2026-12-05T16:10:00Z',
      createdAt: '2026-12-03T11:20:00Z',
      updatedAt: '2026-12-05T16:10:00Z',
    },
  ];

  const logs: CapaLog[] = [
    {
      id: 'log-01',
      capaId: 'capa-01',
      capaCode: capas[0].capaCode,
      timestamp: '2026-12-06T14:30:00Z',
      actorName: 'Siti Rahmawati',
      actorRole: 'K3_REP',
      action: 'Membuat CAPA baru dari insiden',
      toStatus: 'OPEN',
      notes: 'Prioritas tinggi untuk jalur forklift Warehouse C.',
    },
    {
      id: 'log-02',
      capaId: 'capa-02',
      capaCode: capas[1].capaCode,
      timestamp: '2026-12-06T08:15:00Z',
      actorName: 'Agus Prasetyo',
      actorRole: 'LEADER_DEPT',
      action: 'Mendelegasikan tugas ke Eko Kurniawan',
      fromStatus: 'OPEN',
      toStatus: 'DELEGATED',
      notes: 'Mohon segera ganti selang hidrolik sebelum shift malam.',
    },
    {
      id: 'log-03',
      capaId: 'capa-03',
      capaCode: capas[2].capaCode,
      timestamp: '2026-12-06T13:00:00Z',
      actorName: 'Eko Kurniawan',
      actorRole: 'AKTOR_CAPA',
      action: 'Memulai pengerjaan tugas CAPA',
      fromStatus: 'DELEGATED',
      toStatus: 'IN_PROGRESS',
      notes: 'Penyiapan rambu dan materi briefing LOTO.',
    },
    {
      id: 'log-04',
      capaId: 'capa-04',
      capaCode: capas[3].capaCode,
      timestamp: '2026-12-07T09:15:00Z',
      actorName: 'Eko Kurniawan',
      actorRole: 'AKTOR_CAPA',
      action: 'Mengunggah foto bukti tindak lanjut',
      fromStatus: 'IN_PROGRESS',
      toStatus: 'NEED_VERIFICATION',
      notes: 'Safety cover baja 3mm dan sensor interlock telah terpasang.',
    },
    {
      id: 'log-05',
      capaId: 'capa-05',
      capaCode: capas[4].capaCode,
      timestamp: '2026-12-05T16:10:00Z',
      actorName: 'Siti Rahmawati',
      actorRole: 'K3_REP',
      action: 'Verifikasi foto bukti disetujui',
      fromStatus: 'NEED_VERIFICATION',
      toStatus: 'CLOSED',
      notes: 'Pekerjaan sesuai standar K3 GGF.',
    },
  ];

  return { capas, logs };
}

export function initializeSeedData(): void {
  const alreadySeeded = getStorageItem<boolean>(STORAGE_KEYS.SEEDED, false);
  if (alreadySeeded) return;

  const incidents = buildSeedIncidents();
  const { capas, logs } = buildSeedCapas();

  setStorageItem(STORAGE_KEYS.MASTER_AREAS, SEED_MASTER_AREAS);
  setStorageItem(STORAGE_KEYS.INCIDENTS, incidents);
  setStorageItem(STORAGE_KEYS.CAPAS, capas);
  setStorageItem(STORAGE_KEYS.CAPA_LOGS, logs);
  setStorageItem(STORAGE_KEYS.SEEDED, true);
}

export function resetSeedData(): void {
  clearHseStorage();
  initializeSeedData();
}
