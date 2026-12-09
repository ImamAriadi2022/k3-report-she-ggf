import type { IncidentStatus } from '../../types';

export interface IncidentDashboardFilter {
  areaId: string;
  status: IncidentStatus | 'ALL';
  dateFrom: string;
  dateTo: string;
}
