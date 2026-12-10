import { useEffect, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { ArrowLeft, ArrowRight, Info, Maximize2, X } from 'lucide-react';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { Link } from 'react-router-dom';
import { Badge, Button, Card, CardContent, CardHeader, CardTitle, Modal } from '@/components/ui';
import type { IncidentCommandCenterAnalytics } from '../../types';
import { InfoButton, InfoHeader } from './InfoHint';
import { IncidentRankingCharts } from './IncidentRankingCharts';
import { IncidentSummaryOverview } from './IncidentSummaryOverview';
import { IncidentTrendChart } from './IncidentTrendChart';

interface IncidentCommandCenterSectionsProps {
  analytics: IncidentCommandCenterAnalytics | null;
  latestPage: number;
  onLatestPageChange: (page: number) => void;
  map: ReactNode;
}

const AGING_COLORS = ['#84B819', '#F59E0B', '#EF4444'];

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
  action,
  info,
  children,
}: {
  id: string;
  title: string;
  action?: ReactNode;
  info?: string;
  children: ReactNode;
}) {
  return (
    <section aria-labelledby={`command-${id}`} className="flex h-full flex-col gap-2">
      <div className="flex items-center gap-2.5 px-2 py-1.5">
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-lime-200 via-[#84B819] to-emerald-500 text-xs font-bold text-emerald-950 shadow-[0_6px_14px_-6px_rgba(101,163,13,0.9)]">
          {id}
        </span>
        <h2 id={`command-${id}`} className="text-base font-bold tracking-tight text-text-heading">
          {title}
        </h2>
        {(action || info) && (
          <div className="ml-auto flex items-center gap-2">
            {action}
            {info && (
              <InfoButton
                label={title}
                description={info}
              />
            )}
          </div>
        )}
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
  info,
}: {
  label: string;
  value: string | number;
  detail: string;
  tone?: 'default' | 'warning' | 'danger';
  info?: string;
}) {
  const toneClass = tone === 'danger'
    ? 'border-rose-200/70 bg-rose-50/60 text-rose-700'
    : tone === 'warning'
      ? 'border-amber-200/70 bg-amber-50/60 text-amber-800'
      : 'border-white/80 bg-white/55 text-text-heading';

  return (
    <div className={`rounded-xl border p-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.7)] backdrop-blur-sm ${toneClass}`}>
      <div className="flex items-start justify-between gap-2">
        <p className="text-xs font-medium opacity-80">{label}</p>
        {info && (
          <InfoButton
            label={label}
            description={info}
          />
        )}
      </div>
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
    <div className={`rounded-xl border border-white/80 bg-white/55 px-3 py-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.7)] backdrop-blur-sm ${className ?? ''}`}>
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
  info,
}: {
  title: string;
  items: { name: string; total: number }[];
  compact?: boolean;
  limit?: number;
  info?: string;
}) {
  const visibleItems = limit ? items.slice(0, limit) : items;
  const max = Math.max(1, ...visibleItems.map((item) => item.total));

  return (
    <Card className="flex h-full flex-col">
      <CardHeader className={compact ? 'px-3 py-1.5' : undefined}>
        {info ? (
          <InfoHeader label={title} description={info}>
            <CardTitle className={compact ? 'text-xs' : undefined}>{title}</CardTitle>
          </InfoHeader>
        ) : (
          <CardTitle className={compact ? 'text-xs' : undefined}>{title}</CardTitle>
        )}
      </CardHeader>
      <CardContent className="flex-1 p-0">
        {visibleItems.length ? (
          <ul className={`space-y-1.5 ${compact ? 'px-3 py-2' : 'px-4 py-3'}`}>
            {visibleItems.map((item) => (
              <li key={item.name}>
                <div className={`flex items-center justify-between gap-2 ${compact ? 'text-[11px]' : 'text-sm'}`}>
                  <span className="min-w-0 truncate text-text-heading" title={item.name}>{item.name}</span>
                  <span className="shrink-0 font-semibold tabular-nums text-text-heading">{item.total}</span>
                </div>
                <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-[#84B819]/80"
                    style={{ width: `${Math.max(4, Math.round((item.total / max) * 100))}%` }}
                  />
                </div>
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
    area: 'Per Area',
    category: 'Per Kategori',
    rootCause: 'Per Penyebab',
    equipment: 'Per Unit',
  };
  const repeatDescriptions: Record<keyof typeof repeatClusters, string> = {
    area: 'Menampilkan area yang mengalami insiden berulang. Membantu menentukan lokasi yang perlu diawasi lebih dekat.',
    category: 'Menampilkan kategori insiden yang berulang. Membantu mengenali jenis kejadian yang perlu dicegah.',
    rootCause: 'Menampilkan penyebab yang tercatat berulang. Membantu mengarahkan tindakan pencegahan pada akar masalah.',
    equipment: 'Menampilkan unit atau peralatan yang berulang kali terkait insiden. Membantu menentukan kebutuhan inspeksi atau perawatan.',
  };
  const [isSupportingDetailOpen, setIsSupportingDetailOpen] = useState(false);
  const [isMapOpen, setIsMapOpen] = useState(false);

  useEffect(() => {
    if (!isMapOpen) return;
    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsMapOpen(false);
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isMapOpen]);
  const totalAgingPending = responseAging.agingBuckets.reduce((sum, bucket) => sum + bucket.total, 0);

  return (
    <div className="space-y-4">
      <div className="grid gap-3 xl:grid-cols-[1.55fr_1fr]">
        <IncidentSummaryOverview overview={overview} capaTotal={capa.total} compact />

        <div className="min-w-0">
          <SectionFrame
            id="A"
            title="Lokasi Kejadian"
            info="Peta menunjukkan lokasi dan jumlah insiden sesuai filter. Gunakan untuk menemukan area yang perlu diprioritaskan dalam pemeriksaan."
            action={
              <button
                type="button"
                onClick={() => setIsMapOpen(true)}
                className="inline-flex items-center gap-1 rounded-full border border-white/70 bg-white/70 px-2.5 py-1 text-[10px] font-semibold text-text-heading shadow-sm backdrop-blur transition-colors hover:bg-white"
              >
                <Maximize2 className="h-3 w-3 text-brand-primary" />
                Perbesar
              </button>
            }
          >
            {map}
          </SectionFrame>
        </div>
      </div>

      <div className="grid gap-3 xl:grid-cols-2">
        <SectionFrame
          id="B"
          title="Tren & Peringkat"
        >
          <IncidentTrendChart data={data.trend} compact accentColor="#84B819" />
          <IncidentRankingCharts rankings={data.rankings} compact />

          <button
            type="button"
            onClick={() => setIsSupportingDetailOpen(true)}
            className="flex items-center gap-1.5 rounded-xl border border-border-input bg-white/70 px-3 py-2 text-[11px] font-medium text-text-muted transition hover:text-text-heading"
          >
            <Info className="h-3.5 w-3.5" aria-hidden="true" />
            Detail Lainnya
            <span className="ml-auto text-[10px]">Buka</span>
          </button>

          {createPortal(
          <Modal
            isOpen={isSupportingDetailOpen}
            onClose={() => setIsSupportingDetailOpen(false)}
            title="Detail Lainnya"
            subtitle="Data pelengkap untuk tren dan peringkat insiden."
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
          </Modal>,
          document.body
          )}
        </SectionFrame>

      <SectionFrame
        id="C"
        title="Peringatan Kritis"
      >
        <div className="grid gap-2 md:grid-cols-3">
          <MetricTile
            label="Kerusakan Berat"
            value={alerts.criticalUnitDamage}
            detail="Berdasarkan tingkat kerusakan unit."
            tone={alerts.criticalUnitDamage ? 'danger' : 'default'}
            info="Jumlah insiden dengan kerusakan unit berat. Membantu mengidentifikasi kejadian yang memerlukan perhatian segera."
          />
          <MetricTile
            label="Menunggu Approval"
            value={alerts.pendingApproval}
            detail="Status PENDING_APPROVAL"
            tone={alerts.pendingApproval ? 'warning' : 'default'}
            info="Jumlah laporan yang belum disetujui. Membantu memantau antrean laporan yang perlu ditinjau."
          />
          <MetricTile
            label="CAPA Terlambat"
            value={alerts.overdueCapas}
            detail="Status belum CLOSED dan melewati tenggat."
            tone={alerts.overdueCapas ? 'danger' : 'default'}
            info="Jumlah tindakan perbaikan yang belum selesai setelah tanggal tenggat. Membantu menentukan tindak lanjut yang perlu dipercepat."
          />
        </div>
        <DataUnavailable
          metric="Fatality/HiPo"
          reason="Tidak ada outcome fatality atau potential severity yang dapat digunakan sebagai pemicu alert."
          needed="outcome korban dan klasifikasi potential severity yang disetujui."
        />
      </SectionFrame>

      <SectionFrame
        id="D"
        title="Respons & Umur"
      >
        <div className="grid flex-1 gap-3 lg:grid-cols-2">
          <Card className="flex h-full flex-col">
            <CardHeader className="px-4 py-2">
              <InfoHeader
                label="Approval & Umur"
                description="Bagian ini merangkum rata-rata waktu persetujuan dan umur laporan yang masih menunggu. Gunakan untuk melihat antrean yang perlu segera ditinjau."
              >
                <CardTitle className="text-sm">Approval & Umur</CardTitle>
              </InfoHeader>
            </CardHeader>
            <CardContent className="flex flex-1 flex-col gap-3 p-4">
              <div>
                <p className="text-[11px] font-medium text-text-muted">Rata-rata Approval</p>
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
                    {totalAgingPending} laporan
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="relative h-[112px] w-[112px] shrink-0">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={responseAging.agingBuckets.map((bucket) => ({ name: bucket.key, value: bucket.total }))}
                          dataKey="value"
                          nameKey="name"
                          innerRadius={34}
                          outerRadius={52}
                          paddingAngle={2}
                          strokeWidth={0}
                        >
                          {responseAging.agingBuckets.map((bucket, index) => (
                            <Cell key={bucket.key} fill={AGING_COLORS[index % AGING_COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip formatter={(value) => [`${value} laporan`, 'Jumlah']} />
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                      <span className="text-base font-bold tabular-nums text-text-heading">{totalAgingPending}</span>
                      <span className="text-[9px] text-text-muted">pending</span>
                    </div>
                  </div>
                  <ul className="min-w-0 flex-1 space-y-1">
                    {responseAging.agingBuckets.map((bucket, index) => (
                      <li key={bucket.key} className="flex items-center justify-between gap-2 text-[11px]">
                        <span className="flex min-w-0 items-center gap-1.5">
                          <span className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: AGING_COLORS[index % AGING_COLORS.length] }} />
                          <span className="truncate text-text-heading">{bucket.key}</span>
                        </span>
                        <span className="shrink-0 font-semibold tabular-nums text-text-heading">{bucket.total}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
          <div className="flex h-full flex-col gap-3">
            <Card className="flex flex-1 flex-col justify-center px-4 py-3">
              <div className="flex items-start justify-between gap-2">
                <p className="text-xs font-semibold text-text-heading">Respons Lapangan</p>
                <Badge variant="warning" className="shrink-0 px-1.5 py-0 text-[10px]">Belum tersedia</Badge>
              </div>
              <p className="mt-1.5 text-[11px] leading-relaxed text-text-muted">
                Waktu respons pertama belum tercatat pada laporan.
              </p>
            </Card>
            <Card className="flex flex-1 flex-col justify-center px-4 py-3">
              <div className="flex items-start justify-between gap-2">
                <p className="text-xs font-semibold text-text-heading">Durasi Investigasi</p>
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
        title="Insiden Berulang"
      >
        <div className="grid flex-1 content-start gap-2 sm:grid-cols-2">
          {(Object.keys(repeatLabels) as (keyof typeof repeatClusters)[]).map((key) => {
            const rows = repeatClusters[key].slice(0, 3);
            return (
              <Card key={key} className="flex h-full flex-col">
                <CardHeader className="px-3 py-1.5">
                  <InfoHeader
                    label={repeatLabels[key]}
                    description={repeatDescriptions[key]}
                  >
                    <CardTitle className="text-xs">{repeatLabels[key]}</CardTitle>
                  </InfoHeader>
                </CardHeader>
                <CardContent className="flex-1 space-y-3 p-3">
                  {rows.length ? rows.map((row) => {
                    const bands = [
                      { key: 'recent', label: '≤30 hari', value: row.windows['30'], color: 'bg-[#84B819]' },
                      { key: 'mid', label: '31–90 hari', value: Math.max(0, row.windows['90'] - row.windows['30']), color: 'bg-orange-500' },
                      { key: 'late', label: '91–180 hari', value: Math.max(0, row.windows['180'] - row.windows['90']), color: 'bg-teal-500' },
                      { key: 'old', label: '>180 hari', value: Math.max(0, row.total - row.windows['180']), color: 'bg-slate-400' },
                    ];
                    return (
                      <div key={row.name}>
                        <div className="flex items-center justify-between gap-2 text-[11px]">
                          <span className="min-w-0 truncate font-medium text-text-heading" title={row.name}>{row.name}</span>
                          <span className="shrink-0 font-semibold tabular-nums text-text-heading">{row.total}</span>
                        </div>
                        <div className="mt-1 flex h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                          {bands.filter((band) => band.value > 0).map((band) => (
                            <div
                              key={band.key}
                              className={`h-full ${band.color}`}
                              style={{ width: `${(band.value / Math.max(1, row.total)) * 100}%` }}
                              title={`${band.label}: ${band.value} kejadian`}
                            />
                          ))}
                        </div>
                      </div>
                    );
                  }) : <p className="text-[11px] text-text-muted">Tidak ada pengulangan tercatat pada filter ini.</p>}
                </CardContent>
              </Card>
            );
          })}
        </div>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-text-muted">
          <span className="font-medium text-text-heading">Usia kejadian:</span>
          {[
            { label: '≤30 hari', color: 'bg-[#84B819]' },
            { label: '31–90 hari', color: 'bg-orange-500' },
            { label: '91–180 hari', color: 'bg-teal-500' },
            { label: '>180 hari', color: 'bg-slate-400' },
          ].map((item) => (
            <span key={item.label} className="inline-flex items-center gap-1">
              <span className={`h-2 w-2 rounded-full ${item.color}`} />
              {item.label}
            </span>
          ))}
          <span className="ml-auto">3 teratas per kategori</span>
        </div>
      </SectionFrame>
      </div>

      <div className="grid gap-3 xl:grid-cols-[0.6fr_1.4fr]">
        <SectionFrame
          id="F"
          title="Akar Masalah"
        >
          <div className="grid content-start gap-2">
            <CompactList
              compact
              limit={4}
              title="Penyebab"
              items={rootCause.byType}
              info="Daftar penyebab yang tercatat pada laporan. Membantu melihat faktor yang paling sering berkontribusi pada insiden."
            />
            <MetricTile
              label="Tanpa Penyebab"
              value={rootCause.missingCount}
              detail="Laporan APPROVED tanpa cause_type"
              tone={rootCause.missingCount ? 'warning' : 'default'}
              info="Jumlah laporan yang sudah disetujui tetapi belum memiliki penyebab. Membantu menemukan data yang perlu dilengkapi."
            />
          </div>
          <DataUnavailable metric="Kategori Faktor" reason="cause_type berisi nilai bebas dan belum memiliki taxonomy tervalidasi." needed="master taxonomy root cause dan pemetaan data lama yang disetujui." />
        </SectionFrame>

        <SectionFrame
          id="G"
          title="Laporan Terbaru"
          info="Tabel ini menampilkan laporan terbaru pada filter aktif beserta area, tipe, pelapor, status, dan tindak lanjut CAPA. Gunakan untuk membuka detail laporan dan memeriksa progresnya."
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
                <thead className="bg-white/40 text-text-muted">
                  <tr>
                    <th className="px-3 py-1.5 font-medium">Kode</th>
                    <th className="px-2 py-1.5 font-medium">Area</th>
                    <th className="px-2 py-1.5 font-medium">Tipe</th>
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

      {isMapOpen && createPortal(
        <div
          className="fixed inset-0 z-[1200] flex items-center justify-center bg-slate-900/60 p-3 backdrop-blur-sm sm:p-6"
          onClick={() => setIsMapOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Peta Lokasi Kejadian"
        >
          <div
            className="flex h-[88vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-white/70 bg-white/95 shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 border-b border-border-input px-4 py-2.5">
              <div className="flex items-center gap-2.5">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-lime-200 via-[#84B819] to-emerald-500 text-xs font-bold text-emerald-950">
                  A
                </span>
                <h2 className="text-base font-bold tracking-tight text-text-heading">
                  Lokasi Kejadian
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setIsMapOpen(false)}
                aria-label="Tutup peta"
                className="rounded-full p-1.5 text-text-muted transition-colors hover:bg-slate-100 hover:text-text-heading"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex min-h-0 flex-1 flex-col p-2">
              {map}
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}




