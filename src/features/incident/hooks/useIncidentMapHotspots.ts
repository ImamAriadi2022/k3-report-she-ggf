import { useEffect, useState } from 'react';
import { getApiErrorMessage } from '@/lib/api';
import { useAppStore } from '@/stores/useAppStore';
import { incidentMapService } from '../services/incidentMapService';
import type {
  IncidentMapFilters,
  IncidentMapResponse,
  IncidentMapSummary,
} from '../types';

export function useIncidentMapHotspots(filters: IncidentMapFilters) {
  const dataVersion = useAppStore((s) => s.dataVersion);
  const showToast = useAppStore((s) => s.showToast);

  const [data, setData] = useState<IncidentMapResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);

    incidentMapService
      .getHotspots(filters)
      .then((response) => {
        if (!cancelled) setData(response);
      })
      .catch((error) => {
        if (!cancelled) {
          setData(null);
          showToast(getApiErrorMessage(error), 'error');
        }
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [
    dataVersion,
    filters.areaId,
    filters.status,
    filters.severity,
    filters.frequency,
    filters.startDate,
    filters.endDate,
    showToast,
  ]);

  return {
    hotspots: data?.areas ?? [],
    summary: data?.summary ?? null,
    isLoading,
  };
}

export type { IncidentMapSummary };
