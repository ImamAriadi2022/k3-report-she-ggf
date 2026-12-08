import { formatDateKey, generateInspectionNumber } from '@/lib/number-generator';
import { getStorageItem, setStorageItem, STORAGE_KEYS } from '@/lib/storage';
import type { CreateInspectionInput, InspectionReport } from '../types';

function buildInitialSeed(): InspectionReport[] {
  const todayStr = new Date().toISOString().slice(0, 10);
  const dateKey = formatDateKey(todayStr);

  return [
    {
      id: 'insp-01',
      inspectionCode: `INSP/${dateKey}/001`,
      inspectionDate: todayStr,
      category: 'SAFETY_PATROL',
      areaId: 'area-01',
      areaName: 'Pabrik Canning 1',
      inspectorName: 'Siti Rahmawati',
      inspectorNik: 'GGF-04512',
      items: [
        {
          id: 'chk-1',
          question: 'Seluruh operator menggunakan APD lengkap sesuai standar area',
          answer: 'AMAN',
        },
        {
          id: 'chk-2',
          question: 'Pelindung mesin (safety guarding) terpasang dan berfungsi baik',
          answer: 'TIDAK_AMAN',
          notes: 'Penutup rantai conveyor Line 2 baut penguncinya longgar.',
        },
        {
          id: 'chk-3',
          question: 'Jalur pejalan kaki dan jalur forklift bebas hambatan',
          answer: 'AMAN',
        },
        {
          id: 'chk-4',
          question: 'Panel listrik dalam kondisi tertutup dan diberi tanda bahaya',
          answer: 'AMAN',
        },
      ],
      summaryNotes: 'Ditemukan 1 temuan safety guarding pada Line 2 yang perlu pengencangan.',
      status: 'PERLU_TINDAK_LANJUT',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'insp-02',
      inspectionCode: `INSP/${dateKey}/002`,
      inspectionDate: todayStr,
      category: 'APAR_HYDRANT',
      areaId: 'area-02',
      areaName: 'Gudang Logistik & Forklift',
      inspectorName: 'Dedi Mulyadi',
      inspectorNik: 'GGF-05104',
      items: [
        {
          id: 'chk-5',
          question: 'Pin pengaman dan segel APAR dalam kondisi utuh',
          answer: 'AMAN',
        },
        {
          id: 'chk-6',
          question: 'Jarum indikator tekanan berada di zona hijau',
          answer: 'AMAN',
        },
        {
          id: 'chk-7',
          question: 'Selang dan nozzle tidak retak atau tersumbat',
          answer: 'AMAN',
        },
        {
          id: 'chk-8',
          question: 'Akses menuju APAR/Hydrant tidak terhalang barang',
          answer: 'AMAN',
        },
      ],
      summaryNotes: 'Seluruh unit APAR di Warehouse Blok C dalam kondisi siap pakai.',
      status: 'SELESAI',
      createdAt: new Date().toISOString(),
    },
  ];
}

export const inspectionService = {
  getAll(): InspectionReport[] {
    const stored = getStorageItem<InspectionReport[] | null>(
      STORAGE_KEYS.INSPECTIONS,
      null
    );
    if (!stored) {
      const seeded = buildInitialSeed();
      setStorageItem(STORAGE_KEYS.INSPECTIONS, seeded);
      return seeded;
    }
    return stored;
  },

  create(input: CreateInspectionInput): InspectionReport {
    const existing = this.getAll();
    const inspectionCode = generateInspectionNumber(
      existing.map((i) => i.inspectionCode),
      input.inspectionDate
    );

    const hasUnsafe = input.items.some((item) => item.answer === 'TIDAK_AMAN');

    const newReport: InspectionReport = {
      id: `insp-${Date.now()}`,
      inspectionCode,
      ...input,
      status: hasUnsafe ? 'PERLU_TINDAK_LANJUT' : 'SELESAI',
      createdAt: new Date().toISOString(),
    };

    setStorageItem(STORAGE_KEYS.INSPECTIONS, [newReport, ...existing]);
    return newReport;
  },

  remove(id: string): void {
    const existing = this.getAll();
    setStorageItem(
      STORAGE_KEYS.INSPECTIONS,
      existing.filter((item) => item.id !== id)
    );
  },
};
