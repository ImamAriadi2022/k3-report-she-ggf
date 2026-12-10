import { useState, type ReactNode } from 'react';
import { ArrowLeft, ArrowRight, CircleAlert, Info } from 'lucide-react';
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
  const { overview, alerts, responseAging, repeatClusters, actualUnitDamage, rootCause, capa, supporting, dataQuality, latest } = data;
  const repeatLabels: Record<keyof typeof repeatClusters, string> = {
    area: 'Area',
    category: 'Kategori laporan',
    rootCause: 'Penyebab tercatat',
    equipment: 'Unit / peralatan',
  };
  const damageTotal = Object.values(actualUnitDamage).reduce((sum, count) => sum + count, 0);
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
        <div className="grid flex-1 content-start gap-3 lg:grid-cols-2">
          <Card>
            <CardHeader><CardTitle>Approval dan umur laporan</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              <MetricTile
                label="Rata-rata laporan dibuat → approved"
                value={responseAging.averageApprovalHours == null ? '—' : `${responseAging.averageApprovalHours} jam`}
                detail={`Sampel ${responseAging.approvalDurationSampleCount} laporan; created_at sampai approved_at.`}
              />
              <div className="grid gap-2 sm:grid-cols-3">
                {responseAging.agingBuckets.map((bucket) => (
                  <MetricTile key={bucket.key} label={`Pending ${bucket.key}`} value={bucket.total} detail="Umur dari incident_date" />
                ))}
              </div>
            </CardContent>
          </Card>
          <div className="flex flex-col gap-3">
            <DataUnavailable metric="Response time lapangan" reason="Waktu kejadian dan waktu respons pertama tidak dicatat." needed="incident_occurred_at dan first_response_at." />
            <DataUnavailable metric="Durasi investigasi dan SLA compliance" reason="Tidak ada timestamp mulai/selesai investigasi atau definisi SLA." needed="investigation_started_at, investigation_closed_at, serta konfigurasi SLA." />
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

      <div className="grid gap-3 xl:grid-cols-2">
        <SectionFrame
          id="F"
          title="Potential vs Actual Severity"
        >
          <div className="grid flex-1 content-start gap-3 lg:grid-cols-2">
          <Card>
            <CardHeader><CardTitle>Kerusakan unit aktual</CardTitle></CardHeader>
            <CardContent className="grid gap-3 sm:grid-cols-2">
              <MetricTile label="Ringan" value={actualUnitDamage.RINGAN} detail="Damage level unit" />
              <MetricTile label="Sedang" value={actualUnitDamage.SEDANG} detail="Damage level unit" tone="warning" />
              <MetricTile label="Berat" value={actualUnitDamage.BERAT} detail="Damage level unit" tone="danger" />
              <MetricTile label="Damage level kosong" value={actualUnitDamage.TIDAK_TERCATAT} detail={`Dari ${damageTotal} laporan bertipe unit`} />
            </CardContent>
          </Card>
          <DataUnavailable metric="Potential severity dan actual harm level" reason="damage_level hanya menjelaskan kerusakan unit; tidak ada klasifikasi potensi atau tingkat cedera." needed="potential_severity, injury_outcome, serta definisi klasifikasi yang konsisten." />
        </div>
        </SectionFrame>

        <SectionFrame
          id="G"
          title="Root Cause Analysis"
        >
          <div className="grid flex-1 content-start gap-3 lg:grid-cols-2">
            <CompactList compact limit={4} title="Penyebab tercatat" items={rootCause.byType} />
            <MetricTile label="Root cause approved belum tercatat" value={rootCause.missingCount} detail="Laporan APPROVED tanpa cause_type" tone={rootCause.missingCount ? 'warning' : 'default'} />
          </div>
          <DataUnavailable metric="Kategori faktor baku (manusia/proses/peralatan/lingkungan)" reason="cause_type berisi nilai bebas dan belum memiliki taxonomy tervalidasi." needed="master taxonomy root cause dan pemetaan data lama yang disetujui." />
        </SectionFrame>

      </div>

      <SectionFrame
        id="H"
        title="Investigation Quality & Data Completeness"
      >
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <MetricTile label="Menunggu approval" value={dataQuality.pendingApproval} detail="Status PENDING_APPROVAL" />
          <MetricTile label="Root cause approved kosong" value={dataQuality.missingRootCause} detail="Field cause_type kosong pada laporan approved" tone={dataQuality.missingRootCause ? 'warning' : 'default'} />
          <MetricTile label="Tanpa dokumentasi" value={dataQuality.missingDocumentation} detail="Tidak ada foto dokumentasi terlampir" tone={dataQuality.missingDocumentation ? 'warning' : 'default'} />
          <MetricTile label="Data korban tidak lengkap" value={dataQuality.missingInjuryDetails} detail="Nama korban atau injury_part kosong" tone={dataQuality.missingInjuryDetails ? 'warning' : 'default'} />
        </div>
        <DataUnavailable metric="Investigasi dikembalikan untuk revisi" reason="Workflow revisi yang tersedia adalah CAPA, bukan status investigasi laporan." needed="event/reason revisi investigasi yang terhubung ke incident." />
      </SectionFrame>

      <SectionFrame
        id="I"
        title="Latest Incident Reports"
      >
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div><CardTitle>Laporan terbaru</CardTitle><p className="mt-1 text-xs text-text-muted">{latest.total} laporan pada filter aktif</p></div>
            <CircleAlert className="h-5 w-5 text-emerald-700" />
          </CardHeader>
          <CardContent className="overflow-x-auto p-0">
            {latest.data.length ? (
              <table className="min-w-[900px] w-full text-left text-xs">
                <thead className="bg-slate-50 text-text-muted"><tr><th className="px-4 py-2">Kode / Tanggal</th><th className="px-3 py-2">Area / Lokasi</th><th className="px-3 py-2">Tipe / Kerusakan</th><th className="px-3 py-2">Pelapor</th><th className="px-3 py-2">Status insiden</th><th className="px-3 py-2">Status CAPA</th></tr></thead>
                <tbody className="divide-y divide-border-input">{latest.data.map((incident) => (
                  <tr key={incident.id}>
                    <td className="px-4 py-2"><Link to={`/incident/${incident.id}`} className="font-semibold text-emerald-800 hover:underline">{incident.incidentCode}</Link><span className="block text-text-muted">{incident.incidentDate ?? 'Tanggal tidak tercatat'}</span></td>
                    <td className="px-3 py-2"><span>{incident.areaName}</span><span className="block text-text-muted">{incident.location ?? 'Lokasi tidak tercatat'}</span></td>
                    <td className="px-3 py-2"><span>{incident.incidentType.replace(/_/g, ' ')}</span><span className="block text-text-muted">{incident.damageLevel ?? 'Tidak ada damage level'}</span></td>
                    <td className="px-3 py-2"><span>{incident.reporterName}</span><span className="block text-text-muted">{incident.reporterType === 'GUEST' ? 'Guest' : incident.reporterDepartment ?? 'Departemen tidak tercatat'}</span></td>
                    <td className="px-3 py-2">{statusLabel(incident.status)}</td>
                    <td className="px-3 py-2">{incident.capaStatuses.length ? incident.capaStatuses.map(statusLabel).join(', ') : 'Belum ada CAPA'}</td>
                  </tr>
                ))}</tbody>
              </table>
            ) : <p className="px-5 py-6 text-sm text-text-muted">Tidak ada laporan pada filter aktif.</p>}
          </CardContent>
          <div className="flex items-center justify-between border-t border-border-input px-5 py-2 text-xs text-text-muted">
            <span>Halaman {latest.currentPage} dari {latest.lastPage}</span>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" disabled={latestPage <= 1} onClick={() => onLatestPageChange(latestPage - 1)}><ArrowLeft className="h-4 w-4" />Sebelumnya</Button>
              <Button variant="outline" size="sm" disabled={latestPage >= latest.lastPage} onClick={() => onLatestPageChange(latestPage + 1)}>Berikutnya<ArrowRight className="h-4 w-4" /></Button>
            </div>
          </div>
        </Card>
      </SectionFrame>
    </div>
  );
}
