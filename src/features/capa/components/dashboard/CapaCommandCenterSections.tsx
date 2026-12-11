import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
} from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui';
import { InfoHeader } from '@/components/dashboard/InfoHint';
import {
  MetricTile,
  SectionFrame,
} from '@/components/dashboard/CommandCenterPrimitives';
import {
  isCapaOverdue,
  type CapaAnalyticsRecord,
} from '../../mocks/capaAnalyticsData';
import {
  CAPA_PRIORITY_LABELS,
  formatCapaDate,
  type CapaDashboardAnalytics,
} from './capaDashboardAnalytics';
import { CapaPerformanceKpis } from './CapaPerformanceKpis';
import { CapaRankingPanels } from './CapaRankingPanels';
import { CapaTrendChart } from './CapaTrendChart';

interface CapaCommandCenterSectionsProps {
  analytics: CapaDashboardAnalytics;
  latestPage: number;
  onLatestPageChange: (page: number) => void;
}

const LATEST_PER_PAGE = 5;

const STATUS_BADGE: Record<
  CapaAnalyticsRecord['status'],
  'info' | 'purple' | 'warning' | 'primary'
> = {
  OPEN: 'info',
  DELEGATED: 'purple',
  IN_PROGRESS: 'warning',
  NEED_VERIFICATION: 'warning',
  CLOSED: 'primary',
};

const PRIORITY_BADGE: Record<
  CapaAnalyticsRecord['priority'],
  'danger' | 'warning' | 'default'
> = {
  HIGH: 'danger',
  MEDIUM: 'warning',
  LOW: 'default',
};

export function CapaCommandCenterSections({
  analytics,
  latestPage,
  onLatestPageChange,
}: CapaCommandCenterSectionsProps) {
  const lastPage = Math.max(
    1,
    Math.ceil(analytics.latest.length / LATEST_PER_PAGE)
  );
  const safePage = Math.min(latestPage, lastPage);
  const latestRows = analytics.latest.slice(
    (safePage - 1) * LATEST_PER_PAGE,
    safePage * LATEST_PER_PAGE
  );
  const topAreas = analytics.areaCompliance.slice(0, 4);
  const dueSoon = analytics.dueSoonRecords.slice(0, 5);

  return (
    <div className="space-y-4">
      <CapaPerformanceKpis analytics={analytics} compact />

      <SectionFrame
        id="B"
        title="Tren & Peringkat"
        info="Bagian ini menampilkan pola CAPA dari waktu ke waktu serta peringkat area, PIC, status, dan prioritas pada filter aktif."
      >
        <div className="space-y-2">
          <CapaTrendChart trend={analytics.trend} compact />
          <CapaRankingPanels
            areaCounts={analytics.areaCounts}
            picCounts={analytics.picCounts}
            statusCounts={analytics.statusCounts}
            priorityCounts={analytics.priorityCounts}
          />
        </div>
      </SectionFrame>

      <SectionFrame
        id="C"
        title="Peringatan Kritis"
        info="Sorotan CAPA yang memerlukan perhatian: melewati tenggat, menunggu verifikasi, perlu revisi, dan mendekati tenggat."
      >
        <div className="grid gap-2 md:grid-cols-2 xl:grid-cols-4">
          <MetricTile
            label="CAPA Overdue"
            value={analytics.overdue}
            detail="Melewati tenggat waktu."
            tone={analytics.overdue ? 'danger' : 'default'}
            info="Jumlah CAPA aktif yang sudah melewati tanggal tenggat. Perlu percepatan penyelesaian."
          />
          <MetricTile
            label="Menunggu Verifikasi"
            value={analytics.waitingVerification}
            detail="Status NEED_VERIFICATION."
            tone={analytics.waitingVerification ? 'warning' : 'default'}
            info="Jumlah CAPA yang bukti perbaikannya menunggu pengecekan. Menunjukkan antrean verifikasi."
          />
          <MetricTile
            label="Perlu Revisi"
            value={analytics.revision}
            detail="Bukti dikembalikan untuk revisi."
            tone={analytics.revision ? 'warning' : 'default'}
            info="Jumlah CAPA yang bukti perbaikannya dikembalikan untuk diperbaiki. Perlu tindak lanjut ulang."
          />
          <MetricTile
            label="Jatuh Tempo ≤7 Hari"
            value={analytics.dueSoon}
            detail="CAPA aktif mendekati tenggat."
            tone={analytics.dueSoon ? 'warning' : 'default'}
            info="Jumlah CAPA aktif yang akan jatuh tempo dalam tujuh hari ke depan. Membantu menyiapkan tindakan sebelum terlambat."
          />
        </div>
      </SectionFrame>

      <SectionFrame
        id="D"
        title="Kepatuhan CAPA"
        info="Ringkasan tingkat penyelesaian CAPA, kepatuhan per area, dan daftar tenggat terdekat pada filter aktif."
      >
        <div className="grid gap-2 lg:grid-cols-3">
          <Card className="flex h-full flex-col">
            <CardHeader className="px-3 py-2">
              <InfoHeader
                label="Kepatuhan Keseluruhan"
                description="Persentase CAPA closed terhadap seluruh CAPA pada filter aktif."
              >
                <CardTitle className="text-xs">Kepatuhan Keseluruhan</CardTitle>
              </InfoHeader>
            </CardHeader>
            <CardContent className="flex flex-1 flex-col justify-between gap-3 p-3">
              <div>
                <p className="text-3xl font-bold tabular-nums text-text-heading">
                  {analytics.completionRate}%
                </p>
                <p className="mt-0.5 text-[10px] text-text-muted">
                  {analytics.closed} selesai dari {analytics.total} CAPA
                </p>
                <div
                  role="progressbar"
                  aria-label="Kepatuhan CAPA"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={analytics.completionRate}
                  className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100"
                >
                  <div
                    className="h-full rounded-full bg-[#84B819]"
                    style={{ width: `${analytics.completionRate}%` }}
                  />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-1.5 text-center">
                {[
                  {
                    label: 'Aktif',
                    value: analytics.active,
                    className: 'bg-amber-50 text-amber-800',
                  },
                  {
                    label: 'Overdue',
                    value: analytics.overdue,
                    className: 'bg-rose-50 text-rose-800',
                  },
                  {
                    label: 'Closed',
                    value: analytics.closed,
                    className: 'bg-emerald-50 text-emerald-800',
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
                label="Kepatuhan per Area"
                description="Perbandingan CAPA closed dan total CAPA pada setiap area. Membantu melihat area dengan tindak lanjut paling tertunda."
              >
                <CardTitle className="text-xs">Kepatuhan per Area</CardTitle>
              </InfoHeader>
            </CardHeader>
            <CardContent className="flex-1 space-y-2.5 p-3">
              {topAreas.length ? (
                topAreas.map((area) => (
                  <div key={area.name}>
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <span
                        className="min-w-0 truncate font-medium text-text-heading"
                        title={area.name}
                      >
                        {area.name}
                      </span>
                      <span className="shrink-0 font-semibold tabular-nums text-text-heading">
                        {area.rate}%
                      </span>
                    </div>
                    <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-[#84B819]"
                        style={{ width: `${area.rate}%` }}
                      />
                    </div>
                    <p className="mt-0.5 text-[9px] text-text-muted">
                      {area.closed}/{area.total} selesai · {area.overdue} overdue
                    </p>
                  </div>
                ))
              ) : (
                <p className="text-[11px] text-text-muted">
                  Tidak ada data area pada filter ini.
                </p>
              )}
            </CardContent>
          </Card>

          <Card className="flex h-full flex-col">
            <CardHeader className="px-3 py-2">
              <InfoHeader
                label="Tenggat Terdekat"
                description="CAPA aktif yang akan jatuh tempo dalam tujuh hari ke depan. Gunakan untuk menyiapkan tindakan sebelum tenggat."
              >
                <CardTitle className="text-xs">Tenggat Terdekat</CardTitle>
              </InfoHeader>
            </CardHeader>
            <CardContent className="flex-1 p-0">
              {dueSoon.length ? (
                <ul className="divide-y divide-border-input/60">
                  {dueSoon.map((record) => (
                    <li
                      key={record.id}
                      className="flex items-start gap-2 px-3 py-1.5"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[11px] font-semibold text-text-heading">
                          {record.capaCode}
                        </p>
                        <p
                          className="truncate text-[10px] text-text-muted"
                          title={record.areaName}
                        >
                          {record.areaName}
                        </p>
                      </div>
                      <span className="shrink-0 text-[10px] font-medium tabular-nums text-amber-700">
                        {formatCapaDate(record.dueDate)}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="flex h-full flex-col items-center justify-center gap-1 px-3 py-4 text-center">
                  <CheckCircle2 className="h-4 w-4 text-brand-primary" />
                  <p className="text-[11px] font-semibold text-text-heading">
                    Tidak ada tenggat dekat
                  </p>
                  <p className="text-[10px] text-text-muted">
                    Tidak ada CAPA yang jatuh tempo dalam 7 hari.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </SectionFrame>

      <SectionFrame
        id="E"
        title="CAPA Terbaru"
        info="Tabel menampilkan CAPA terbaru pada filter aktif beserta area, PIC, tenggat, prioritas, dan status. Gunakan Board CAPA untuk membuka detail tindak lanjut."
        action={
          <Link
            to="/capa/kanban"
            className="inline-flex items-center gap-1 rounded-full border border-white/70 bg-white/70 px-2.5 py-1 text-[10px] font-semibold text-text-heading shadow-sm backdrop-blur transition-colors hover:bg-white"
          >
            Board CAPA
            <ArrowUpRight className="h-3 w-3 text-brand-primary" />
          </Link>
        }
      >
        <Card className="flex h-full flex-col">
          <CardContent className="flex-1 p-0">
            {latestRows.length ? (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[760px] table-fixed text-left text-[11px]">
                  <colgroup>
                    <col className="w-[17%]" />
                    <col className="w-[24%]" />
                    <col className="w-[18%]" />
                    <col className="w-[13%]" />
                    <col className="w-[12%]" />
                    <col className="w-[16%]" />
                  </colgroup>
                  <thead className="bg-white/40 text-text-muted">
                    <tr>
                      <th className="px-3 py-1.5 font-medium">Kode</th>
                      <th className="px-2 py-1.5 font-medium">Area</th>
                      <th className="px-2 py-1.5 font-medium">PIC</th>
                      <th className="px-2 py-1.5 font-medium">Tenggat</th>
                      <th className="px-2 py-1.5 font-medium">Prioritas</th>
                      <th className="px-2 py-1.5 font-medium">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-input">
                    {latestRows.map((record) => (
                      <tr
                        key={record.id}
                        className="transition-colors hover:bg-white/45"
                      >
                        <td className="px-3 py-1.5">
                          <Link
                            to="/capa/kanban"
                            className="block max-w-full truncate font-semibold text-emerald-800 hover:underline"
                          >
                            {record.capaCode}
                          </Link>
                          <span className="block truncate text-[10px] text-text-muted">
                            {formatCapaDate(record.createdAt)}
                          </span>
                        </td>
                        <td className="px-2 py-1.5">
                          <span
                            className="block truncate text-text-heading"
                            title={record.areaName}
                          >
                            {record.areaName}
                          </span>
                          <span
                            className="block truncate text-[10px] text-text-muted"
                            title={record.department}
                          >
                            {record.department}
                          </span>
                        </td>
                        <td className="px-2 py-1.5">
                          <span
                            className="block truncate text-text-heading"
                            title={record.picName}
                          >
                            {record.picName}
                          </span>
                        </td>
                        <td className="px-2 py-1.5">
                          <span className="block truncate tabular-nums text-text-heading">
                            {formatCapaDate(record.dueDate)}
                          </span>
                          <span className="block truncate text-[10px] text-text-muted">
                            {isCapaOverdue(record)
                              ? 'Melewati tenggat'
                              : 'Dalam tenggat'}
                          </span>
                        </td>
                        <td className="px-2 py-1.5">
                          <Badge
                            variant={PRIORITY_BADGE[record.priority]}
                            className="text-[9px]"
                          >
                            {CAPA_PRIORITY_LABELS[record.priority]}
                          </Badge>
                        </td>
                        <td className="px-2 py-1.5">
                          <Badge
                            variant={STATUS_BADGE[record.status]}
                            className="text-[9px]"
                          >
                            {record.status === 'NEED_VERIFICATION'
                              ? 'Menunggu Verifikasi'
                              : record.status === 'IN_PROGRESS'
                                ? 'In Progress'
                                : record.status === 'OPEN'
                                  ? 'Open'
                                  : record.status === 'DELEGATED'
                                    ? 'Delegated'
                                    : 'Closed'}
                          </Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="px-4 py-6 text-xs text-text-muted">
                Tidak ada CAPA pada filter aktif.
              </p>
            )}
          </CardContent>
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border-input px-4 py-1.5 text-[11px] text-text-muted">
            <span>
              {analytics.latest.length} CAPA · hal. {safePage}/{lastPage}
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
    </div>
  );
}
