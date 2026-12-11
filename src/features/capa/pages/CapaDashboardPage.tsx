import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Kanban } from 'lucide-react';
import { Badge, Button } from '@/components/ui';
import { MainWatermarkPattern } from '@/components/ornaments/PineappleOrnaments.jsx';
import { useCapa } from '../hooks/useCapa';
import {
  CAPA_ANALYTICS,
  isCapaOverdue,
  type CapaAnalyticsRecord,
} from '../mocks/capaAnalyticsData';
import {
  CapaDashboardFilterBar,
  type CapaFilterCounts,
} from '../components/dashboard/CapaDashboardFilterBar';
import { CapaCommandCenterSections } from '../components/dashboard/CapaCommandCenterSections';
import {
  buildCapaAnalytics,
  filterCapaRecords,
} from '../components/dashboard/capaDashboardAnalytics';
import type {
  CapaAreaOption,
  CapaDashboardFilter,
} from '../components/dashboard/types';

const INITIAL_FILTER: CapaDashboardFilter = {
  areaName: 'ALL',
  status: 'ALL',
  priority: 'ALL',
  dateFrom: '',
  dateTo: '',
};

function toDateKey(value?: string) {
  return value ? value.slice(0, 10) : undefined;
}

export function CapaDashboardPage() {
  const { capas, isLoading } = useCapa();
  const [filter, setFilter] = useState<CapaDashboardFilter>(INITIAL_FILTER);
  const [latestPage, setLatestPage] = useState(1);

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

  const filteredRecords = useMemo(
    () => filterCapaRecords(allRecords, filter),
    [allRecords, filter]
  );

  // Hitungan chip mengabaikan filter pada dimensinya sendiri agar pengguna
  // tetap bisa melihat jumlah pada pilihan lain.
  const filterCounts = useMemo<CapaFilterCounts>(() => {
    const statusBase = filterCapaRecords(allRecords, {
      ...filter,
      status: 'ALL',
    });
    const priorityBase = filterCapaRecords(allRecords, {
      ...filter,
      priority: 'ALL',
    });
    const areaBase = filterCapaRecords(allRecords, {
      ...filter,
      areaName: 'ALL',
    });

    return {
      status: {
        ALL: statusBase.length,
        OPEN: statusBase.filter((record) => record.status === 'OPEN').length,
        DELEGATED: statusBase.filter(
          (record) => record.status === 'DELEGATED'
        ).length,
        IN_PROGRESS: statusBase.filter(
          (record) => record.status === 'IN_PROGRESS'
        ).length,
        NEED_VERIFICATION: statusBase.filter(
          (record) => record.status === 'NEED_VERIFICATION'
        ).length,
        CLOSED: statusBase.filter((record) => record.status === 'CLOSED')
          .length,
        OVERDUE: statusBase.filter((record) => isCapaOverdue(record)).length,
      },
      priority: {
        ALL: priorityBase.length,
        HIGH: priorityBase.filter((record) => record.priority === 'HIGH')
          .length,
        MEDIUM: priorityBase.filter((record) => record.priority === 'MEDIUM')
          .length,
        LOW: priorityBase.filter((record) => record.priority === 'LOW').length,
      },
      area: Object.fromEntries(
        areaOptions.map((option) => [
          option.value,
          areaBase.filter((record) => record.areaName === option.value).length,
        ])
      ),
    };
  }, [allRecords, filter, areaOptions]);

  const analytics = useMemo(
    () => buildCapaAnalytics(filteredRecords),
    [filteredRecords]
  );

  const handleFilterChange = (next: CapaDashboardFilter) => {
    setFilter(next);
    setLatestPage(1);
  };

  return (
    <div className="theme-luxe dashboard-grid-bg relative isolate -m-4 min-h-[calc(100vh-4rem)] p-3 sm:-m-6 sm:p-4 lg:-m-8 lg:p-5">
      <MainWatermarkPattern className="z-0" />

      <div className="relative z-10 space-y-3">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-bold tracking-tight text-text-heading">
                HSE CAPA Command Center
              </h1>
              <Badge
                variant="success"
                className="border-lime-300/70 bg-lime-100/90 text-[11px] text-lime-800"
              >
                Compliance
              </Badge>
            </div>
            <p className="mt-1 text-xs text-text-muted">
              Pantau kepatuhan tenggat, progres tindak lanjut, dan penyelesaian
              CAPA per area/PIC dalam satu halaman.
            </p>
          </div>
          <Link to="/capa/kanban" className="shrink-0">
            <Button
              variant="outline"
              size="sm"
              className="rounded-full border-white/70 bg-white/80 px-4 shadow-sm backdrop-blur hover:bg-white"
            >
              <Kanban className="h-4 w-4" />
              Board CAPA
            </Button>
          </Link>
        </div>

        <CapaDashboardFilterBar
          filter={filter}
          areaOptions={areaOptions}
          counts={filterCounts}
          onChange={handleFilterChange}
          onReset={() => {
            setFilter(INITIAL_FILTER);
            setLatestPage(1);
          }}
        />

        {isLoading ? (
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {Array.from({ length: 8 }).map((_, index) => (
              <div
                key={index}
                className="h-24 animate-pulse rounded-2xl border border-emerald-900/10 bg-white/60"
              />
            ))}
          </div>
        ) : (
          <CapaCommandCenterSections
            analytics={analytics}
            latestPage={latestPage}
            onLatestPageChange={setLatestPage}
          />
        )}
      </div>
    </div>
  );
}
