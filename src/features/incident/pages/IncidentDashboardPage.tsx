import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { List } from 'lucide-react';
import { Badge, Button } from '@/components/ui';
import { useAppStore } from '@/stores/useAppStore';
import { useMasterAreas } from '@/features/master-area';
import { hasPermission } from '@/lib/rbac';
import { useIncidentMapHotspots } from '../hooks/useIncidentMapHotspots';
import { IncidentDashboardFilterBar } from '../components/dashboard/IncidentDashboardFilterBar';
import { IncidentHotspotMap } from '../components/dashboard/IncidentHotspotMap';
import { IncidentCommandCenterSections } from '../components/dashboard/IncidentCommandCenterSections';
import type {
  IncidentDashboardFilter,
  IncidentFilterCounts,
} from '../components/dashboard/types';
import type {
  DamageSeverity,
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

export function IncidentDashboardPage() {
  const activeRole = useAppStore((s) => s.activeRole);
  const { areas, activeAreas, myActiveAreas, updateAreaBoundary } =
    useMasterAreas();
  const [filter, setFilter] = useState<IncidentDashboardFilter>(INITIAL_FILTER);
  const [latestPage, setLatestPage] = useState(1);

  const { hotspots, summary, analytics, isLoading: isMapLoading } =
    useIncidentMapHotspots({
      areaId: filter.areaId,
      status: filter.status,
      severity: filter.severity,
      frequency: filter.frequency,
      startDate: filter.dateFrom,
      endDate: filter.dateTo,
      latestPage,
    });

  const areaSource = activeRole === 'K3_REP' ? myActiveAreas : activeAreas;

  const areaOptions = useMemo(
    () =>
      areaSource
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

  const filterCounts = useMemo<IncidentFilterCounts>(() => {
    const area = Object.fromEntries(
      hotspots.map((hotspot) => [hotspot.id, hotspot.totalIncidents])
    );

    const severity: Record<DamageSeverity | 'ALL', number> = {
      ALL:
        analytics?.overview.totalIncidents ??
        hotspots.reduce((sum, hotspot) => sum + hotspot.totalIncidents, 0),
      RINGAN: 0,
      SEDANG: 0,
      PARAH: 0,
    };

    hotspots.forEach((hotspot) => {
      severity.RINGAN += hotspot.severityCounts.RINGAN;
      severity.SEDANG += hotspot.severityCounts.SEDANG;
      severity.PARAH += hotspot.severityCounts.PARAH;
    });

    return {
      area,
      severity,
      status: analytics
        ? {
            ALL: analytics.overview.totalIncidents,
            PENDING_APPROVAL: analytics.overview.pendingApproval,
            APPROVED: analytics.overview.approved,
          }
        : undefined,
    };
  }, [hotspots, analytics]);

  const handleSeverityChange = (severity: DamageSeverity | 'ALL') => {
    setFilter((prev) => ({ ...prev, severity }));
    setLatestPage(1);
  };

  const handleFrequencyChange = (frequency: IncidentMapFrequency) => {
    setFilter((prev) => ({ ...prev, frequency }));
    setLatestPage(1);
  };
  const handleFilterChange = (next: IncidentDashboardFilter) => {
    setFilter(next);
    setLatestPage(1);
  };

  return (
    <div className="dashboard-grid-bg -m-4 min-h-[calc(100vh-4rem)] p-4 sm:-m-6 sm:p-6 lg:-m-8 lg:p-8">
      <div className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold text-text-heading">
                HSE Incident Command Center
              </h1>
              <Badge variant="info">
                {activeRole === 'K3_REP' ? 'Area Kelolaan' : 'Analitik'}
              </Badge>
            </div>
            <p className="mt-1 text-sm text-text-muted">
              Satu halaman operasional untuk memantau insiden, tindak lanjut
              CAPA, kelengkapan data, dan risiko area.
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
          counts={filterCounts}
          onChange={handleFilterChange}
          onReset={() => {
            setFilter(INITIAL_FILTER);
            setLatestPage(1);
          }}
        />

        <IncidentCommandCenterSections
          analytics={analytics}
          latestPage={latestPage}
          onLatestPageChange={setLatestPage}
          map={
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
          }
        />
      </div>
    </div>
  );
}
