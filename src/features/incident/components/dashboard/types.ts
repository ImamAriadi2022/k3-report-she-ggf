import type {
  DamageSeverity,
  IncidentMapFrequency,
  IncidentStatus,
} from '../../types';

export interface IncidentDashboardFilter {
  areaId: string;
  status: IncidentStatus | 'ALL';
  severity: DamageSeverity | 'ALL';
  frequency: IncidentMapFrequency;
  dateFrom: string;
  dateTo: string;
}

export interface IncidentFilterCounts {
  status?: Partial<Record<IncidentStatus | 'ALL', number>>;
  severity?: Partial<Record<DamageSeverity | 'ALL', number>>;
  frequency?: Partial<Record<IncidentMapFrequency, number>>;
  area?: Record<string, number>;
}
