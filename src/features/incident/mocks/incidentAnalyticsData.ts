import type { IncidentStatus, IncidentType } from '../types';

export type DamageSeverity = 'RINGAN' | 'SEDANG' | 'PARAH';

export interface IncidentAnalyticsRecord {
  id: string;
  incidentCode: string;
  incidentDate: string;
  areaId: string;
  areaName: string;
  locationName: string;
  department: string;
  reporterName: string;
  reporterType: 'EMPLOYEE' | 'GUEST';
  incidentType: IncidentType;
  status: IncidentStatus;
  severity: DamageSeverity;
  lat: number;
  lng: number;
  description: string;
}

/**
 * Tanggal acuan data demo analitik. Dipakai agar filter tanggal dan
 * perhitungan hotspot tetap deterministik sebelum endpoint analitik tersedia.
 */
export const INCIDENT_ANALYTICS_TODAY = '2026-12-09';

interface AreaLocation {
  name: string;
  lat: number;
  lng: number;
}

interface AreaCatalog {
  id: string;
  name: string;
  locations: AreaLocation[];
}

const AREA_CATALOG: AreaCatalog[] = [
  {
    id: 'area-01',
    name: 'Pabrik Canning 1',
    locations: [
      { name: 'Line 1 - Seamer', lat: -4.8118, lng: 105.2139 },
      { name: 'Line 3 - Conveyor', lat: -4.8124, lng: 105.2151 },
      { name: 'Area Palletizing', lat: -4.8131, lng: 105.2142 },
      { name: 'Gudang Bahan Baku', lat: -4.8109, lng: 105.2163 },
    ],
  },
  {
    id: 'area-05',
    name: 'Pabrik Canning 2',
    locations: [
      { name: 'Line 2 - Filler', lat: -4.8156, lng: 105.2178 },
      { name: 'Area Sterilisasi', lat: -4.8161, lng: 105.2187 },
      { name: 'Loading Dock Canning 2', lat: -4.8148, lng: 105.2191 },
    ],
  },
  {
    id: 'area-02',
    name: 'Gudang Logistik & Forklift',
    locations: [
      { name: 'Warehouse Blok A', lat: -4.8087, lng: 105.2202 },
      { name: 'Warehouse Blok C', lat: -4.8079, lng: 105.2214 },
      { name: 'Jalur Forklift Sektor B3', lat: -4.8093, lng: 105.2208 },
      { name: 'Area Bongkar Muat', lat: -4.8071, lng: 105.2196 },
    ],
  },
  {
    id: 'area-03',
    name: 'Workshop Engineering & Boiler',
    locations: [
      { name: 'Workshop Mesin Press', lat: -4.8182, lng: 105.2117 },
      { name: 'Ruang Boiler', lat: -4.8191, lng: 105.2109 },
      { name: 'Area Pengelasan', lat: -4.8175, lng: 105.2124 },
    ],
  },
  {
    id: 'area-04',
    name: 'Plant WWTP & Pengolahan Limbah',
    locations: [
      { name: 'Instalasi Aerasi', lat: -4.8214, lng: 105.2058 },
      { name: 'Ruang Pompa Kimia', lat: -4.8221, lng: 105.2067 },
      { name: 'Kolam Sedimentasi', lat: -4.8207, lng: 105.2049 },
    ],
  },
];

const EMPLOYEE_REPORTERS = [
  { name: 'Budi Santoso', department: 'Produksi Canning' },
  { name: 'Andi Pratama', department: 'Produksi Canning' },
  { name: 'Rina Marlina', department: 'Quality Control' },
  { name: 'Wahyu Hidayat', department: 'Gudang & Logistik' },
  { name: 'Joko Susilo', department: 'Engineering & Maintenance' },
  { name: 'Lestari Putri', department: 'Plantation & WWTP' },
  { name: 'Fajar Nugroho', department: 'Produksi Canning' },
  { name: 'Siti Rahmawati', department: 'HSE Area Canning' },
  { name: 'Dedi Mulyadi', department: 'Gudang & Logistik' },
  { name: 'Ahmad Fauzi', department: 'Engineering & Maintenance' },
  { name: 'Nur Aisyah', department: 'Quality Control' },
  { name: 'Rizky Ramadhan', department: 'Produksi Canning' },
];

const GUEST_REPORTERS = [
  'Tamu PT Sinar Jaya',
  'Kontraktor CV Mitra Teknik',
  'Driver Eksternal',
  'Auditor Tamu',
  'Pengunjung Dinas',
];

const DESCRIPTIONS: Record<IncidentType, string[]> = {
  KORBAN: [
    'Karyawan tergores komponen mesin saat penyesuaian guide rail.',
    'Terpeleset di area lantai licin dekat jalur produksi.',
    'Tertusuk paku pada palet kayu saat bongkar material.',
    'Tersandung kabel listrik yang melintang di jalur pejalan kaki.',
  ],
  UNIT: [
    'Forklift menyenggol rak pallet saat bermanuver di tikungan.',
    'Bearing conveyor aus dan menimbulkan getaran berlebih.',
    'Kebocoran oli hidrolik pada fitting mesin press.',
    'Panel listrik mengalami panas berlebih dan berhenti beroperasi.',
  ],
  KORBAN_DAN_UNIT: [
    'Operator terluka ringan saat mesin press mengeluarkan asap.',
    'Unit conveyor berhenti mendadak dan menyebabkan pekerja terjatuh.',
    'Kebocoran steam boiler disertai pekerja terkena uap panas.',
    'Forklift tergelincir dan menyerempet operator gudang.',
  ],
};

function createRecords(): IncidentAnalyticsRecord[] {
  let seed = 17122026;
  const rand = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  const baseTimestamp = Date.UTC(2026, 11, 9);
  const perDayCounter: Record<string, number> = {};
  const records: IncidentAnalyticsRecord[] = [];

  for (let index = 0; index < 54; index += 1) {
    const dayOffset = Math.floor(rand() * 84);
    const date = new Date(baseTimestamp - dayOffset * 86_400_000);
    const dateKey = date.toISOString().slice(0, 10);

    const area = AREA_CATALOG[Math.floor(rand() * AREA_CATALOG.length)];
    const location =
      area.locations[Math.floor(rand() * area.locations.length)];

    const isGuest = rand() < 0.17;
    const employeeReporter =
      EMPLOYEE_REPORTERS[Math.floor(rand() * EMPLOYEE_REPORTERS.length)];
    const guestReporter =
      GUEST_REPORTERS[Math.floor(rand() * GUEST_REPORTERS.length)];

    const typeRoll = rand();
    const incidentType: IncidentType =
      typeRoll < 0.5 ? 'KORBAN' : typeRoll < 0.85 ? 'UNIT' : 'KORBAN_DAN_UNIT';

    const severityRoll = rand();
    const severity: DamageSeverity =
      severityRoll < 0.45
        ? 'RINGAN'
        : severityRoll < 0.82
        ? 'SEDANG'
        : 'PARAH';

    const status: IncidentStatus =
      rand() < 0.68 ? 'APPROVED' : 'PENDING_APPROVAL';

    const descriptions = DESCRIPTIONS[incidentType];
    const description =
      descriptions[Math.floor(rand() * descriptions.length)];

    const sequence = (perDayCounter[dateKey] ?? 0) + 1;
    perDayCounter[dateKey] = sequence;

    records.push({
      id: `demo-inc-${String(index + 1).padStart(2, '0')}`,
      incidentCode: `INS/${dateKey.replace(/-/g, '')}/${String(sequence).padStart(
        3,
        '0'
      )}`,
      incidentDate: dateKey,
      areaId: area.id,
      areaName: area.name,
      locationName: location.name,
      department: isGuest ? 'Tamu / Non-Karyawan' : employeeReporter.department,
      reporterName: isGuest ? guestReporter : employeeReporter.name,
      reporterType: isGuest ? 'GUEST' : 'EMPLOYEE',
      incidentType,
      status,
      severity,
      lat: location.lat + (rand() - 0.5) * 0.0006,
      lng: location.lng + (rand() - 0.5) * 0.0006,
      description,
    });
  }

  return records.sort((a, b) =>
    b.incidentDate.localeCompare(a.incidentDate)
  );
}

export const INCIDENT_ANALYTICS: IncidentAnalyticsRecord[] = createRecords();

export const INCIDENT_ANALYTICS_AREAS = AREA_CATALOG.map((area) => ({
  id: area.id,
  name: area.name,
}));

export const SEVERITY_META: Record<
  DamageSeverity,
  { label: string; color: string; badgeClass: string }
> = {
  RINGAN: {
    label: 'Ringan',
    color: '#10B981',
    badgeClass: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  },
  SEDANG: {
    label: 'Sedang',
    color: '#F59E0B',
    badgeClass: 'border-amber-200 bg-amber-50 text-amber-700',
  },
  PARAH: {
    label: 'Parah',
    color: '#DC2626',
    badgeClass: 'border-red-200 bg-red-50 text-red-700',
  },
};
