import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { List } from 'lucide-react';
import { Badge, Button } from '@/components/ui';
import { hasPermission } from '@/lib/rbac';
import { useAppStore } from '@/stores/useAppStore';
import { useMasterAreas } from '@/features/master-area';
import { CapaCreateModal } from '@/features/capa';
import { MainWatermarkPattern } from '@/components/ornaments/PineappleOrnaments.jsx';
import { useInspections } from '../hooks/useInspections';
import type { InspectionReport } from '../types';
import { InspectionDashboardFilterBar } from '../components/dashboard/InspectionDashboardFilterBar';
import { InspectionAreaMap, type InspectionAreaCount } from '../components/dashboard/InspectionAreaMap';
import { InspectionCommandCenterSections } from '../components/dashboard/InspectionCommandCenterSections';
import {
  buildInspectionAnalytics,
  filterInspections,
  type InspectionDashboardFilter,
} from '../components/dashboard/inspectionDashboardAnalytics';
import { InspectionDetailModal } from '../components/InspectionDetailModal';

const TODAY = new Date().toISOString().slice(0, 10);
const INITIAL_FILTER: InspectionDashboardFilter = {
  areaId: 'ALL',
  category: 'ALL',
  status: 'ALL',
  dateFrom: new Date(Date.now() - 180 * 86_400_000)
    .toISOString()
    .slice(0, 10),
  dateTo: TODAY,
};

export function InspectionDashboardPage() {
  const activeRole = useAppStore((state) => state.activeRole);
  const { activeAreas, myActiveAreas } = useMasterAreas();
  const { inspections, isLoading } = useInspections();

  const [filter, setFilter] =
    useState<InspectionDashboardFilter>(INITIAL_FILTER);
  const [latestPage, setLatestPage] = useState(1);
  const [detailReport, setDetailReport] = useState<InspectionReport | null>(
    null
  );
  const [capaTarget, setCapaTarget] = useState<InspectionReport | null>(null);

  const canCreateCapa = hasPermission(activeRole, 'CREATE_CAPA');
  const areaSource = activeRole === 'K3_REP' ? myActiveAreas : activeAreas;

  const areaOptions = useMemo(
    () =>
      [...areaSource]
        .sort((left, right) => left.areaName.localeCompare(right.areaName))
        .map((area) => ({ value: area.id, label: area.areaName })),
    [areaSource]
  );

  const filteredInspections = useMemo(
    () => filterInspections(inspections, filter),
    [inspections, filter]
  );

  // Hitungan chip status mengabaikan filter status agar pengguna tetap bisa
  // melihat jumlah pada pilihan status lain.
  const statusFilterCounts = useMemo(() => {
    const statusBase = filterInspections(inspections, {
      ...filter,
      status: 'ALL',
    });
    return [
      {
        key: 'SELESAI' as const,
        name: 'Selesai',
        total: statusBase.filter(
          (inspection) => inspection.status === 'SELESAI'
        ).length,
      },
      {
        key: 'PERLU_TINDAK_LANJUT' as const,
        name: 'Perlu Tindak Lanjut',
        total: statusBase.filter(
          (inspection) => inspection.status === 'PERLU_TINDAK_LANJUT'
        ).length,
      },
    ];
  }, [inspections, filter]);

  const analytics = useMemo(
    () =>
      buildInspectionAnalytics(
        filteredInspections,
        areaSource.map((area) => ({ id: area.id, areaName: area.areaName }))
      ),
    [filteredInspections, areaSource]
  );

  const areaCounts = useMemo(() => {
    const counts: Record<string, InspectionAreaCount> = {};

    filteredInspections.forEach((report) => {
      const current = counts[report.areaId] ?? {
        total: 0,
        followUp: 0,
        unsafe: 0,
      };
      current.total += 1;
      if (report.status === 'PERLU_TINDAK_LANJUT') current.followUp += 1;
      current.unsafe += report.items.filter(
        (item) => item.answer === 'TIDAK_AMAN'
      ).length;
      if (
        report.inspectionDate &&
        (!current.latestDate || report.inspectionDate > current.latestDate)
      ) {
        current.latestDate = report.inspectionDate;
      }
      counts[report.areaId] = current;
    });

    return counts;
  }, [filteredInspections]);

  const selectedHotspot = areaSource.find((area) => area.id === filter.areaId);
  const focusArea = selectedHotspot?.latitude != null &&
    selectedHotspot.longitude != null
    ? {
        latitude: selectedHotspot.latitude,
        longitude: selectedHotspot.longitude,
      }
    : null;

  const handleFilterChange = (next: InspectionDashboardFilter) => {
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
                HSE Inspection Command Center
              </h1>
              <Badge
                variant="success"
                className="border-lime-300/70 bg-lime-100/90 text-[11px] text-lime-800"
              >
                {activeRole === 'K3_REP' ? 'Area Kelolaan' : 'Analitik'}
              </Badge>
            </div>
            <p className="mt-1 text-xs text-text-muted">
              Pantau kepatuhan checklist, temuan lapangan, sebaran area, dan
              tindak lanjut inspeksi dalam satu halaman.
            </p>
          </div>
          <Link to="/inspection" className="shrink-0">
            <Button
              variant="outline"
              size="sm"
              className="rounded-full border-white/70 bg-white/80 px-4 shadow-sm backdrop-blur hover:bg-white"
            >
              <List className="h-4 w-4" />
              Daftar Inspeksi
            </Button>
          </Link>
        </div>

        <InspectionDashboardFilterBar
          filter={filter}
          areaOptions={areaOptions}
          statusCounts={statusFilterCounts}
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
          <InspectionCommandCenterSections
            analytics={analytics}
            latestPage={latestPage}
            onLatestPageChange={setLatestPage}
            onOpenDetail={setDetailReport}
            map={
              <InspectionAreaMap
                areas={areaSource}
                counts={areaCounts}
                focusArea={focusArea}
                isLoading={isLoading}
              />
            }
          />
        )}
      </div>

      <InspectionDetailModal
        isOpen={Boolean(detailReport)}
        onClose={() => setDetailReport(null)}
        report={detailReport}
        canCreateCapa={canCreateCapa}
        onCreateCapa={(report) => setCapaTarget(report)}
      />

      {capaTarget && (
        <CapaCreateModal
          isOpen={Boolean(capaTarget)}
          onClose={() => setCapaTarget(null)}
          inspectionId={capaTarget.id}
          incidentCode={capaTarget.inspectionCode}
        />
      )}
    </div>
  );
}
