import type { ReactNode } from 'react';
import { ArrowLeft, ArrowRight, CircleAlert, Info } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Badge, Button, Card, CardContent, CardHeader, CardTitle } from '@/components/ui';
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
  purpose,
  monitor,
  insight,
  action,
  children,
}: {
  id: string;
  title: string;
  purpose: string;
  monitor: string;
  insight: string;
  action: string;
  children: ReactNode;
}) {
  return (
    <section aria-labelledby={`command-${id}`} className="space-y-3">
      <div className="flex items-center gap-3">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-xs font-bold text-emerald-800">
          {id}
        </span>
        <h2 id={`command-${id}`} className="text-lg font-bold text-text-heading">
          {title}
        </h2>
      </div>
      <details className="group rounded-xl border border-border-input bg-white/70">
        <summary className="flex cursor-pointer list-none items-center gap-1.5 px-4 py-2 text-[11px] font-medium text-text-muted transition hover:text-text-heading">
          <Info className="h-3.5 w-3.5" aria-hidden="true" />
          Panduan analitik
          <span className="ml-auto text-[10px] text-text-muted group-open:hidden">Tampilkan</span>
          <span className="ml-auto hidden text-[10px] text-text-muted group-open:inline">Sembunyikan</span>
        </summary>
        <div className="grid gap-2 border-t border-border-input px-4 py-3 text-xs sm:grid-cols-2 xl:grid-cols-4">
          <p><span className="font-semibold text-text-heading">Tujuan:</span> {purpose}</p>
          <p><span className="font-semibold text-text-heading">Pantau oleh:</span> {monitor}</p>
          <p><span className="font-semibold text-text-heading">Insight:</span> {insight}</p>
          <p><span className="font-semibold text-text-heading">Tindak lanjut:</span> {action}</p>
        </div>
      </details>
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
    <div className={`rounded-xl border p-4 ${toneClass}`}>
      <p className="text-xs font-medium opacity-80">{label}</p>
      <p className="mt-1 text-2xl font-bold tabular-nums">{value}</p>
      <p className="mt-1 text-[11px] opacity-75">{detail}</p>
    </div>
  );
}

function DataUnavailable({
  metric,
  reason,
  needed,
}: {
  metric: string;
  reason: string;
  needed: string;
}) {
  return (
    <Card className="flex h-full flex-col">
      <CardHeader className="flex flex-row items-start justify-between gap-3 py-4">
        <div className="min-w-0">
          <CardTitle className="text-sm leading-snug">{metric}</CardTitle>
          <p className="mt-1 text-[11px] leading-relaxed text-text-muted">
            {reason}
          </p>
        </div>
        <Badge variant="warning" className="shrink-0">
          Belum tersedia
        </Badge>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col justify-between gap-3 pt-4">
        <p className="text-2xl font-bold tabular-nums text-text-muted">0</p>
        <p className="text-[11px] leading-relaxed text-text-muted">
          Agar dapat dihitung, sistem memerlukan:{' '}
          <span className="font-medium text-text-heading">{needed}</span>
        </p>
      </CardContent>
    </Card>
  );
}

function CompactList({
  title,
  items,
}: {
  title: string;
  items: { name: string; total: number }[];
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        {items.length ? (
          <ul className="divide-y divide-border-input">
            {items.map((item) => (
              <li key={item.name} className="flex items-center justify-between gap-3 px-5 py-3 text-sm">
                <span className="truncate text-text-heading">{item.name}</span>
                <Badge>{item.total}</Badge>
              </li>
            ))}
          </ul>
        ) : (
          <p className="px-5 py-4 text-sm text-text-muted">Belum ada data pada filter ini.</p>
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
  const { overview, alerts, responseAging, repeatClusters, actualUnitDamage, rootCause, capa, exposure, supporting, dataQuality, latest } = data;
  const repeatLabels: Record<keyof typeof repeatClusters, string> = {
    area: 'Area',
    category: 'Kategori laporan',
    rootCause: 'Penyebab tercatat',
    equipment: 'Unit / peralatan',
  };
  const damageTotal = Object.values(actualUnitDamage).reduce((sum, count) => sum + count, 0);
  const topDepartment = data.rankings.departments[0];
  const topCause = rootCause.byType[0];
  const latestIncident = latest.data[0];
  const overdueBucket = responseAging.agingBuckets.find((bucket) => bucket.key === '>30 hari');

  return (
    <div className="space-y-8">
      <IncidentSummaryOverview overview={overview} capaTotal={capa.total} />

      <SectionFrame
        id="B"
        title="Critical Alerts"
        purpose="Menyorot kondisi yang membutuhkan perhatian operasional."
        monitor="K3 Rep untuk area tanggung jawabnya; Super Admin untuk seluruh area."
        insight={`${alerts.criticalUnitDamage} kerusakan unit berat, ${alerts.pendingApproval} laporan menunggu approval, dan ${alerts.overdueCapas} CAPA overdue.`}
        action="Tinjau insiden unit berat, approval tertunda, dan CAPA yang lewat tenggat."
      >
        <div className="grid gap-3 md:grid-cols-3">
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
        id="C"
        title="Response & Aging"
        purpose="Memantau lamanya proses laporan dan umur laporan yang belum disetujui."
        monitor="K3 Rep dan Super Admin."
        insight={overdueBucket ? `${overdueBucket.total} laporan pending berumur lebih dari 30 hari; turnaround approval hanya dihitung dari timestamp yang tersedia.` : 'Aging laporan pending mengikuti incident_date.'}
        action="Periksa laporan pending pada bucket umur tertua; approval turnaround bukan response lapangan."
      >
        <div className="grid gap-4 lg:grid-cols-2">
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
          <div className="space-y-3">
            <DataUnavailable metric="Response time lapangan" reason="Waktu kejadian dan waktu respons pertama tidak dicatat." needed="incident_occurred_at dan first_response_at." />
            <DataUnavailable metric="Durasi investigasi dan SLA compliance" reason="Tidak ada timestamp mulai/selesai investigasi atau definisi SLA." needed="investigation_started_at, investigation_closed_at, serta konfigurasi SLA." />
          </div>
        </div>
      </SectionFrame>

      <SectionFrame
        id="D"
        title="Repeat Incident Analysis"
        purpose="Mengidentifikasi pengulangan berdasarkan nilai yang benar-benar tercatat."
        monitor="K3 Rep, pemilik area, dan Super Admin."
        insight={repeatClusters.area[0] ? `${repeatClusters.area[0].name} memiliki ${repeatClusters.area[0].total} laporan dalam rentang filter.` : 'Belum ada kelompok berulang pada filter ini.'}
        action="Gunakan hasil sebagai pemicu review; pengelompokan memakai kecocokan nilai persis, bukan kemiripan teks."
      >
        <div className="grid gap-4 xl:grid-cols-2">
          {(Object.keys(repeatLabels) as (keyof typeof repeatClusters)[]).map((key) => (
            <Card key={key}>
              <CardHeader><CardTitle>Pengulangan berdasarkan {repeatLabels[key]}</CardTitle></CardHeader>
              <CardContent className="overflow-x-auto p-0">
                {repeatClusters[key].length ? (
                  <table className="min-w-full text-left text-xs">
                    <thead className="bg-slate-50 text-text-muted">
                      <tr><th className="px-4 py-3">Nilai</th><th className="px-3 py-3">Total</th><th className="px-3 py-3">30 hari</th><th className="px-3 py-3">90 hari</th><th className="px-3 py-3">180 hari</th></tr>
                    </thead>
                    <tbody className="divide-y divide-border-input">
                      {repeatClusters[key].map((row) => (
                        <tr key={row.name}>
                          <td className="max-w-48 truncate px-4 py-3 font-medium text-text-heading">{row.name}</td>
                          <td className="px-3 py-3">{row.total}</td>
                          <td className="px-3 py-3">{row.windows['30']}</td>
                          <td className="px-3 py-3">{row.windows['90']}</td>
                          <td className="px-3 py-3">{row.windows['180']}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : <p className="px-5 py-4 text-sm text-text-muted">Tidak ada pengulangan tercatat pada filter ini.</p>}
              </CardContent>
            </Card>
          ))}
        </div>
        <DataUnavailable metric="Pola berdasarkan aktivitas kerja" reason="Aktivitas kerja saat insiden belum menjadi field terstruktur." needed="work_activity_id pada laporan insiden." />
      </SectionFrame>

      <SectionFrame
        id="E"
        title="Potential vs Actual Severity"
        purpose="Memisahkan dampak aktual dari potensi dampak agar keduanya tidak tertukar."
        monitor="K3 Rep dan Super Admin."
        insight={`${actualUnitDamage.BERAT} laporan memiliki damage level unit berat dari ${damageTotal} laporan bertipe unit.`}
        action="Gunakan distribusi aktual kerusakan unit hanya sebagai informasi aset, bukan tingkat keparahan cedera."
      >
        <div className="grid gap-4 lg:grid-cols-2">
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
        id="F"
        title="Root Cause Analysis"
        purpose="Melihat penyebab yang disimpan saat approval tanpa menafsirkan catatan bebas."
        monitor="K3 Rep dan Super Admin."
        insight={topCause ? `Cause type terbanyak yang tercatat: ${topCause.name} (${topCause.total}).` : 'Belum ada cause type pada insiden approved di filter ini.'}
        action="Lengkapi cause type yang kosong dan lakukan review pada kategori yang dominan."
      >
        <div className="grid gap-4 lg:grid-cols-2">
          <CompactList title="Penyebab tercatat" items={rootCause.byType} />
          <MetricTile label="Root cause approved belum tercatat" value={rootCause.missingCount} detail="Laporan APPROVED tanpa cause_type" tone={rootCause.missingCount ? 'warning' : 'default'} />
        </div>
        <DataUnavailable metric="Kategori faktor baku (manusia/proses/peralatan/lingkungan)" reason="cause_type berisi nilai bebas dan belum memiliki taxonomy tervalidasi." needed="master taxonomy root cause dan pemetaan data lama yang disetujui." />
      </SectionFrame>

      <SectionFrame
        id="G"
        title="Corrective Action & CAPA"
        purpose="Melihat status tindak lanjut yang terhubung ke insiden dan tenggatnya."
        monitor="K3 Rep, pemilik CAPA, dan Super Admin."
        insight={`${capa.overdue} CAPA overdue dari ${capa.total} CAPA terkait filter; ${capa.revisionRequests} permintaan revisi tercatat.`}
        action="Prioritaskan overdue, tindak lanjut permintaan revisi, lalu verifikasi bukti sebelum menutup CAPA."
      >
        <div className="grid gap-4 lg:grid-cols-[0.8fr_1.2fr]">
          <Card>
            <CardHeader><CardTitle>Status CAPA terkait filter</CardTitle></CardHeader>
            <CardContent className="space-y-2">
              {Object.entries(capa.byStatus).length ? Object.entries(capa.byStatus).map(([status, total]) => (
                <div key={status} className="flex items-center justify-between border-b border-border-input py-2 text-sm last:border-0">
                  <span>{status.replace(/_/g, ' ')}</span><Badge>{total}</Badge>
                </div>
              )) : <p className="text-sm text-text-muted">Tidak ada CAPA terkait.</p>}
              <p className="pt-2 text-xs text-text-muted">Permintaan revisi tercatat: {capa.revisionRequests}. Nilai ini menghitung log aksi yang menyebut revisi.</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle>CAPA melewati tenggat</CardTitle></CardHeader>
            <CardContent className="overflow-x-auto p-0">
              {capa.overdueItems.length ? (
                <table className="min-w-full text-left text-xs">
                  <thead className="bg-slate-50 text-text-muted"><tr><th className="px-4 py-3">CAPA / Insiden</th><th className="px-3 py-3">Tindak lanjut</th><th className="px-3 py-3">PIC</th><th className="px-3 py-3">Tenggat</th><th className="px-3 py-3">Prioritas</th><th className="px-3 py-3">Status</th></tr></thead>
                  <tbody className="divide-y divide-border-input">{capa.overdueItems.map((item) => (
                    <tr key={item.capaCode}><td className="px-4 py-3"><span className="font-semibold">{item.capaCode}</span><span className="block text-text-muted">{item.incidentCode ?? 'Tanpa insiden'}</span></td><td className="max-w-56 px-3 py-3">{item.description}</td><td className="px-3 py-3">{item.assigneeName ?? 'Belum ditugaskan'}</td><td className="px-3 py-3">{item.dueDate ?? '—'}</td><td className="px-3 py-3"><Badge variant={item.priority === 'HIGH' ? 'danger' : item.priority === 'MEDIUM' ? 'warning' : 'default'}>{item.priority}</Badge></td><td className="px-3 py-3">{item.status.replace(/_/g, ' ')}</td></tr>
                  ))}</tbody>
                </table>
              ) : <p className="px-5 py-4 text-sm text-text-muted">Tidak ada CAPA overdue pada filter ini.</p>}
            </CardContent>
          </Card>
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          <DataUnavailable metric="Effectiveness rate" reason="CLOSED berarti bukti diverifikasi, bukan terbukti efektif mencegah pengulangan." needed="hasil verifikasi efektivitas dan metode follow-up." />
          <DataUnavailable metric="CAPA reopened" reason="Status lifecycle tidak memiliki status reopened khusus." needed="reopen event/status pada riwayat CAPA." />
        </div>
      </SectionFrame>

      <SectionFrame
        id="H"
        title="Exposure & Organization Rates"
        purpose="Menghitung rate insiden berdasarkan jam paparan dan struktur organisasi."
        monitor="Super Admin dan pemilik data operasional."
        insight={exposure.available ? 'Data exposure tersedia untuk agregasi.' : `Rate belum dapat dihitung karena ${exposure.missingFields.join(' dan ')} belum tersedia.`}
        action="Jangan menerbitkan incident rate sampai denominator jam kerja tervalidasi."
      >
        <div className="grid gap-3 md:grid-cols-2">
          <DataUnavailable metric="Incident rate per jam kerja" reason="Jam kerja aktual belum tersimpan; attendance tiga hari bukan denominator yang sah untuk rate." needed={`${exposure.missingFields.join(', ')} per unit organisasi dan periode.`} />
          <DataUnavailable metric="Rate per business unit / estate / division" reason="Hierarki organisasi tersebut tidak tersedia sebagai relasi terstruktur." needed="business_unit_id, estate_id, division_id, dan mapping historis." />
        </div>
      </SectionFrame>

      <SectionFrame
        id="I"
        title="Supporting Analytics"
        purpose="Melihat distribusi tren, lokasi, departemen, pelapor, jenis insiden, dan bagian tubuh yang tercatat."
        monitor="K3 Rep dan Super Admin."
        insight={topDepartment ? `Departemen dengan laporan terbanyak: ${topDepartment.department} (${topDepartment.incidents}).` : 'Belum ada data departemen yang dapat dibandingkan.'}
        action="Gunakan pola untuk menentukan fokus inspeksi; validasi kelengkapan data sebelum menyimpulkan sebab."
      >
        <IncidentTrendChart data={data.trend} />
        <IncidentRankingCharts rankings={data.rankings} />
        <div className="grid gap-4 xl:grid-cols-3">
          <CompactList title="Jenis insiden" items={supporting.incidentTypes} />
          <CompactList title="Bagian tubuh tercatat" items={supporting.injuryParts} />
          <CompactList title="Unit / peralatan" items={supporting.equipment} />
        </div>
        <div className="grid gap-4 lg:grid-cols-2">
          <Card>
            <CardHeader><CardTitle>Pelapor</CardTitle></CardHeader>
            <CardContent className="grid grid-cols-2 gap-3">
              <MetricTile label="Karyawan" value={supporting.reporterTypes.EMPLOYEE} detail="Dari reporter_id bukan guest" />
              <MetricTile label="Guest" value={supporting.reporterTypes.GUEST} detail="Reporter guest" />
            </CardContent>
          </Card>
          <CompactList title="Insiden berdasarkan hari" items={supporting.daysOfWeek.map((day) => ({ name: day.label, total: day.total }))} />
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          <DataUnavailable metric="Distribusi per shift" reason="Laporan tidak memiliki shift saat kejadian." needed="incident_shift_id." />
          <DataUnavailable metric="Distribusi per jam" reason="incident_date hanya menyimpan tanggal, bukan waktu kejadian." needed="incident_occurred_at." />
        </div>
      </SectionFrame>

      <SectionFrame
        id="J"
        title="Peta Risiko Area"
        purpose="Menampilkan sebaran dan skor insiden pada boundary area yang tersimpan."
        monitor="K3 Rep dan Super Admin; editor boundary mengikuti izin Developer yang sudah ada."
        insight={overview.topArea ? `Area dengan volume tertinggi pada filter ini: ${overview.topArea.name} (${overview.topArea.count}).` : 'Peta tidak memiliki area dengan insiden pada filter ini.'}
        action="Gunakan filter global untuk membandingkan area dan klik polygon untuk detail insiden."
      >
        {map}
      </SectionFrame>

      <SectionFrame
        id="K"
        title="Investigation Quality & Data Completeness"
        purpose="Menemukan laporan yang belum lengkap agar analisis dan tindak lanjut dapat dipercaya."
        monitor="K3 Rep dan Super Admin."
        insight={`${dataQuality.missingRootCause} root cause approved, ${dataQuality.missingDocumentation} dokumentasi, dan ${dataQuality.missingInjuryDetails} detail korban belum lengkap.`}
        action="Lengkapi penyebab, dokumentasi, dan informasi korban yang belum tercatat."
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
        id="L"
        title="Latest Incident Reports"
        purpose="Meninjau laporan terbaru beserta status approval dan status CAPA terkait."
        monitor="K3 Rep dan Super Admin."
        insight={latestIncident ? `Laporan terbaru pada hasil filter adalah ${latestIncident.incidentCode} (${latestIncident.incidentDate ?? 'tanggal tidak tercatat'}).` : 'Belum ada laporan pada hasil filter.'}
        action="Buka laporan untuk memeriksa kronologi, bukti, dan penanggung jawab."
      >
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div><CardTitle>Laporan terbaru</CardTitle><p className="mt-1 text-xs text-text-muted">{latest.total} laporan pada filter aktif</p></div>
            <CircleAlert className="h-5 w-5 text-emerald-700" />
          </CardHeader>
          <CardContent className="overflow-x-auto p-0">
            {latest.data.length ? (
              <table className="min-w-[900px] w-full text-left text-xs">
                <thead className="bg-slate-50 text-text-muted"><tr><th className="px-4 py-3">Kode / Tanggal</th><th className="px-3 py-3">Area / Lokasi</th><th className="px-3 py-3">Tipe / Kerusakan</th><th className="px-3 py-3">Pelapor</th><th className="px-3 py-3">Status insiden</th><th className="px-3 py-3">Status CAPA</th></tr></thead>
                <tbody className="divide-y divide-border-input">{latest.data.map((incident) => (
                  <tr key={incident.id}>
                    <td className="px-4 py-3"><Link to={`/incident/${incident.id}`} className="font-semibold text-emerald-800 hover:underline">{incident.incidentCode}</Link><span className="block text-text-muted">{incident.incidentDate ?? 'Tanggal tidak tercatat'}</span></td>
                    <td className="px-3 py-3"><span>{incident.areaName}</span><span className="block text-text-muted">{incident.location ?? 'Lokasi tidak tercatat'}</span></td>
                    <td className="px-3 py-3"><span>{incident.incidentType.replace(/_/g, ' ')}</span><span className="block text-text-muted">{incident.damageLevel ?? 'Tidak ada damage level'}</span></td>
                    <td className="px-3 py-3"><span>{incident.reporterName}</span><span className="block text-text-muted">{incident.reporterType === 'GUEST' ? 'Guest' : incident.reporterDepartment ?? 'Departemen tidak tercatat'}</span></td>
                    <td className="px-3 py-3">{statusLabel(incident.status)}</td>
                    <td className="px-3 py-3">{incident.capaStatuses.length ? incident.capaStatuses.map(statusLabel).join(', ') : 'Belum ada CAPA'}</td>
                  </tr>
                ))}</tbody>
              </table>
            ) : <p className="px-5 py-6 text-sm text-text-muted">Tidak ada laporan pada filter aktif.</p>}
          </CardContent>
          <div className="flex items-center justify-between border-t border-border-input px-5 py-3 text-xs text-text-muted">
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
