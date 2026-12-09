import { getApiErrorMessage } from '@/lib/api';
import { useApiQuery } from '@/lib/useApiQuery';
import { useAppStore } from '@/stores/useAppStore';
import { buildIncidentMapPath } from '../services/incidentMapService';
import type {
  IncidentMapFilters,
  IncidentMapResponse,
  IncidentMapSummary,
} from '../types';

export function useIncidentMapHotspots(filters: IncidentMapFilters) {
  const dataVersion = useAppStore((s) => s.dataVersion);
  const showToast = useAppStore((s) => s.showToast);
  const { data, isLoading } = useApiQuery<IncidentMapResponse>(
    buildIncidentMapPath(filters),
    {
      refreshKey: dataVersion,
      onError: (error) => showToast(getApiErrorMessage(error), 'error'),
    }
  );

  return {
    hotspots: data?.areas ?? [],
    summary: data?.summary ?? null,
    analytics: data?.analytics ?? null,
    isLoading,
  };
}

export type { IncidentMapSummary };
