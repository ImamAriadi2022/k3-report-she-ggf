export type IncidentType = 'KORBAN' | 'UNIT' | 'KORBAN_DAN_UNIT';

export type IncidentStatus = 'PENDING_APPROVAL' | 'APPROVED';

export interface VictimInfo {
  victimName: string;
  victimNik: string;
  injuryPart: string;
  victimNotes: string;
}

export interface UnitInfo {
  unitCode: string;
  unitName: string;
  damageLevel: 'RINGAN' | 'SEDANG' | 'BERAT';
  chronology: string;
}

export interface AttendanceRecord {
  date: string;
  fromsysShift: string;
  fromsysStatus: string;
  genesysCheckIn: string;
  genesysCheckOut: string;
}

export interface VictimDocuments {
  ktpKorban: {
    nik: string;
    fullName: string;
    ktpNumber: string;
    address: string;
    source: string;
  };
  ktpSaksi: {
    nik: string;
    fullName: string;
    ktpNumber: string;
    department: string;
    source: string;
  };
  slipGaji: {
    period: string;
    employeeName: string;
    bpjsTkNumber: string;
    baseSalaryLabel: string;
    source: string;
  };
  absensi3Hari: AttendanceRecord[];
  mapsLocation: string;
  policeReportFileName?: string;
  policeReportUploadedAt?: string;
}

export interface Incident {
  id: string;
  incidentCode: string;
  incidentDate: string;
  reportedTo: string;
  areaId: string;
  areaName: string;
  picName: string;
  picNik: string;
  incidentType: IncidentType;
  victimInfo?: VictimInfo;
  unitInfo?: UnitInfo;
  status: IncidentStatus;
  reporterId: string;
  reporterName: string;
  reporterNik: string;
  causeType?: string;
  causeNotes?: string;
  approvedBy?: string;
  approvedAt?: string;
  victimDocs?: VictimDocuments;
  createdAt: string;
}

export interface CreateIncidentInput {
  incidentDate: string;
  reportedTo: string;
  areaId: string;
  areaName: string;
  picName: string;
  picNik: string;
  incidentType: IncidentType;
  victimInfo?: VictimInfo;
  unitInfo?: UnitInfo;
  reporterId: string;
  reporterName: string;
  reporterNik: string;
}
