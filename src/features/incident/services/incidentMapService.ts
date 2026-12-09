import { api } from '@/lib/api';
import type { IncidentMapFilters, IncidentMapResponse } from '../types';

export function buildIncidentMapPath(filters: IncidentMapFilters): string {
  const params = new URLSearchParams();

  if (filters.areaId && filters.areaId !== 'ALL') {
    params.set('area_id', filters.areaId);
  }

  if (filters.status && filters.status !== 'ALL') {
    params.set('status', filters.status);
  }

  if (filters.severity && filters.severity !== 'ALL') {
    params.set('severity', filters.severity);
  }

  if (filters.frequency === 'HIGH') {
    params.set('min_frequency', '3');
  } else if (filters.frequency === 'MEDIUM') {
    params.set('frequency', '2');
  } else if (filters.frequency === 'LOW') {
    params.set('frequency', '1');
  }

  if (filters.startDate) {
    params.set('start_date', filters.startDate);
  }

  if (filters.endDate) {
    params.set('end_date', filters.endDate);
  }

  if (filters.latestPage && filters.latestPage > 1) {
    params.set('latest_page', String(filters.latestPage));
  }

  const query = params.toString();
  return `/dashboard/incidents/map-hotspots${query ? `?${query}` : ''}`;
}

export const incidentMapService = {
  getHotspots(filters: IncidentMapFilters): Promise<IncidentMapResponse> {
    return api.get<IncidentMapResponse>(buildIncidentMapPath(filters));
  },
};
