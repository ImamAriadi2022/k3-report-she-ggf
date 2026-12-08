import { formatDateKey } from '@/lib/number-generator';
import { getStorageItem, setStorageItem, STORAGE_KEYS } from '@/lib/storage';
import type { DailyReport, DailyReportInput } from '../types';

function generateDailyReportCode(existingCodes: string[], dateStr: string): string {
  const dateKey = formatDateKey(dateStr);
  const prefix = `DR/${dateKey}/`;

  const maxSeq = existingCodes
    .filter((code) => code.startsWith(prefix))
    .reduce((max, code) => {
      const seq = Number.parseInt(code.slice(prefix.length), 10);
      return Number.isNaN(seq) ? max : Math.max(max, seq);
    }, 0);

  return `${prefix}${String(maxSeq + 1).padStart(3, '0')}`;
}

function buildInitialSeed(): DailyReport[] {
  const yesterdayStr = '2026-12-07';
  const dateKey = formatDateKey(yesterdayStr);

  return [
    {
      id: 'dr-20261207-01',
      reportCode: `DR/${dateKey}/001`,
      reportDate: yesterdayStr,
      authorName: 'Imam Ariadi',
      authorNik: 'DEV-HSE',
      department: 'Software Engineer',
      shift: 'Non-Shift (08:00 - 17:00)',
      summary:
        'Pengembangan prototipe frontend Sistem HSE Terintegrasi Portal GGF Genesys (Fase 1–3), penambahan alur Landing Page & Lapor Tamu, dukungan Multi-Area K3 Rep, perbaikan konfigurasi Vercel, serta audit UX copywriting.',
      tasks: [
        {
          id: 'task-01',
          timeSlot: '13:10 - 13:35',
          activity:
            'Setup proyek Vite + React + TypeScript + Tailwind CSS, design tokens GGF Genesys (#0D683F), komponen UI murni, RBAC 5 peran, Auth split-screen, dan Role Switcher.',
          location: 'Workspace GGF Genesys',
          status: 'SELESAI',
        },
        {
          id: 'task-02',
          timeSlot: '13:35 - 14:00',
          activity:
            'Implementasi modul Master Area & K3 Rep, placeholder Laporan Inspeksi, Incident Management (Dynamic Form Korban/Unit, Approval K3, Dokumen HR Korban), dan modul CAPA (Dashboard Recharts, Board Kanban 5 status, Tugas Eksekutor + Upload Foto Bukti, dan Riwayat Aktivitas).',
          location: 'Workspace GGF Genesys',
          status: 'SELESAI',
        },
        {
          id: 'task-03',
          timeSlot: '14:00 - 14:20',
          activity:
            'Perbaikan konfigurasi tsconfig.json (hapus baseUrl deprecated) dan penambahan Landing Page, alur Lapor Tamu tanpa login (/lapor/tamu), serta halaman Unduh Aplikasi per peran (/download).',
          location: 'Workspace GGF Genesys',
          status: 'SELESAI',
        },
        {
          id: 'task-04',
          timeSlot: '14:20 - 14:45',
          activity:
            'Penyiapan deployment Vercel (vercel.json SPA rewrite, pembersihan cache tsconfig.tsbuildinfo, update vite.config.ts ESM) serta penambahan folder public/images/, favicon.svg, dan src/assets/.',
          location: 'Repository & Vercel',
          status: 'SELESAI',
        },
        {
          id: 'task-05',
          timeSlot: '15:15 - 15:35',
          activity:
            'Perbaikan layout full-width Data Korban pada detail insiden, pembaruan Master Area agar 1 K3 Rep dapat mengelola minimal 1 atau lebih area pabrik, dan audit menyeluruh UX copywriting di seluruh UI.',
          location: 'Workspace GGF Genesys',
          status: 'SELESAI',
        },
      ],
      issues:
        'Kendala cloning repository GitHub pada Vercel (izin GitHub App / token koneksi) saat proses deployment awal.',
      nextDayPlan:
        'Finalisasi deployment produksi Vercel, review alur end-to-end bersama tim HSE, dan persiapan integrasi REST API backend.',
      createdAt: '2026-12-07T17:00:00Z',
      updatedAt: '2026-12-07T17:00:00Z',
    },
  ];
}

export const dailyReportService = {
  getAll(): DailyReport[] {
    const stored = getStorageItem<DailyReport[] | null>(
      STORAGE_KEYS.DAILY_REPORTS,
      null
    );
    if (!stored) {
      const seeded = buildInitialSeed();
      setStorageItem(STORAGE_KEYS.DAILY_REPORTS, seeded);
      return seeded;
    }
    return stored;
  },

  create(input: DailyReportInput): DailyReport {
    const existing = this.getAll();
    const nowIso = new Date().toISOString();
    const newReport: DailyReport = {
      id: `dr-${Date.now()}`,
      reportCode: generateDailyReportCode(
        existing.map((r) => r.reportCode),
        input.reportDate
      ),
      ...input,
      createdAt: nowIso,
      updatedAt: nowIso,
    };
    setStorageItem(STORAGE_KEYS.DAILY_REPORTS, [newReport, ...existing]);
    return newReport;
  },

  update(id: string, input: DailyReportInput): DailyReport | null {
    const existing = this.getAll();
    let updated: DailyReport | null = null;
    const next = existing.map((item) => {
      if (item.id !== id) return item;
      updated = {
        ...item,
        ...input,
        updatedAt: new Date().toISOString(),
      };
      return updated;
    });
    setStorageItem(STORAGE_KEYS.DAILY_REPORTS, next);
    return updated;
  },

  remove(id: string): void {
    const existing = this.getAll();
    setStorageItem(
      STORAGE_KEYS.DAILY_REPORTS,
      existing.filter((item) => item.id !== id)
    );
  },
};
