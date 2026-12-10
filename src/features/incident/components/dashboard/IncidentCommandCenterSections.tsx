import { useState, type ReactNode } from 'react';
import { ArrowLeft, ArrowRight, Info } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Badge, Button, Card, CardContent, CardHeader, CardTitle, Modal } from '@/components/ui';
import type { IncidentCommandCenterAnalytics } from '../../types';
import { IncidentRankingCharts } from './IncidentRankingCharts';
import { IncidentSummaryOverview } from './IncidentSummaryOverview';
import { IncidentTrendChart } from './IncidentTrendChart';

interface IncidentCommandCenterSectionsProps {
  analytics: IncidentCommandCenterAnalytics | null;
  latestPage: number;
  onLatestPageChange: (page: number) => void;
  map: ReactNode;
}

const EMPTY_ANALYTICS: IncidentCommandCenterAnalytics = {
  overview: {
    totalIncidents: 0,
    uniqueReporters: 0,
    guestReports: 0,
    pendingApproval: 0,
    approved: 0,
    criticalUnitDamage: 0,
    overdueCapas: 0,
    topArea: null,
  },
  trend: [],
  rankings: {
    locations: [],
    areas: [],
    departments: [],
    reporters: [],
  },
  alerts: {
    criticalUnitDamage: 0,
    pendingApproval: 0,
    overdueCapas: 0,
  },
  responseAging: {
    averageApprovalHours: null,
    approvalDurationSampleCount: 0,
    averageResponseHours: null,
    averageInvestigationHours: null,
    slaComplianceRate: null,
    agingBuckets: [
      { key: '0-7 hari', total: 0 },
      { key: '8-30 hari', total: 0 },
      { key: '>30 hari', total: 0 },
    ],
  },
  repeatClusters: {
    area: [],
    category: [],
    rootCause: [],
    equipment: [],
  },
  actualUnitDamage: {
    RINGAN: 0,
    SEDANG: 0,
    BERAT: 0,
    TIDAK_TERCATAT: 0,
  },
  rootCause: {
    byType: [],
    missingCount: 0,
  },
  capa: {
    total: 0,
    byStatus: {},
    overdue: 0,
    revisionRequests: 0,
    effectivenessRate: null,
    reopenedCount: null,
    overdueItems: [],
  },
  exposure: {
    available: false,
    missingFields: ['actual_work_hours', 'business_unit_hierarchy'],
  },
  supporting: {
    incidentTypes: [],
    injuryParts: [],
    equipment: [],
    reporterTypes: { EMPLOYEE: 0, GUEST: 0 },
    daysOfWeek: [],
    shiftDataAvailable: false,
    incidentHourAvailable: false,
  },
  dataQuality: {
    pendingApproval: 0,
    missingRootCause: 0,
    missingDocumentation: 0,
    missingInjuryDetails: 0,
    investigationRevisionCount: null,
  },
  latest: {
    data: [],
    currentPage: 1,
    lastPage: 1,
    total: 0,
    perPage: 10,
  },
};

function SectionFrame({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <section aria-labelledby={`command-${id}`} className="flex h-full flex-col gap-2">
      <div className="flex items-center gap-2.5 px-2 py-1.5">
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-xs font-bold text-emerald-800">
          {id}
        </span>
        <h2 id={`command-${id}`} className="text-base font-bold text-text-heading">
          {title}
        </h2>
      </div>
      {children}
    </section>
  );
}

function MetricTile({
  label,
  value,
  detail,
  tone = 'default',
}: {
  label: string;
  value: string | number;
  detail: string;
  tone?: 'default' | 'warning' | 'danger';
}) {
  const toneClass = tone === 'danger'
    ? 'border-red-200 bg-red-50 text-red-700'
    : tone === 'warning'
      ? 'border-amber-200 bg-amber-50 text-amber-800'
      : 'border-border-input bg-white text-text-heading';

  return (
    <div className={`rounded-xl border p-3 ${toneClass}`}>
      <p className="text-xs font-medium opacity-80">{label}</p>
      <p className="mt-1 text-xl font-bold tabular-nums">{value}</p>
      <p className="mt-1 text-[11px] opacity-75">{detail}</p>
    </div>
  );
}

function DataUnavailable({
  metric,
  reason,
  needed,
  className,
}: {
  metric: string;
  reason: string;
  needed: string;
  className?: string;
}) {
  return (
    <div className={`rounded-xl border border-border-input bg-white px-3 py-2 ${className ?? ''}`}>
      <div className="flex items-start justify-between gap-2">
        <p className="min-w-0 truncate text-xs font-semibold text-text-heading" title={metric}>
          {metric}
        </p>
        <Badge variant="warning" className="shrink-0 px-1.5 py-0 text-[10px]">
          Belum tersedia
        </Badge>
      </div>
      <div className="mt-1 flex items-start gap-2">
        <span className="text-base font-bold leading-none tabular-nums text-text-muted">0</span>
        <p className="min-w-0 text-[10px] leading-relaxed text-text-muted">
          {reason}{' '}
          <span className="font-medium text-text-heading">Butuh: {needed}</span>
        </p>
      </div>
    </div>
  );
}

function CompactList({
  title,
  items,
  compact = false,
  limit,
}: {
  title: string;
  items: { name: string; total: number }[];
  compact?: boolean;
  limit?: number;
}) {
  const visibleItems = limit ? items.slice(0, limit) : items;

  return (
    <Card>
      <CardHeader className={compact ? 'px-3 py-1.5' : undefined}>
        <CardTitle className={compact ? 'text-xs' : undefined}>{title}</CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        {visibleItems.length ? (
          <ul className="divide-y divide-border-input">
            {visibleItems.map((item) => (
              <li
                key={item.name}
                className={`flex items-center justify-between gap-3 ${compact ? 'px-3 py-1 text-[11px]' : 'px-5 py-3 text-sm'}`}
              >
                <span className="truncate text-text-heading">{item.name}</span>
                <Badge className={compact ? 'px-1.5 py-0 text-[10px]' : undefined}>{item.total}</Badge>
              </li>
            ))}
          </ul>
        ) : (
          <p className={`text-text-muted ${compact ? 'px-3 py-2 text-[11px]' : 'px-5 py-4 text-sm'}`}>
            Belum ada data pada filter ini.
          </p>
        )}
      </CardContent>
    </Card>
  );
}

function statusLabel(status: string) {
  if (status === 'PENDING_APPROVAL') return 'Menunggu approval';
  if (status === 'APPROVED') return 'Approved';
  return status.replace(/_/g, ' ');
}

export function IncidentCommandCenterSections({
  analytics,
  latestPage,
  onLatestPageChange,
  map,
}: IncidentCommandCenterSectionsProps) {
  const data = analytics ?? EMPTY_ANALYTICS;
  const { overview, alerts, responseAging, repeatClusters, rootCause, capa, supporting, latest } = data;
  const repeatLabels: Record<keyof typeof repeatClusters, string> = {
    area: 'Area',
    category: 'Kategori laporan',
    rootCause: 'Penyebab tercatat',
    equipment: 'Unit / peralatan',
  };
  const [isSupportingDetailOpen, setIsSupportingDetailOpen] = useState(false);

  return (
    <div className="space-y-4">
      <div className="grid gap-4 xl:grid-cols-3 xl:items-start">
        <div className="xl:col-span-2">
          <SectionFrame
            id="A"
            title="Lokasi Kejadian"
          >
            {map}
          </SectionFrame>
        </div>

        <IncidentSummaryOverview overview={overview} capaTotal={capa.total} compact />
      </div>

      <div className="grid gap-3 xl:grid-cols-2">
        <SectionFrame
          id="B"
          title="Supporting Analytics"
        >
          <IncidentTrendChart data={data.trend} compact />
          <IncidentRankingCharts rankings={data.rankings} compact />

          <button
            type="button"
            onClick={() => setIsSupportingDetailOpen(true)}
            className="flex items-center gap-1.5 rounded-xl border border-border-input bg-white/70 px-3 py-2 text-[11px] font-medium text-text-muted transition hover:text-text-heading"
          >
            <Info className="h-3.5 w-3.5" aria-hidden="true" />
            Detail pendukung lainnya
            <span className="ml-auto text-[10px]">Buka</span>
          </button>

          <Modal
            isOpen={isSupportingDetailOpen}
            onClose={() => setIsSupportingDetailOpen(false)}
            title="Detail pendukung lainnya"
            subtitle="Data pelengkap untuk Supporting Analytics."
            size="lg"
          >
            <div className="space-y-3">
              <div className="grid gap-2 sm:grid-cols-3">
                <CompactList compact limit={5} title="Jenis insiden" items={supporting.incidentTypes} />
                <CompactList compact limit={5} title="Bagian tubuh tercatat" items={supporting.injuryParts} />
                <CompactList compact limit={5} title="Unit / peralatan" items={supporting.equipment} />
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <Card>
                  <CardHeader className="px-3 py-1.5"><CardTitle className="text-xs">Pelapor</CardTitle></CardHeader>
                  <CardContent className="grid grid-cols-2 gap-2 p-2">
                    <MetricTile label="Karyawan" value={supporting.reporterTypes.EMPLOYEE} detail="Dari reporter_id bukan guest" />
                    <MetricTile label="Guest" value={supporting.reporterTypes.GUEST} detail="Reporter guest" />
                  </CardContent>
                </Card>
                <CompactList compact limit={7} title="Insiden berdasarkan hari" items={supporting.daysOfWeek.map((day) => ({ name: day.label, total: day.total }))} />
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <DataUnavailable metric="Distribusi per shift" reason="Laporan tidak memiliki shift saat kejadian." needed="incident_shift_id." />
                <DataUnavailable metric="Distribusi per jam" reason="incident_date hanya menyimpan tanggal, bukan waktu kejadian." needed="incident_occurred_at." />
              </div>
            </div>
          </Modal>
        </SectionFrame>

      <SectionFrame
        id="C"
        title="Critical Alerts"
      >
        <div className="grid gap-2 md:grid-cols-3">
          <MetricTile label="Kerusakan unit berat" value={alerts.criticalUnitDamage} detail="Berdasarkan damage_level unit" tone={alerts.criticalUnitDamage ? 'danger' : 'default'} />
          <MetricTile label="Laporan menunggu approval" value={alerts.pendingApproval} detail="Status PENDING_APPROVAL" tone={alerts.pendingApproval ? 'warning' : 'default'} />
          <MetricTile label="CAPA overdue" value={alerts.overdueCapas} detail="Status belum CLOSED dan due date lampau" tone={alerts.overdueCapas ? 'danger' : 'default'} />
        </div>
        <DataUnavailable
          metric="Fatality / HiPo alert"
          reason="Tidak ada outcome fatality atau potential severity yang dapat digunakan sebagai pemicu alert."
          needed="outcome korban dan klasifikasi potential severity yang disetujui."
        />
      </SectionFrame>

      <SectionFrame
        id="D"
        title="Response & Aging"
      >
        <div className="grid flex-1 gap-3 lg:grid-cols-2">
          <Card className="flex h-full flex-col">
            <CardHeader className="px-4 py-2"><CardTitle className="text-sm">Approval & umur laporan</CardTitle></CardHeader>
            <CardContent className="flex flex-1 flex-col gap-3 p-4">
              <div>
                <p className="text-[11px] font-medium text-text-muted">Rata-rata waktu approval</p>
                <p className="mt-1 text-2xl font-bold tabular-nums text-text-heading">
                  {responseAging.averageApprovalHours == null ? '—' : responseAging.averageApprovalHours}
                  {responseAging.averageApprovalHours != null && <span className="ml-1 text-sm font-semibold text-text-muted">jam</span>}
                </p>
                <p className="mt-1 text-[11px] text-text-muted">Dari {responseAging.approvalDurationSampleCount} laporan</p>
              </div>
              <div className="mt-auto">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <p className="text-[11px] font-medium text-text-muted">Laporan menunggu approval</p>
                  <span className="text-[11px] font-semibold text-text-heading">
                    {responseAging.agingBuckets.reduce((sum, bucket) => sum + bucket.total, 0)} laporan
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {responseAging.agingBuckets.map((bucket) => (
                    <div key={bucket.key} className="rounded-lg border border-border-input bg-slate-50/70 px-2 py-2 text-center">
                      <p className="text-lg font-bold tabular-nums text-text-heading">{bucket.total}</p>
                      <p className="text-[10px] text-text-muted">{bucket.key}</p>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
          <div className="flex h-full flex-col gap-3">
            <Card className="flex flex-1 flex-col justify-center px-4 py-3">
              <div className="flex items-start justify-between gap-2">
                <p className="text-xs font-semibold text-text-heading">Response time lapangan</p>
                <Badge variant="warning" className="shrink-0 px-1.5 py-0 text-[10px]">Belum tersedia</Badge>
              </div>
              <p className="mt-1.5 text-[11px] leading-relaxed text-text-muted">
                Waktu respons pertama belum tercatat pada laporan.
              </p>
            </Card>
            <Card className="flex flex-1 flex-col justify-center px-4 py-3">
              <div className="flex items-start justify-between gap-2">
                <p className="text-xs font-semibold text-text-heading">Durasi investigasi & SLA</p>
                <Badge variant="warning" className="shrink-0 px-1.5 py-0 text-[10px]">Belum tersedia</Badge>
              </div>
              <p className="mt-1.5 text-[11px] leading-relaxed text-text-muted">
                Waktu mulai/selesai investigasi dan target SLA belum tersedia.
              </p>
            </Card>
          </div>
        </div>
      </SectionFrame>

      <SectionFrame
        id="E"
        title="Repeat Incident Analysis"
      >
        <div className="grid flex-1 content-start gap-2 sm:grid-cols-2">
          {(Object.keys(repeatLabels) as (keyof typeof repeatClusters)[]).map((key) => (
            <Card key={key}>
              <CardHeader className="px-3 py-1.5"><CardTitle className="text-xs">Pengulangan berdasarkan {repeatLabels[key]}</CardTitle></CardHeader>
              <CardContent className="overflow-x-auto p-0">
                {repeatClusters[key].length ? (
                  <table className="min-w-full text-left text-[11px]">
                    <thead className="bg-slate-50 text-text-muted">
                      <tr><th className="px-3 py-1.5">Nilai</th><th className="px-2 py-1.5">Total</th><th className="px-2 py-1.5">30h</th><th className="px-2 py-1.5">90h</th><th className="px-2 py-1.5">180h</th></tr>
                    </thead>
                    <tbody className="divide-y divide-border-input">
                      {repeatClusters[key].slice(0, 3).map((row) => (
                        <tr key={row.name}>
                          <td className="max-w-36 truncate px-3 py-1.5 font-medium text-text-heading">{row.name}</td>
                          <td className="px-2 py-1.5">{row.total}</td>
                          <td className="px-2 py-1.5">{row.windows['30']}</td>
                          <td className="px-2 py-1.5">{row.windows['90']}</td>
                          <td className="px-2 py-1.5">{row.windows['180']}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : <p className="px-3 py-2 text-[11px] text-text-muted">Tidak ada pengulangan tercatat pada filter ini.</p>}
              </CardContent>
            </Card>
          ))}
        </div>
        <p className="text-[10px] text-text-muted">Menampilkan 3 nilai teratas per kategori.</p>
      </SectionFrame>
      </div>

      <div className="grid gap-3 xl:grid-cols-[0.6fr_1.4fr]">
        <SectionFrame
          id="F"
          title="Root Cause Analysis"
        >
          <div className="grid content-start gap-2">
            <CompactList compact limit={4} title="Penyebab tercatat" items={rootCause.byType} />
            <MetricTile label="Root cause approved belum tercatat" value={rootCause.missingCount} detail="Laporan APPROVED tanpa cause_type" tone={rootCause.missingCount ? 'warning' : 'default'} />
          </div>
          <DataUnavailable metric="Kategori faktor baku (manusia/proses/peralatan/lingkungan)" reason="cause_type berisi nilai bebas dan belum memiliki taxonomy tervalidasi." needed="master taxonomy root cause dan pemetaan data lama yang disetujui." />
        </SectionFrame>

        <SectionFrame
          id="G"
          title="Latest Incident Reports"
        >
        <Card className="flex h-full flex-col">
          <CardContent className="flex-1 p-0">
            {latest.data.length ? (
              <table className="w-full table-fixed text-left text-[11px]">
                <colgroup>
                  <col className="w-[15%]" />
                  <col className="w-[27%]" />
                  <col className="w-[14%]" />
                  <col className="w-[19%]" />
                  <col className="w-[12%]" />
                  <col className="w-[13%]" />
                </colgroup>
                <thead className="bg-slate-50 text-text-muted">
                  <tr>
                    <th className="px-3 py-1.5 font-medium">Kode / Tanggal</th>
                    <th className="px-2 py-1.5 font-medium">Area / Lokasi</th>
                    <th className="px-2 py-1.5 font-medium">Tipe / Kerusakan</th>
                    <th className="px-2 py-1.5 font-medium">Pelapor</th>
                    <th className="px-2 py-1.5 font-medium">Status</th>
                    <th className="px-2 py-1.5 font-medium">CAPA</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-input">
                  {latest.data.map((incident) => (
                    <tr key={incident.id}>
                      <td className="px-3 py-1.5">
                        <Link to={`/incident/${incident.id}`} className="block truncate font-semibold text-emerald-800 hover:underline">{incident.incidentCode}</Link>
                        <span className="block truncate text-[10px] text-text-muted">{incident.incidentDate ?? 'Tanggal tidak tercatat'}</span>
                      </td>
                      <td className="px-2 py-1.5">
                        <span className="block truncate text-text-heading" title={incident.areaName}>{incident.areaName}</span>
                        <span className="block truncate text-[10px] text-text-muted" title={incident.location ?? undefined}>{incident.location ?? 'Lokasi tidak tercatat'}</span>
                      </td>
                      <td className="px-2 py-1.5">
                        <span className="block truncate text-text-heading">{incident.incidentType.replace(/_/g, ' ')}</span>
                        <span className="block truncate text-[10px] text-text-muted">{incident.damageLevel ?? 'Tidak ada damage level'}</span>
                      </td>
                      <td className="px-2 py-1.5">
                        <span className="block truncate text-text-heading" title={incident.reporterName}>{incident.reporterName}</span>
                        <span className="block truncate text-[10px] text-text-muted">{incident.reporterType === 'GUEST' ? 'Guest' : incident.reporterDepartment ?? 'Departemen tidak tercatat'}</span>
                      </td>
                      <td className="px-2 py-1.5 text-[10px]">
                        <span className="block truncate" title={statusLabel(incident.status)}>{statusLabel(incident.status)}</span>
                      </td>
                      <td className="px-2 py-1.5 text-[10px] text-text-muted">
                        <span className="block truncate" title={incident.capaStatuses.length ? incident.capaStatuses.map(statusLabel).join(', ') : 'Belum ada CAPA'}>
                          {incident.capaStatuses.length ? incident.capaStatuses.map(statusLabel).join(', ') : 'Belum ada CAPA'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : <p className="px-4 py-6 text-xs text-text-muted">Tidak ada laporan pada filter aktif.</p>}
          </CardContent>
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border-input px-4 py-1.5 text-[11px] text-text-muted">
            <span>{latest.total} laporan · hal. {latest.currentPage}/{latest.lastPage}</span>
            <div className="flex gap-1.5">
              <Button variant="outline" size="sm" disabled={latestPage <= 1} onClick={() => onLatestPageChange(latestPage - 1)}><ArrowLeft className="h-4 w-4" />Sebelumnya</Button>
              <Button variant="outline" size="sm" disabled={latestPage >= latest.lastPage} onClick={() => onLatestPageChange(latestPage + 1)}>Berikutnya<ArrowRight className="h-4 w-4" /></Button>
            </div>
          </div>
        </Card>
      </SectionFrame>
      </div>
    </div>
  );
}
