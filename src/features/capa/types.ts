export type CapaStatus =
  | 'OPEN'
  | 'DELEGATED'
  | 'IN_PROGRESS'
  | 'NEED_VERIFICATION'
  | 'CLOSED';

export type CapaPriority = 'HIGH' | 'MEDIUM' | 'LOW';

export interface CapaItem {
  id: string;
  capaCode: string;
  incidentId: string;
  incidentCode: string;
  description: string;
  dueDate: string;
  department: string;
  priority: CapaPriority;
  status: CapaStatus;
  createdBy: string;
  assigneeId?: string;
  assigneeName?: string;
  delegatedBy?: string;
  delegatedAt?: string;
  evidencePhotoUrl?: string;
  evidenceFileName?: string;
  evidenceNotes?: string;
  submittedAt?: string;
  verifiedBy?: string;
  verifiedAt?: string;
  revisionNote?: string;
  createdAt: string;
  updatedAt: string;
  logs?: CapaLog[];
}

export interface CapaLog {
  id: string;
  capaId: string;
  capaCode: string;
  timestamp: string;
  actorName: string;
  actorRole: string;
  action: string;
  fromStatus?: CapaStatus;
  toStatus: CapaStatus;
  notes?: string;
}

export interface CapaFilter {
  dateFrom: string;
  dateTo: string;
  department: string;
  status: CapaStatus | 'ALL';
}

export interface CreateCapaInput {
  incidentId: string;
  incidentCode: string;
  description: string;
  dueDate: string;
  department: string;
  priority: CapaPriority;
  createdBy: string;
  actorRole: string;
}
