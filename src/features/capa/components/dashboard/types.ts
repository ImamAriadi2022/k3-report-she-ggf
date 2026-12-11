import type { CapaPriority, CapaStatus } from '../../types';

export type CapaDashboardStatusFilter = CapaStatus | 'ALL' | 'OVERDUE';

export interface CapaDashboardFilter {
  areaName: string;
  status: CapaDashboardStatusFilter;
  priority: CapaPriority | 'ALL';
  dateFrom: string;
  dateTo: string;
}

export interface CapaAreaOption {
  value: string;
  label: string;
}
