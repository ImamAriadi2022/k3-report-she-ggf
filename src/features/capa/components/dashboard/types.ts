import type { CapaStatus } from '../../types';

export type CapaDashboardStatusFilter = CapaStatus | 'ALL' | 'OVERDUE';

export interface CapaDashboardFilter {
  areaName: string;
  status: CapaDashboardStatusFilter;
  dateFrom: string;
  dateTo: string;
}

export interface CapaAreaOption {
  value: string;
  label: string;
}
