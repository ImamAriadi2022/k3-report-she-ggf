export type IncidentType = 'KORBAN' | 'UNIT' | 'KORBAN_DAN_UNIT';

export type IncidentStatus = 'PENDING_APPROVAL' | 'APPROVED';

export type DamageSeverity = 'RINGAN' | 'SEDANG' | 'PARAH';

export type IncidentReporterType = 'EMPLOYEE' | 'GUEST';

export interface MapBoundaryPoint {
  lat: number;
  lng: number;
}

export interface IncidentMapDocument {
  id: string;
  fileName: string;
  url: string;
  createdAt?: string | null;
}

export interface IncidentMapIncident {
  id: string;
  incidentCode: string;
  incidentDate: string;
  latitude?: number | null;
  longitude?: number | null;
  incidentType: IncidentType;
  victimName?: string | null;
  unitName?: string | null;
  chronology?: string | null;
  damageLevel?: 'RINGAN' | 'SEDANG' | 'BERAT' | null;
  severity: DamageSeverity | 'TIDAK_TERCATAT';
  status: IncidentStatus;
  documents: IncidentMapDocument[];
}

export interface IncidentMapHotspot {
  id: string;
  areaCode: string;
  areaName: string;
  location: string;
  description?: string | null;
  latitude: number | null;
  longitude: number | null;
  boundary: MapBoundaryPoint[];
  isActive: boolean;
  totalIncidents: number;
  totalScore: number;
  maxSeverity: DamageSeverity | null;
  lastIncidentDate?: string | null;
  severityCounts: Record<DamageSeverity, number>;
  unclassifiedCount: number;
  incidents?: IncidentMapIncident[];
}

export interface IncidentMapSummary {
  totalIncidents: number;
  uniqueReporters: number;
  guestReports: number;
  topArea: {
    id: string;
    name: string;
    count: number;
  } | null;
}

export interface IncidentMapResponse {
  generatedAt: string;
  summary: IncidentMapSummary;
  areas: IncidentMapHotspot[];
  analytics?: IncidentCommandCenterAnalytics;
}

export interface IncidentCommandCenterAnalytics {
  overview: {
    totalIncidents: number;
    uniqueReporters: number;
    guestReports: number;
    pendingApproval: number;
    approved: number;
    criticalUnitDamage: number;
    overdueCapas: number;
    topArea: { name: string; count: number } | null;
  };
  trend: { date: string; total: number }[];
  rankings: {
    locations: { name: string; total: number }[];
    areas: { name: string; total: number }[];
    departments: { department: string; incidents: number; reporters: number }[];
    reporters: { name: string; total: number }[];
  };
  alerts: {
    criticalUnitDamage: number;
    pendingApproval: number;
    overdueCapas: number;
  };
  responseAging: {
    averageApprovalHours: number | null;
    approvalDurationSampleCount: number;
    averageResponseHours: number | null;
    averageInvestigationHours: number | null;
    slaComplianceRate: number | null;
    agingBuckets: { key: string; total: number }[];
  };
  repeatClusters: Record<
    'area' | 'category' | 'rootCause' | 'equipment',
    {
      name: string;
      total: number;
      latestDate: string | null;
      windows: Record<'30' | '90' | '180', number>;
    }[]
  >;
  actualUnitDamage: {
    RINGAN: number;
    SEDANG: number;
    BERAT: number;
    TIDAK_TERCATAT: number;
  };
  rootCause: {
    byType: { name: string; total: number }[];
    missingCount: number;
  };
  capa: {
    total: number;
    byStatus: Record<string, number>;
    overdue: number;
    revisionRequests: number;
    effectivenessRate: number | null;
    reopenedCount: number | null;
    overdueItems: {
      capaCode: string;
      incidentCode: string | null;
      description: string;
      dueDate: string | null;
      priority: 'HIGH' | 'MEDIUM' | 'LOW';
      status: string;
      assigneeName: string | null;
    }[];
  };
  exposure: {
    available: boolean;
    missingFields: string[];
  };
  supporting: {
    incidentTypes: { name: string; total: number }[];
    injuryParts: { name: string; total: number }[];
    equipment: { name: string; total: number }[];
    reporterTypes: { EMPLOYEE: number; GUEST: number };
    daysOfWeek: { dayOfWeek: number; total: number; label: string }[];
    shiftDataAvailable: boolean;
    incidentHourAvailable: boolean;
  };
  dataQuality: {
    pendingApproval: number;
    missingRootCause: number;
    missingDocumentation: number;
    missingInjuryDetails: number;
    investigationRevisionCount: number | null;
  };
  latest: {
    data: {
      id: string;
      incidentCode: string;
      incidentDate: string | null;
      areaName: string;
      location: string | null;
      incidentType: string;
      reporterName: string;
      reporterDepartment: string | null;
      reporterType: IncidentReporterType;
      status: IncidentStatus;
      damageLevel: string | null;
      updatedAt: string | null;
      capaStatuses: string[];
    }[];
    currentPage: number;
    lastPage: number;
    total: number;
    perPage: number;
  };
}

export type IncidentMapFrequency = 'ALL' | 'HIGH' | 'MEDIUM' | 'LOW';

export interface IncidentMapFilters {
  areaId?: string;
  status?: IncidentStatus | 'ALL';
  severity?: DamageSeverity | 'ALL';
  frequency?: IncidentMapFrequency;
  startDate?: string;
  endDate?: string;
  latestPage?: number;
}

export interface IncidentAnalyticsRecord {
  id: string;
  incidentCode: string;
  incidentDate: string;
  areaId: string;
  areaName: string;
  locationName: string;
  department: string;
  reporterName: string;
  reporterKey: string;
  reporterType: IncidentReporterType;
  incidentType: IncidentType;
  status: IncidentStatus;
  severity: DamageSeverity;
}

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

export interface IncidentDocumentation {
  id: string;
  fileName: string;
  url: string;
  uploadedById?: string | null;
  uploadedByName?: string | null;
  createdAt: string;
}

export interface Incident {
  id: string;
  incidentCode: string;
  incidentDate: string;
  reportedTo: string;
  areaId: string;
  areaName: string;
  departmentId?: string | null;
  departmentName?: string | null;
  k3RepId?: string | null;
  k3RepName?: string | null;
  areaLocation?: string | null;
  areaLatitude?: number | null;
  areaLongitude?: number | null;
  latitude?: number | null;
  longitude?: number | null;
  picName: string;
  picNik: string;
  incidentType: IncidentType;
  victimInfo?: VictimInfo;
  unitInfo?: UnitInfo;
  unit?: string | null;
  nopol?: string | null;
  status: IncidentStatus;
  reporterId: string;
  reporterName: string;
  reporterNik: string;
  reporterDepartment?: string | null;
  reporterType?: IncidentReporterType;
  causeType?: string;
  causeNotes?: string;
  approvedBy?: string;
  approvedAt?: string;
  victimDocs?: VictimDocuments;
  documents?: IncidentDocumentation[];
  createdAt: string;
}

export interface CreateIncidentInput {
  incidentDate: string;
  reportedTo: string;
  areaId: string;
  areaName: string;
  latitude?: number | null;
  longitude?: number | null;
  picName: string;
  picNik: string;
  incidentType: IncidentType;
  victimInfo?: VictimInfo;
  unitInfo?: UnitInfo;
  unit?: string | null;
  nopol?: string | null;
  departmentId?: string | null;
  k3RepId?: string | null;
  reporterId: string;
  reporterName: string;
  reporterNik: string;
}
