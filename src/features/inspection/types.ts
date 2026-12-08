export type InspectionCategory =
  | 'SAFETY_PATROL'
  | 'APAR_HYDRANT'
  | 'AUDIT_5R';

export type ChecklistAnswer = 'AMAN' | 'TIDAK_AMAN' | 'NA';

export type InspectionStatus = 'SELESAI' | 'PERLU_TINDAK_LANJUT';

export interface InspectionCheckItem {
  id: string;
  question: string;
  answer: ChecklistAnswer;
  notes?: string;
}

export interface InspectionReport {
  id: string;
  inspectionCode: string;
  inspectionDate: string;
  category: InspectionCategory;
  areaId: string;
  areaName: string;
  inspectorName: string;
  inspectorNik: string;
  items: InspectionCheckItem[];
  summaryNotes: string;
  status: InspectionStatus;
  createdAt: string;
}

export interface CreateInspectionInput {
  inspectionDate: string;
  category: InspectionCategory;
  areaId: string;
  areaName: string;
  inspectorName: string;
  inspectorNik: string;
  items: InspectionCheckItem[];
  summaryNotes: string;
}

export const INSPECTION_CATEGORY_META: Record<
  InspectionCategory,
  {
    label: string;
    defaultQuestions: string[];
  }
> = {
  SAFETY_PATROL: {
    label: 'Safety Patrol Area Produksi',
    defaultQuestions: [
      'Seluruh operator menggunakan APD lengkap sesuai standar area',
      'Pelindung mesin (safety guarding) terpasang dan berfungsi baik',
      'Jalur pejalan kaki dan jalur forklift bebas hambatan',
      'Panel listrik dalam kondisi tertutup dan diberi tanda bahaya',
    ],
  },
  APAR_HYDRANT: {
    label: 'Inspeksi APAR & Hydrant',
    defaultQuestions: [
      'Pin pengaman dan segel APAR dalam kondisi utuh',
      'Jarum indikator tekanan berada di zona hijau',
      'Selang dan nozzle tidak retak atau tersumbat',
      'Akses menuju APAR/Hydrant tidak terhalang barang',
    ],
  },
  AUDIT_5R: {
    label: 'Audit 5R & Ergonomi Kerja',
    defaultQuestions: [
      'Area kerja bersih dari tumpahan oli, air, atau bahan licin',
      'Peralatan kerja tersimpan rapi pada tempatnya',
      'Pencahayaan dan ventilasi area kerja memadai',
      'Postur kerja dan ketinggian meja/alat sesuai ergonomi',
    ],
  },
};
