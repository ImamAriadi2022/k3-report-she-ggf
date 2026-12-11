import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Kanban } from 'lucide-react';
import { Badge, Button } from '@/components/ui';
import { useCapa } from '../hooks/useCapa';
import {
  CAPA_ANALYTICS,
  isCapaOverdue,
  type CapaAnalyticsRecord,
} from '../mocks/capaAnalyticsData';
import { CapaDashboardFilterBar } from '../components/dashboard/CapaDashboardFilterBar';
import { CapaPerformanceKpis } from '../components/dashboard/CapaPerformanceKpis';
import { CapaPerformanceCharts } from '../components/dashboard/CapaPerformanceCharts';
import { CapaOverdueTable } from '../components/dashboard/CapaOverdueTable';
import type {
  CapaAreaOption,
  CapaDashboardFilter,
} from '../components/dashboard/types';
import { MainWatermarkPattern } from '@/components/ornaments/PineappleOrnaments.jsx';

const INITIAL_FILTER: CapaDashboardFilter = {
  areaName: 'ALL',
  status: 'ALL',
  dateFrom: '',
  dateTo: '',
};

function toDateKey(value?: string) {
  return value ? value.slice(0, 10) : undefined;
}

export function CapaDashboardPage() {
  const { capas } = useCapa();
  const [filter, setFilter] = useState<CapaDashboardFilter>(INITIAL_FILTER);

  const allRecords = useMemo<CapaAnalyticsRecord[]>(() => {
    const liveRecords: CapaAnalyticsRecord[] = capas.map((capa) => ({
      id: `live-${capa.id}`,
      capaCode: capa.capaCode,
      areaId: `live-${capa.department}`,
      areaName: capa.department,
      picName: capa.assigneeName ?? capa.createdBy,
      department: capa.department,
      status: capa.status,
      priority: capa.priority,
      dueDate: toDateKey(capa.dueDate) ?? capa.dueDate,
      createdAt: toDateKey(capa.createdAt) ?? capa.createdAt,
      closedAt: toDateKey(capa.verifiedAt),
      description: capa.description,
      hasRevision: Boolean(capa.revisionNote),
    }));

    return [...liveRecords, ...CAPA_ANALYTICS];
  }, [capas]);

  const areaOptions = useMemo<CapaAreaOption[]>(() => {
    const picsByArea = new Map<string, Set<string>>();
    allRecords.forEach((record) => {
      const pics = picsByArea.get(record.areaName) ?? new Set<string>();
      pics.add(record.picName);
      picsByArea.set(record.areaName, pics);
    });

    const names = Array.from(picsByArea.keys()).sort((a, b) =>
      a.localeCompare(b)
    );

    return names.map((name) => {
      const pics = Array.from(picsByArea.get(name) ?? []);
      return {
        value: name,
        label: pics.length === 1 ? `${name} — ${pics[0]}` : name,
      };
    });
  }, [allRecords]);

  const records = useMemo(() => {
    return allRecords.filter((record) => {
      const matchArea =
        filter.areaName === 'ALL' || record.areaName === filter.areaName;
      const matchStatus =
        filter.status === 'ALL'
          ? true
          : filter.status === 'OVERDUE'
          ? isCapaOverdue(record)
          : record.status === filter.status;
      const matchFrom = !filter.dateFrom || record.dueDate >= filter.dateFrom;
      const matchTo = !filter.dateTo || record.dueDate <= filter.dateTo;
      return matchArea && matchStatus && matchFrom && matchTo;
    });
  }, [allRecords, filter]);

  return (
    <div className="relative isolate">
      <MainWatermarkPattern className="z-0" />
      <div className="relative z-10 space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-text-heading">
              Dashboard CAPA
            </h1>
            <Badge variant="primary">Compliance</Badge>
          </div>
          <p className="mt-1 text-sm text-text-muted">
            Kepatuhan tenggat dan evaluasi eksekusi perbaikan per area/PIC.
          </p>
        </div>

        <Link to="/capa/kanban">
          <Button>
            <Kanban className="h-4 w-4" />
            Board CAPA
          </Button>
        </Link>
      </div>

      <CapaDashboardFilterBar
        filter={filter}
        areaOptions={areaOptions}
        onChange={setFilter}
        onReset={() => setFilter(INITIAL_FILTER)}
      />

      <CapaPerformanceKpis records={records} />

      <CapaPerformanceCharts records={records} />

      <CapaOverdueTable records={records} />
      </div>
    </div>
  );
}
