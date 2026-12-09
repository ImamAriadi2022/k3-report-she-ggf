import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { List } from 'lucide-react';
import { Badge, Button } from '@/components/ui';
import { useAppStore } from '@/stores/useAppStore';
import { useMasterAreas } from '@/features/master-area';
import { hasPermission } from '@/lib/rbac';
import { useIncidents } from '../hooks/useIncidents';
import { useIncidentMapHotspots } from '../hooks/useIncidentMapHotspots';
import { toIncidentAnalyticsRecord } from '../utils/analytics';
import { IncidentDashboardFilterBar } from '../components/dashboard/IncidentDashboardFilterBar';
import { IncidentAnalyticsKpiCards } from '../components/dashboard/IncidentAnalyticsKpiCards';
import { IncidentHotspotMap } from '../components/dashboard/IncidentHotspotMap';
import { IncidentTrendChart } from '../components/dashboard/IncidentTrendChart';
import { IncidentRankingCharts } from '../components/dashboard/IncidentRankingCharts';
import type { IncidentDashboardFilter } from '../components/dashboard/types';
import type {
  DamageSeverity,
  IncidentAnalyticsRecord,
  IncidentMapFrequency,
} from '../types';

const TODAY = new Date().toISOString().slice(0, 10);

const INITIAL_FILTER: IncidentDashboardFilter = {
  areaId: 'ALL',
  status: 'ALL',
  severity: 'ALL',
  frequency: 'ALL',
  dateFrom: '2026-09-01',
  dateTo: TODAY,
};

function filterByFrequency(
  records: IncidentAnalyticsRecord[],
  frequency: IncidentMapFrequency
) {
  if (frequency === 'ALL') return records;

  const counts = new Map<string, number>();
  records.forEach((record) => {
    counts.set(record.areaId, (counts.get(record.areaId) ?? 0) + 1);
  });

  return records.filter((record) => {
    const count = counts.get(record.areaId) ?? 0;
    if (frequency === 'HIGH') return count >= 3;
    if (frequency === 'MEDIUM') return count === 2;
    return count === 1;
  });
}

export function IncidentDashboardPage() {
  const activeRole = useAppStore((s) => s.activeRole);
  const { incidents } = useIncidents();
  const { areas, activeAreas, myActiveAreas, updateAreaBoundary } =
    useMasterAreas();
  const [filter, setFilter] = useState<IncidentDashboardFilter>(INITIAL_FILTER);

  const { hotspots, summary, isLoading: isMapLoading } =
    useIncidentMapHotspots({
      areaId: filter.areaId,
      status: filter.status,
      severity: filter.severity,
      frequency: filter.frequency,
      startDate: filter.dateFrom,
      endDate: filter.dateTo,
    });

  const records = useMemo(() => {
    const base = incidents
      .map(toIncidentAnalyticsRecord)
      .filter((record) => {
        const matchArea =
          filter.areaId === 'ALL' || record.areaId === filter.areaId;
        const matchStatus =
          filter.status === 'ALL' || record.status === filter.status;
        const matchSeverity =
          filter.severity === 'ALL' || record.severity === filter.severity;
        const matchFrom =
          !filter.dateFrom || record.incidentDate >= filter.dateFrom;
        const matchTo = !filter.dateTo || record.incidentDate <= filter.dateTo;

        return matchArea && matchStatus && matchSeverity && matchFrom && matchTo;
      });

    return filterByFrequency(base, filter.frequency);
  }, [incidents, filter]);

  const areaSource = activeRole === 'K3_REP' ? myActiveAreas : activeAreas;

  const areaOptions = useMemo(
    () =>
      areaSource
        .filter(
          (area) => area.latitude != null && area.longitude != null
        )
        .map((area) => ({ value: area.id, label: area.areaName })),
    [areaSource]
  );

  const selectedHotspot = hotspots.find(
    (hotspot) => hotspot.id === filter.areaId
  );
  const selectedArea = areaSource.find((area) => area.id === filter.areaId);

  const focusArea = selectedHotspot
    ? {
        latitude: selectedHotspot.latitude,
        longitude: selectedHotspot.longitude,
      }
    : selectedArea?.latitude != null && selectedArea.longitude != null
    ? {
        latitude: selectedArea.latitude,
        longitude: selectedArea.longitude,
      }
    : null;

  const handleSeverityChange = (severity: DamageSeverity | 'ALL') => {
    setFilter((prev) => ({ ...prev, severity }));
  };

  const handleFrequencyChange = (frequency: IncidentMapFrequency) => {
    setFilter((prev) => ({ ...prev, frequency }));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-text-heading">
              Dashboard Insiden
            </h1>
            <Badge variant="info">
              {activeRole === 'K3_REP' ? 'Area Kelolaan' : 'Analitik'}
            </Badge>
          </div>
          <p className="mt-1 text-sm text-text-muted">
            Analitik kejadian, pola tren, statistik pelapor, dan peta risiko
            kerusakan berbasis data insiden.
          </p>
        </div>
        <Link to="/incident">
          <Button variant="outline">
            <List className="h-4 w-4" />
            Daftar Insiden
          </Button>
        </Link>
      </div>

      <IncidentDashboardFilterBar
        filter={filter}
        areaOptions={areaOptions}
        onChange={setFilter}
        onReset={() => setFilter(INITIAL_FILTER)}
      />

      <IncidentAnalyticsKpiCards records={records} />

      <IncidentHotspotMap
        hotspots={hotspots}
        summary={summary}
        isLoading={isMapLoading}
        severity={filter.severity}
        frequency={filter.frequency}
        selectedAreaId={filter.areaId}
        focusArea={focusArea}
        editableAreas={areas}
        canEditPolygon={hasPermission(activeRole, 'MANAGE_AREA_MAP')}
        onSeverityChange={handleSeverityChange}
        onFrequencyChange={handleFrequencyChange}
        onSaveBoundary={async (areaId, boundary) =>
          Boolean(await updateAreaBoundary(areaId, boundary))
        }
      />

      <IncidentTrendChart records={records} />

      <IncidentRankingCharts records={records} />
    </div>
  );
}
