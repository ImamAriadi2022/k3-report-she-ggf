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
