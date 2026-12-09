import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { List } from 'lucide-react';
import { Badge, Button } from '@/components/ui';
import {
  INCIDENT_ANALYTICS,
  INCIDENT_ANALYTICS_TODAY,
} from '../mocks/incidentAnalyticsData';
import { IncidentDashboardFilterBar } from '../components/dashboard/IncidentDashboardFilterBar';
import { IncidentAnalyticsKpiCards } from '../components/dashboard/IncidentAnalyticsKpiCards';
import { IncidentHotspotMap } from '../components/dashboard/IncidentHotspotMap';
import { IncidentTrendChart } from '../components/dashboard/IncidentTrendChart';
import { IncidentRankingCharts } from '../components/dashboard/IncidentRankingCharts';
import type { IncidentDashboardFilter } from '../components/dashboard/types';

const INITIAL_FILTER: IncidentDashboardFilter = {
  areaId: 'ALL',
  status: 'ALL',
  dateFrom: '2026-09-01',
  dateTo: INCIDENT_ANALYTICS_TODAY,
};

export function IncidentDashboardPage() {
  const [filter, setFilter] = useState<IncidentDashboardFilter>(INITIAL_FILTER);

  const records = useMemo(() => {
    return INCIDENT_ANALYTICS.filter((record) => {
      const matchArea = filter.areaId === 'ALL' || record.areaId === filter.areaId;
      const matchStatus =
        filter.status === 'ALL' || record.status === filter.status;
      const matchFrom = !filter.dateFrom || record.incidentDate >= filter.dateFrom;
      const matchTo = !filter.dateTo || record.incidentDate <= filter.dateTo;
      return matchArea && matchStatus && matchFrom && matchTo;
    });
  }, [filter]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-text-heading">
              Dashboard Insiden
            </h1>
            <Badge variant="info">Analitik</Badge>
          </div>
          <p className="mt-1 text-sm text-text-muted">
            Analitik kejadian, pola tren, statistik pelapor, dan peta risiko
            kerusakan.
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
        onChange={setFilter}
        onReset={() => setFilter(INITIAL_FILTER)}
      />

      <IncidentAnalyticsKpiCards records={records} />

      <IncidentHotspotMap records={records} />

      <IncidentTrendChart records={records} />

      <IncidentRankingCharts records={records} />
    </div>
  );
}
