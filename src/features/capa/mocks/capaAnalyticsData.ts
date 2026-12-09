import type { CapaPriority, CapaStatus } from '../types';

export interface CapaAnalyticsRecord {
  id: string;
  capaCode: string;
  areaId: string;
  areaName: string;
  picName: string;
  department: string;
  status: CapaStatus;
  priority: CapaPriority;
  dueDate: string;
  createdAt: string;
  closedAt?: string;
  description: string;
  hasRevision: boolean;
}

/** Tanggal acuan data demo agar status Overdue konsisten. */
export const CAPA_ANALYTICS_TODAY = '2026-12-09';

interface CapaAreaCatalog {
  id: string;
  name: string;
  picName: string;
  department: string;
}

const CAPA_AREAS: CapaAreaCatalog[] = [
  {
    id: 'area-01',
    name: 'Pabrik Canning 1',
    picName: 'Siti Rahmawati',
    department: 'Produksi Canning',
  },
  {
    id: 'area-05',
    name: 'Pabrik Canning 2',
    picName: 'Siti Rahmawati',
    department: 'Produksi Canning',
  },
  {
    id: 'area-02',
    name: 'Gudang Logistik & Forklift',
    picName: 'Dedi Mulyadi',
    department: 'Gudang & Logistik',
  },
  {
    id: 'area-03',
    name: 'Workshop Engineering & Boiler',
    picName: 'Ahmad Fauzi',
    department: 'Engineering & Maintenance',
  },
  {
    id: 'area-04',
    name: 'Plant WWTP & Pengolahan Limbah',
    picName: 'Lestari Putri',
    department: 'Plantation & WWTP',
  },
];

const DESCRIPTIONS = [
  'Pemasangan safety guarding dan sensor interlock pada conveyor produksi.',
  'Penggantian selang hidrolik mesin press dan pemasangan oil drip tray.',
  'Pengecatan ulang marka jalur forklift serta pemasangan cermin blind-spot.',
  'Sosialisasi ulang SOP LOTO kepada operator shift produksi.',
  'Perbaikan pencahayaan area kerja dan penambahan rambu peringatan.',
  'Kalibrasi alarm mundur dan pemeriksaan sistem rem forklift.',
  'Pembuatan saluran drainase untuk mencegah genangan di area kerja.',
  'Penggantian bearing conveyor yang aus dan pengecekan vibrasi rutin.',
  'Pemasangan pagar pengaman pada area kolam sedimentasi WWTP.',
  'Penyediaan APD tambahan dan refreshment training ergonomi kerja.',
  'Perbaikan panel listrik dan pemasangan label bahaya tegangan tinggi.',
  'Inspeksi berkala APAR, hydrant, dan jalur evakuasi area pabrik.',
];

const STATUS_POOL: CapaStatus[] = [
  'CLOSED',
  'CLOSED',
  'CLOSED',
  'CLOSED',
  'CLOSED',
  'CLOSED',
  'IN_PROGRESS',
  'IN_PROGRESS',
  'DELEGATED',
  'OPEN',
  'NEED_VERIFICATION',
  'NEED_VERIFICATION',
];

const PRIORITIES: CapaPriority[] = ['HIGH', 'HIGH', 'MEDIUM', 'MEDIUM', 'LOW'];

function createRecords(): CapaAnalyticsRecord[] {
  let seed = 9122026;
  const rand = () => {
    seed = (Math.imul(seed, 1103515245) + 12345) >>> 0;
    return seed / 4294967296;
  };

  const records: CapaAnalyticsRecord[] = [];

  for (let index = 0; index < 38; index += 1) {
    const area = CAPA_AREAS[Math.floor(rand() * CAPA_AREAS.length)];
    const status = STATUS_POOL[Math.floor(rand() * STATUS_POOL.length)];

    const createdOffset = Math.floor(rand() * 70);
    const createdDate = new Date(
      Date.UTC(2026, 11, 9) - createdOffset * 86_400_000
    );
    const createdAt = createdDate.toISOString().slice(0, 10);

    // Sebagian CAPA aktif sengaja dibuat melewati tenggat agar tabel prioritas terisi.
    const isOverdue = status !== 'CLOSED' && rand() < 0.42;
    const dueOffset = isOverdue
      ? -(1 + Math.floor(rand() * 18))
      : 3 + Math.floor(rand() * 20);
    const dueDate = new Date(
      Date.UTC(2026, 11, 9) + dueOffset * 86_400_000
    )
      .toISOString()
      .slice(0, 10);

    let closedAt: string | undefined;
    if (status === 'CLOSED') {
      const completionDays = 3 + Math.floor(rand() * 16);
      closedAt = new Date(
        createdDate.getTime() + completionDays * 86_400_000
      )
        .toISOString()
        .slice(0, 10);
    }

    records.push({
      id: `demo-capa-${String(index + 1).padStart(2, '0')}`,
      capaCode: `CAPA/2026${String(10 + Math.floor(rand() * 3)).padStart(
        2,
        '0'
      )}/${String(index + 1).padStart(4, '0')}`,
      areaId: area.id,
      areaName: area.name,
      picName: area.picName,
      department: area.department,
      status,
      priority: PRIORITIES[Math.floor(rand() * PRIORITIES.length)],
      dueDate,
      createdAt,
      closedAt,
      description: DESCRIPTIONS[index % DESCRIPTIONS.length],
      hasRevision: status !== 'CLOSED' && rand() < 0.12,
    });
  }

  return records.sort((a, b) => b.dueDate.localeCompare(a.dueDate));
}

export const CAPA_ANALYTICS: CapaAnalyticsRecord[] = createRecords();

export const CAPA_ANALYTICS_AREAS = CAPA_AREAS.map((area) => ({
  id: area.id,
  name: area.name,
  picName: area.picName,
}));

export const CAPA_STATUS_META: Record<
  CapaStatus,
  { label: string; color: string }
> = {
  OPEN: { label: 'Open', color: '#0EA5E9' },
  DELEGATED: { label: 'Delegated', color: '#A855F7' },
  IN_PROGRESS: { label: 'In Progress', color: '#F59E0B' },
  NEED_VERIFICATION: { label: 'Waiting Verification', color: '#F97316' },
  CLOSED: { label: 'Closed', color: '#0D683F' },
};

export function isCapaOverdue(
  record: Pick<CapaAnalyticsRecord, 'status' | 'dueDate'>,
  today = CAPA_ANALYTICS_TODAY
): boolean {
  return record.status !== 'CLOSED' && record.dueDate < today;
}
