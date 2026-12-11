import { useEffect, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowLeft,
  ArrowRight,
  Maximize2,
  X,
} from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui';
import { InfoButton, InfoHeader, InfoNote } from '@/components/dashboard/InfoHint';
import { INSPECTION_CATEGORY_META, type InspectionReport } from '../../types';
import type { InspectionDashboardAnalytics } from './inspectionDashboardAnalytics';
import { InspectionRankingPanels } from './InspectionRankingPanels';
import { InspectionSummaryOverview } from './InspectionSummaryOverview';
import { InspectionTrendChart } from './InspectionTrendChart';

interface InspectionCommandCenterSectionsProps {
  analytics: InspectionDashboardAnalytics;
  latestPage: number;
  onLatestPageChange: (page: number) => void;
  onOpenDetail: (report: InspectionReport) => void;
  map: ReactNode;
}

const LATEST_PER_PAGE = 5;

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
  const [infoOpen, setInfoOpen] = useState(false);
  const noteId = `inspection-section-info-${id}`;

  return (
    <section aria-labelledby={`inspection-command-${id}`} className="flex h-full flex-col gap-2">
      <div className="flex items-center gap-2.5 px-2 py-1.5">
        <h2
          id={`inspection-command-${id}`}
          className="text-base font-bold tracking-tight text-text-heading"
        >
          {title}
        </h2>
        {(action || info) && (
          <div className="ml-auto flex items-center gap-2">
            {action}
            {info && (
              <InfoButton
                label={title}
                open={infoOpen}
                onToggle={() => setInfoOpen((current) => !current)}
                controlsId={noteId}
              />
            )}
          </div>
        )}
      </div>
      {info && (
        <InfoNote open={infoOpen} id={noteId} className="mx-2 mt-0">
          {info}
        </InfoNote>
      )}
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
  const [infoOpen, setInfoOpen] = useState(false);
  const noteId = `inspection-metric-info-${label
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')}`;
  const toneClass =
    tone === 'danger'
      ? 'border-rose-200/70 bg-rose-50/60 text-rose-700'
      : tone === 'warning'
        ? 'border-amber-200/70 bg-amber-50/60 text-amber-800'
        : 'border-white/80 bg-white/55 text-text-heading';

  return (
    <div
      className={`rounded-xl border p-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.7)] backdrop-blur-sm ${toneClass}`}
    >
      <div className="flex items-start justify-between gap-2">
        <p className="text-xs font-medium opacity-80">{label}</p>
        {info && (
          <InfoButton
            label={label}
            open={infoOpen}
            onToggle={() => setInfoOpen((current) => !current)}
            controlsId={noteId}
          />
        )}
      </div>
      <p className="mt-1 text-xl font-bold tabular-nums">{value}</p>
      <p className="mt-1 text-[11px] opacity-75">{detail}</p>
      {info && (
        <InfoNote
          open={infoOpen}
          id={noteId}
          className="mt-2 border-[#84B819]/20 bg-white/50 text-[10px] text-current"
        >
          {info}
        </InfoNote>
      )}
    </div>
  );
}

function statusLabel(status: InspectionReport['status']) {
  return status === 'SELESAI' ? 'Aman' : 'Perlu Tindak Lanjut';
}

function formatDate(value: string) {
  return new Date(`${value}T00:00:00`).toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function InspectionCommandCenterSections({
  analytics,
  latestPage,
  onLatestPageChange,
  onOpenDetail,
  map,
}: InspectionCommandCenterSectionsProps) {
  const [isMapOpen, setIsMapOpen] = useState(false);
  const lastPage = Math.max(
    1,
    Math.ceil(analytics.latest.length / LATEST_PER_PAGE)
  );
  const safePage = Math.min(latestPage, lastPage);
  const latestRows = analytics.latest.slice(
    (safePage - 1) * LATEST_PER_PAGE,
    safePage * LATEST_PER_PAGE
  );

  useEffect(() => {
    if (!isMapOpen) return;
    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsMapOpen(false);
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isMapOpen]);

  return (
    <div className="space-y-4">
      <div className="min-w-0 h-[min(42vh,380px)] min-h-[280px]">
        <SectionFrame
          id="A"
          title="Sebaran Area"
          info="Peta menunjukkan area yang sudah diinspeksi beserta jumlah temuan pada filter aktif. Warna merah menandai area dengan temuan yang perlu ditindaklanjuti."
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

      <InspectionSummaryOverview analytics={analytics} compact />

      <SectionFrame id="B" title="Tren & Peringkat">
        <div className="space-y-2">
          <InspectionTrendChart trend={analytics.trend} compact />
          <InspectionRankingPanels
            areaCounts={analytics.areaCounts}
            categoryCounts={analytics.categoryCounts.map((category) => ({
              name: category.name,
              total: category.total,
            }))}
            inspectorCounts={analytics.inspectorCounts}
            statusCounts={analytics.statusCounts.map((status) => ({
              name: status.name,
              total: status.total,
            }))}
          />
        </div>
      </SectionFrame>

      <SectionFrame id="C" title="Peringatan Kritis">
        <div className="grid gap-2 md:grid-cols-2 xl:grid-cols-4">
          <MetricTile
            label="Perlu Tindak Lanjut"
            value={analytics.followUp}
            detail="Inspeksi dengan temuan tidak aman."
            tone={analytics.followUp ? 'warning' : 'default'}
            info="Jumlah inspeksi yang memiliki minimal satu temuan tidak aman. Inspeksi ini perlu ditindaklanjuti dengan CAPA atau perbaikan langsung."
          />
          <MetricTile
            label="Temuan Tidak Aman"
            value={analytics.checklist.unsafe}
            detail="Butir checklist berstatus TIDAK_AMAN."
            tone={analytics.checklist.unsafe ? 'danger' : 'default'}
            info="Jumlah butir checklist yang dinilai tidak aman pada filter aktif. Menunjukkan banyaknya kondisi yang perlu diperbaiki."
          />
          <MetricTile
            label="Temuan Tanpa Catatan"
            value={analytics.unsafeWithoutNotes}
            detail="Temuan tidak aman tanpa keterangan."
            tone={analytics.unsafeWithoutNotes ? 'warning' : 'default'}
            info="Temuan tidak aman yang belum dilengkapi catatan. Catatan penting agar perbaikan dapat ditindaklanjuti dengan jelas."
          />
          <MetricTile
            label="Area Belum Diinspeksi"
            value={analytics.uninspectedAreas}
            detail="Area aktif tanpa inspeksi pada filter ini."
            tone={analytics.uninspectedAreas ? 'warning' : 'default'}
            info="Jumlah area aktif yang belum memiliki laporan inspeksi pada filter aktif. Membantu menemukan area yang perlu dijadwalkan pemeriksaan."
          />
        </div>
      </SectionFrame>

      <SectionFrame id="D" title="Kepatuhan Checklist">
        <div className="grid gap-2 lg:grid-cols-3">
          <Card className="flex h-full flex-col">
            <CardHeader className="px-3 py-2">
              <InfoHeader
                label="Kepatuhan Keseluruhan"
                description="Persentase butir checklist aman terhadap seluruh butir yang dinilai pada filter aktif. Butir N/A tidak dihitung dalam persentase."
              >
                <CardTitle className="text-xs">Kepatuhan Keseluruhan</CardTitle>
              </InfoHeader>
            </CardHeader>
            <CardContent className="flex flex-1 flex-col justify-between gap-3 p-3">
              <div>
                <p className="text-3xl font-bold tabular-nums text-text-heading">
                  {analytics.checklist.rate}%
                </p>
                <p className="mt-0.5 text-[10px] text-text-muted">
                  {analytics.checklist.safe} aman dari{' '}
                  {analytics.checklist.safe + analytics.checklist.unsafe} butir
                  dinilai
                </p>
                <div
                  role="progressbar"
                  aria-label="Kepatuhan checklist"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={analytics.checklist.rate}
                  className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100"
                >
                  <div
                    className="h-full rounded-full bg-[#84B819]"
                    style={{ width: `${analytics.checklist.rate}%` }}
                  />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-1.5 text-center">
                {[
                  {
                    label: 'Aman',
                    value: analytics.checklist.safe,
                    className: 'bg-emerald-50 text-emerald-800',
                  },
                  {
                    label: 'Tidak Aman',
                    value: analytics.checklist.unsafe,
                    className: 'bg-rose-50 text-rose-800',
                  },
                  {
                    label: 'N/A',
                    value: analytics.checklist.na,
                    className: 'bg-slate-100 text-slate-600',
                  },
                ].map((item) => (
                  <div
                    key={item.label}
                    className={`rounded-lg px-2 py-1.5 ${item.className}`}
                  >
                    <p className="text-[9px] font-semibold uppercase tracking-wide opacity-75">
                      {item.label}
                    </p>
                    <p className="text-sm font-bold tabular-nums">{item.value}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="flex h-full flex-col">
            <CardHeader className="px-3 py-2">
              <InfoHeader
                label="Kepatuhan per Kategori"
                description="Perbandingan butir aman dan tidak aman pada setiap kategori inspeksi. Membantu melihat kategori yang paling banyak menghasilkan temuan."
              >
                <CardTitle className="text-xs">Kepatuhan per Kategori</CardTitle>
              </InfoHeader>
            </CardHeader>
            <CardContent className="flex-1 space-y-2.5 p-3">
              {analytics.categoryCompliance.map((category) => (
                <div key={category.key}>
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <span
                      className="min-w-0 truncate font-medium text-text-heading"
                      title={category.label}
                    >
                      {category.label}
                    </span>
                    <span className="shrink-0 font-semibold tabular-nums text-text-heading">
                      {category.rate}%
                    </span>
                  </div>
                  <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-[#84B819]"
                      style={{ width: `${category.rate}%` }}
                    />
                  </div>
                  <p className="mt-0.5 text-[9px] text-text-muted">
                    {category.inspections} inspeksi · {category.safe} aman ·{' '}
                    {category.unsafe} temuan · {category.na} N/A
                  </p>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className="flex h-full flex-col">
            <CardHeader className="px-3 py-2">
              <InfoHeader
                label="Temuan Terbanyak"
                description="Butir checklist yang paling sering dinilai tidak aman pada filter aktif. Membantu menentukan prioritas perbaikan."
              >
                <CardTitle className="text-xs">Temuan Terbanyak</CardTitle>
              </InfoHeader>
            </CardHeader>
            <CardContent className="flex-1 p-0">
              {analytics.topFindings.length ? (
                <ul className="space-y-1.5 px-3 py-2">
                  {analytics.topFindings.map((finding, index) => (
                    <li
                      key={`${finding.name}-${index}`}
                      className="flex items-start gap-1.5 text-[11px]"
                    >
                      <span className="mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-rose-50 text-[9px] font-bold text-rose-700">
                        {finding.total}
                      </span>
                      <span
                        className="min-w-0 flex-1 leading-snug text-text-heading"
                        title={finding.name}
                      >
                        {finding.name}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="px-3 py-3 text-[11px] text-text-muted">
                  Belum ada temuan tidak aman pada filter ini.
                </p>
              )}
            </CardContent>
          </Card>
        </div>
      </SectionFrame>

      <SectionFrame
        id="G"
        title="Inspeksi Terbaru"
        info="Tabel menampilkan inspeksi terbaru pada filter aktif beserta area, kategori, inspektor, hasil checklist, dan status. Buka detail untuk melihat butir checklist dan membuat CAPA."
      >
        <Card className="flex h-full flex-col">
          <CardContent className="flex-1 p-0">
            {latestRows.length ? (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[720px] table-fixed text-left text-[11px]">
                <colgroup>
                  <col className="w-[16%]" />
                  <col className="w-[22%]" />
                  <col className="w-[20%]" />
                  <col className="w-[16%]" />
                  <col className="w-[12%]" />
                  <col className="w-[14%]" />
                </colgroup>
                <thead className="bg-white/40 text-text-muted">
                  <tr>
                    <th className="px-3 py-1.5 font-medium">Kode</th>
                    <th className="px-2 py-1.5 font-medium">Area</th>
                    <th className="px-2 py-1.5 font-medium">Kategori</th>
                    <th className="px-2 py-1.5 font-medium">Inspektor</th>
                    <th className="px-2 py-1.5 font-medium">Checklist</th>
                    <th className="px-2 py-1.5 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-input">
                  {latestRows.map((report) => {
                    const safeItems = report.items.filter(
                      (item) => item.answer === 'AMAN'
                    ).length;
                    const unsafeItems = report.items.filter(
                      (item) => item.answer === 'TIDAK_AMAN'
                    ).length;
                    return (
                      <tr
                        key={report.id}
                        className="cursor-pointer transition-colors hover:bg-white/45"
                        onClick={() => onOpenDetail(report)}
                      >
                        <td className="px-3 py-1.5">
                          <button
                            type="button"
                            onClick={(event) => {
                              event.stopPropagation();
                              onOpenDetail(report);
                            }}
                            className="block max-w-full truncate font-semibold text-emerald-800 hover:underline"
                          >
                            {report.inspectionCode}
                          </button>
                          <span className="block truncate text-[10px] text-text-muted">
                            {formatDate(report.inspectionDate)}
                          </span>
                        </td>
                        <td className="px-2 py-1.5">
                          <span
                            className="block truncate text-text-heading"
                            title={report.areaName}
                          >
                            {report.areaName}
                          </span>
                          <span className="block truncate text-[10px] text-text-muted">
                            {report.summaryNotes
                              ? 'Catatan tersedia'
                              : 'Tanpa catatan ringkas'}
                          </span>
                        </td>
                        <td className="px-2 py-1.5">
                          <span
                            className="block truncate text-text-heading"
                            title={INSPECTION_CATEGORY_META[report.category].label}
                          >
                            {INSPECTION_CATEGORY_META[report.category].label}
                          </span>
                        </td>
                        <td className="px-2 py-1.5">
                          <span
                            className="block truncate text-text-heading"
                            title={report.inspectorName}
                          >
                            {report.inspectorName}
                          </span>
                          <span className="block truncate text-[10px] text-text-muted">
                            {report.inspectorNik}
                          </span>
                        </td>
                        <td className="px-2 py-1.5 text-[10px]">
                          <span className="block truncate font-semibold text-text-heading">
                            {safeItems}/{report.items.length} aman
                          </span>
                          <span className="block truncate text-text-muted">
                            {unsafeItems} temuan
                          </span>
                        </td>
                        <td className="px-2 py-1.5">
                          <Badge
                            variant={
                              report.status === 'SELESAI' ? 'primary' : 'warning'
                            }
                            className="text-[9px]"
                          >
                            {statusLabel(report.status)}
                          </Badge>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
                </table>
              </div>
            ) : (
              <p className="px-4 py-6 text-xs text-text-muted">
                Tidak ada inspeksi pada filter aktif.
              </p>
            )}
          </CardContent>
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border-input px-4 py-1.5 text-[11px] text-text-muted">
            <span>
              {analytics.latest.length} inspeksi · hal. {safePage}/{lastPage}
            </span>
            <div className="flex gap-1.5">
              <Button
                variant="outline"
                size="sm"
                disabled={safePage <= 1}
                onClick={() => onLatestPageChange(safePage - 1)}
              >
                <ArrowLeft className="h-4 w-4" />
                Sebelumnya
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={safePage >= lastPage}
                onClick={() => onLatestPageChange(safePage + 1)}
              >
                Berikutnya
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </Card>
      </SectionFrame>

      {isMapOpen &&
        createPortal(
          <div
            className="fixed inset-0 z-[1200] flex items-center justify-center bg-slate-900/60 p-3 backdrop-blur-sm sm:p-6"
            onClick={() => setIsMapOpen(false)}
            role="dialog"
            aria-modal="true"
            aria-label="Peta Sebaran Area Inspeksi"
          >
            <div
              className="flex h-[88vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-white/70 bg-white/95 shadow-2xl"
              onClick={(event) => event.stopPropagation()}
            >
              <div className="flex items-center justify-between gap-3 border-b border-border-input px-4 py-2.5">
                <h2 className="text-base font-bold tracking-tight text-text-heading">
                  Sebaran Area
                </h2>
                <button
                  type="button"
                  onClick={() => setIsMapOpen(false)}
                  aria-label="Tutup peta"
                  className="rounded-full p-1.5 text-text-muted transition-colors hover:bg-slate-100 hover:text-text-heading"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="flex min-h-0 flex-1 flex-col p-2">{map}</div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
