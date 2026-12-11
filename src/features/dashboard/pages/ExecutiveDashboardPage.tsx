import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import type { LucideIcon } from 'lucide-react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Kanban,
  ShieldAlert,
  Users,
} from 'lucide-react';
import { Badge, Button, Card, CardContent } from '@/components/ui';
import { KpiSummaryGrid, type KpiSummaryCard } from '@/components/dashboard/KpiSummaryGrid';
import { SectionFrame } from '@/components/dashboard/CommandCenterPrimitives';
import { ROLE_METADATA } from '@/lib/rbac';
import { useAppStore } from '@/stores/useAppStore';
import {
  toIncidentAnalyticsRecord,
  useIncidents,
  type IncidentAnalyticsRecord,
} from '@/features/incident';
import { IncidentDashboardFilterBar } from '@/features/incident/components/dashboard/IncidentDashboardFilterBar';
import { IncidentAnalyticsKpiCards } from '@/features/incident/components/dashboard/IncidentAnalyticsKpiCards';
import { IncidentTrendChart } from '@/features/incident/components/dashboard/IncidentTrendChart';
import { IncidentRankingCharts } from '@/features/incident/components/dashboard/IncidentRankingCharts';
import type { IncidentDashboardFilter } from '@/features/incident/components/dashboard/types';
import {
  CAPA_ANALYTICS,
  isCapaOverdue,
  type CapaAnalyticsRecord,
} from '@/features/capa';
import { INSPECTION_MONTHLY_SUMMARY } from '../mocks/executiveMock';
import { MainWatermarkPattern } from '@/components/ornaments/PineappleOrnaments.jsx';

function formatLocalDate(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function getCurrentMonthIncidentFilter(): IncidentDashboardFilter {
  const now = new Date();
  return {
    areaId: 'ALL',
    status: 'ALL',
    severity: 'ALL',
    frequency: 'ALL',
    dateFrom: formatLocalDate(new Date(now.getFullYear(), now.getMonth(), 1)),
    dateTo: formatLocalDate(now),
  };
}

interface ActionItem {
  id: string;
  title: string;
  meta: string;
  badge: string;
  badgeClass: string;
  to: string;
  icon: LucideIcon;
  iconClass: string;
}

function percentage(value: number, total: number) {
  if (total <= 0) return 0;
  return Math.min(100, Math.round((value / total) * 100));
}

function getThisMonthIncidents(records: IncidentAnalyticsRecord[]) {
  const today = new Date();
  const month = today.getMonth();
  const year = today.getFullYear();

  return records.filter((record) => {
    const [recordYear, recordMonth] = record.incidentDate
      .split('-')
      .map(Number);
    return recordYear === year && recordMonth === month + 1;
  });
}

function buildActionItems(
  incidents: IncidentAnalyticsRecord[],
  capas: CapaAnalyticsRecord[]
): ActionItem[] {
  const pendingIncidents = incidents
    .filter((record) => record.status === 'PENDING_APPROVAL')
    .sort((a, b) => b.incidentDate.localeCompare(a.incidentDate))
    .slice(0, 3)
    .map<ActionItem>((record) => ({
      id: record.id,
      title: `Approval ${record.incidentCode}`,
      meta: `${record.areaName} • ${record.reporterName}`,
      badge: 'Perlu Approval',
      badgeClass: 'border-amber-200 bg-amber-50 text-amber-700',
      to: '/incident',
      icon: AlertTriangle,
      iconClass: 'bg-amber-50 text-amber-600',
    }));

  const overdueCapas = capas
    .filter((record) => isCapaOverdue(record))
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
    .slice(0, 2)
    .map<ActionItem>((record) => ({
      id: record.id,
      title: `Overdue ${record.capaCode}`,
      meta: `${record.areaName} • ${record.picName}`,
      badge: 'Lewat Tenggat',
      badgeClass: 'border-red-200 bg-red-50 text-red-700',
      to: '/capa/kanban',
      icon: Clock,
      iconClass: 'bg-red-50 text-red-600',
    }));

  return [...pendingIncidents, ...overdueCapas].slice(0, 5);
}

export function ExecutiveDashboardPage() {
  const currentUser = useAppStore((s) => s.currentUser);
  const roleMeta = ROLE_METADATA.K3_SUPER;
  const { incidents, isLoading: isIncidentsLoading } = useIncidents();
  const [incidentFilter, setIncidentFilter] = useState(
    getCurrentMonthIncidentFilter
  );

  const incidentRecords = useMemo(
    () => incidents.map(toIncidentAnalyticsRecord),
    [incidents]
  );

  const filteredIncidentRecords = useMemo(
    () =>
      incidentRecords.filter((record) => {
        const matchesArea =
          incidentFilter.areaId === 'ALL' ||
          record.areaId === incidentFilter.areaId;
        const matchesStatus =
          incidentFilter.status === 'ALL' ||
          record.status === incidentFilter.status;
        const matchesStart =
          !incidentFilter.dateFrom ||
          record.incidentDate >= incidentFilter.dateFrom;
        const matchesEnd =
          !incidentFilter.dateTo || record.incidentDate <= incidentFilter.dateTo;

        return matchesArea && matchesStatus && matchesStart && matchesEnd;
      }),
    [incidentRecords, incidentFilter]
  );

  const incidentAreaOptions = useMemo(() => {
    const areas = new Map<string, string>();
    incidentRecords.forEach((record) => {
      areas.set(record.areaId, record.areaName);
    });

    return Array.from(areas.entries())
      .map(([value, label]) => ({ value, label }))
      .sort((a, b) => a.label.localeCompare(b.label, 'id'));
  }, [incidentRecords]);

  const monthIncidents = getThisMonthIncidents(incidentRecords);
  const pendingIncidents = incidentRecords.filter(
    (record) => record.status === 'PENDING_APPROVAL'
  );
  const uniqueReporters = new Set(
    incidentRecords.map((record) => record.reporterKey)
  ).size;
  const activeCapas = CAPA_ANALYTICS.filter(
    (record) => record.status !== 'CLOSED'
  );
  const overdueCapas = activeCapas.filter((record) => isCapaOverdue(record));
  const waitingVerification = CAPA_ANALYTICS.filter(
    (record) => record.status === 'NEED_VERIFICATION'
  );

  const waitingApprovalTotal =
    pendingIncidents.length + waitingVerification.length;

  const inspection = INSPECTION_MONTHLY_SUMMARY;
  const inspectionPct = Math.round(
    (inspection.completed / inspection.target) * 100
  );

  const actionItems = buildActionItems(incidentRecords, CAPA_ANALYTICS);

  const kpiCards: KpiSummaryCard[] = [
    {
      label: 'Total Insiden (Bulan Ini)',
      value: String(monthIncidents.length),
      hint: `${incidentRecords.length} total laporan tercatat`,
      info: 'Jumlah laporan insiden pada bulan berjalan. Menunjukkan volume kejadian yang perlu dipantau.',
      badge: inspection.monthLabel,
      icon: AlertTriangle,
      tone: 'amber',
    },
    {
      label: 'Total Laporan',
      value: String(incidentRecords.length),
      hint: 'Seluruh laporan tercatat',
      info: 'Jumlah seluruh laporan insiden yang tercatat di sistem.',
      badge: 'Semua periode',
      icon: ClipboardCheck,
      tone: 'blue',
    },
    {
      label: 'Menunggu Approval',
      value: String(waitingApprovalTotal),
      hint: `${pendingIncidents.length} insiden • ${waitingVerification.length} verifikasi CAPA`,
      info: 'Gabungan insiden yang menunggu persetujuan dan CAPA yang menunggu verifikasi.',
      badge: 'Antrean approval',
      icon: ClipboardCheck,
      tone: 'violet',
      progress: percentage(waitingApprovalTotal, incidentRecords.length + CAPA_ANALYTICS.length),
    },
    {
      label: 'CAPA Aktif',
      value: String(activeCapas.length),
      hint: 'Belum berstatus CLOSED',
      info: 'CAPA yang masih berjalan dan belum selesai.',
      badge: 'Belum CLOSED',
      icon: Kanban,
      tone: 'blue',
      progress: percentage(activeCapas.length, CAPA_ANALYTICS.length),
    },
    {
      label: 'CAPA Overdue',
      value: String(overdueCapas.length),
      hint: 'Melewati tenggat waktu',
      info: 'CAPA aktif yang sudah melewati tanggal tenggat. Perlu percepatan tindak lanjut.',
      badge: 'OVERDUE',
      icon: ShieldAlert,
      tone: 'red',
      progress: percentage(overdueCapas.length, activeCapas.length),
    },
    {
      label: 'Menunggu Verifikasi',
      value: String(waitingVerification.length),
      hint: 'Status NEED_VERIFICATION',
      info: 'CAPA yang bukti perbaikannya menunggu pengecekan.',
      badge: 'NEED_VERIFICATION',
      icon: Clock,
      tone: 'amber',
      progress: percentage(waitingVerification.length, CAPA_ANALYTICS.length),
    },
    {
      label: 'Inspeksi Selesai',
      value: `${inspection.completed} / ${inspection.target}`,
      hint: `${inspectionPct}% target ${inspection.monthLabel}`,
      info: 'Capaian jumlah inspeksi dibanding target bulanan. Menunjukkan tingkat pemeriksaan yang sudah dilakukan.',
      badge: 'Target bulanan',
      icon: CheckCircle2,
      tone: 'lime',
      progress: inspectionPct,
    },
    {
      label: 'Pelapor Aktif',
      value: String(uniqueReporters),
      hint: 'Pelapor unik pada data insiden',
      info: 'Jumlah orang berbeda yang tercatat mengirim laporan insiden.',
      badge: 'Pelapor unik',
      icon: Users,
      tone: 'violet',
    },
  ];

  return (
    <div className="theme-luxe dashboard-grid-bg relative isolate -m-4 min-h-[calc(100vh-4rem)] p-3 sm:-m-6 sm:p-4 lg:-m-8 lg:p-5">
      <MainWatermarkPattern className="z-0" />

      <div className="relative z-10 space-y-3">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-bold tracking-tight text-text-heading">
                HSE Executive Command Center
              </h1>
              <Badge
                variant="success"
                className="border-lime-300/70 bg-lime-100/90 text-[11px] text-lime-800"
              >
                {roleMeta.label}
              </Badge>
            </div>
            <p className="mt-1 text-xs text-text-muted">
              Ringkasan harian lintas modul HSE untuk {currentUser.name}. Pantau
              insiden, CAPA, dan inspeksi dalam satu halaman.
            </p>
          </div>
          <Link to="/incident/create" className="shrink-0">
            <Button
              variant="outline"
              size="sm"
              className="rounded-full border-white/70 bg-white/80 px-4 shadow-sm backdrop-blur hover:bg-white"
            >
              <AlertTriangle className="h-4 w-4" />
              Lapor Insiden
            </Button>
          </Link>
        </div>

        <KpiSummaryGrid cards={kpiCards} compact />

        <SectionFrame
          id="insiden"
          title="Analitik Insiden"
          info="Pola lokasi, area, tren, departemen, dan pelapor mengikuti filter yang dipilih."
        >
          <div className="space-y-2">
            <IncidentDashboardFilterBar
              filter={incidentFilter}
              areaOptions={incidentAreaOptions}
              onChange={(next) =>
                setIncidentFilter({
                  ...next,
                  severity: 'ALL',
                  frequency: 'ALL',
                })
              }
              onReset={() => setIncidentFilter(getCurrentMonthIncidentFilter())}
              showAdvancedFilters={false}
            />

            {isIncidentsLoading ? (
              <Card>
                <CardContent className="p-10 text-center text-sm text-text-muted">
                  Memuat data insiden...
                </CardContent>
              </Card>
            ) : (
              <>
                <IncidentAnalyticsKpiCards records={filteredIncidentRecords} />
                <IncidentTrendChart records={filteredIncidentRecords} />
                <IncidentRankingCharts records={filteredIncidentRecords} />
              </>
            )}
          </div>
        </SectionFrame>

        <SectionFrame
          id="tindakan"
          title="Perlu Tindakan Segera"
          info="Approval insiden dan CAPA yang mendekati atau melewati tenggat."
        >
          <Card>
            <CardContent className="p-0">
              <div className="flex items-center justify-between border-b border-border-input px-5 py-3">
                <div>
                  <h3 className="text-sm font-bold text-text-heading">
                    Daftar Tindakan
                  </h3>
                  <p className="text-[10px] text-text-muted">
                    Approval insiden dan CAPA yang mendekati/melewati tenggat.
                  </p>
                </div>
                <Badge variant="warning">{actionItems.length} item</Badge>
              </div>

              {actionItems.length === 0 ? (
                <div className="flex flex-col items-center justify-center gap-2 p-8 text-center">
                  <CheckCircle2 className="h-6 w-6 text-brand-primary" />
                  <p className="text-sm font-semibold text-text-heading">
                    Tidak ada tindakan mendesak
                  </p>
                  <p className="text-xs text-text-muted">
                    Semua approval dan tenggat CAPA terkendali.
                  </p>
                </div>
              ) : (
                <ul className="divide-y divide-border-input">
                  {actionItems.map((item) => {
                    const Icon = item.icon;
                    return (
                      <li key={item.id}>
                        <Link
                          to={item.to}
                          className="flex items-center gap-3 px-4 py-2.5 transition-colors hover:bg-white/45"
                        >
                          <div
                            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${item.iconClass}`}
                          >
                            <Icon className="h-4 w-4" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-xs font-semibold text-text-heading">
                              {item.title}
                            </p>
                            <p className="truncate text-[10px] text-text-muted">
                              {item.meta}
                            </p>
                          </div>
                          <span
                            className={`hidden rounded-full border px-2 py-0.5 text-[10px] font-semibold sm:inline-flex ${item.badgeClass}`}
                          >
                            {item.badge}
                          </span>
                          <ArrowRight className="h-3.5 w-3.5 shrink-0 text-text-muted" />
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}
            </CardContent>
          </Card>
        </SectionFrame>
      </div>
    </div>
  );
}
