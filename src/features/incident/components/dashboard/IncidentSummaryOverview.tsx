import { useState } from 'react';
import type { LucideIcon } from 'lucide-react';
import {
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  Clock,
  MapPin,
  ShieldAlert,
  UserRoundCheck,
  Users,
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui';
import type { IncidentCommandCenterAnalytics } from '../../types';
import { InfoButton, InfoNote } from './InfoHint';

type Overview = IncidentCommandCenterAnalytics['overview'];

interface IncidentSummaryOverviewProps {
  overview: Overview | null;
  capaTotal: number;
  compact?: boolean;
}

const TONES = {
  amber: {
    accent: 'bg-amber-500',
    icon: 'bg-amber-50 text-amber-500',
    badge: 'bg-amber-50 text-amber-700',
    bar: 'bg-amber-500',
  },
  blue: {
    accent: 'bg-blue-500',
    icon: 'bg-blue-50 text-blue-500',
    badge: 'bg-blue-50 text-blue-700',
    bar: 'bg-blue-500',
  },
  violet: {
    accent: 'bg-violet-500',
    icon: 'bg-violet-50 text-violet-500',
    badge: 'bg-violet-50 text-violet-700',
    bar: 'bg-violet-500',
  },
  red: {
    accent: 'bg-red-500',
    icon: 'bg-red-50 text-red-500',
    badge: 'bg-red-50 text-red-700',
    bar: 'bg-red-500',
  },
  lime: {
    accent: 'bg-[#84B819]',
    icon: 'bg-lime-50 text-[#84B819]',
    badge: 'bg-lime-50 text-lime-800',
    bar: 'bg-[#84B819]',
  },
} as const;

type Tone = keyof typeof TONES;

interface SummaryCard {
  label: string;
  value: string;
  hint: string;
  info: string;
  badge?: string;
  icon: LucideIcon;
  tone: Tone;
  progress?: number;
  valueClassName?: string;
}

const numberFormatter = new Intl.NumberFormat('id-ID');

function formatNumber(value: number): string {
  return numberFormatter.format(value);
}

function percentage(value: number, total: number): number {
  if (total <= 0) return 0;
  return Math.min(100, Math.round((value / total) * 100));
}

export function IncidentSummaryOverview({
  overview,
  capaTotal,
  compact = false,
}: IncidentSummaryOverviewProps) {
  const [openInfo, setOpenInfo] = useState<string | null>(null);

  if (!overview) {
    return (
      <section className={compact ? 'space-y-2' : 'space-y-3'}>
        <div>
          <h2 className={compact ? 'text-base font-bold text-text-heading' : 'text-lg font-bold text-text-heading'}>
            Ringkasan
          </h2>
          <p className={compact ? 'text-[10px] text-text-muted' : 'mt-0.5 text-xs text-text-muted'}>
            Angka mengikuti filter yang aktif.
          </p>
        </div>
        <div className={compact ? 'grid flex-1 auto-rows-fr grid-cols-2 gap-2 sm:grid-cols-4' : 'grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4'}>
          {Array.from({ length: 8 }).map((_, index) => (
            <Card key={index} className="animate-pulse">
              <CardContent className={compact ? 'space-y-2 p-2.5' : 'space-y-3 p-4'}>
                <div className="h-2.5 w-24 rounded bg-slate-200" />
                <div className={compact ? 'h-5 w-12 rounded bg-slate-200' : 'h-8 w-16 rounded bg-slate-200'} />
                {!compact && <div className="h-2 w-32 rounded bg-slate-100" />}
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
    );
  }

  const totalIncidents = overview.totalIncidents;
  const cards: SummaryCard[] = [
    {
      label: 'Total Insiden',
      value: formatNumber(totalIncidents),
      hint: 'Sesuai filter aktif',
      info: 'Jumlah seluruh laporan insiden pada filter aktif. Menunjukkan volume kejadian secara keseluruhan.',
      badge: 'Filter aktif',
      icon: AlertTriangle,
      tone: 'amber',
    },
    {
      label: 'Pelapor Aktif',
      value: formatNumber(overview.uniqueReporters),
      hint: 'Orang berbeda yang melapor',
      info: 'Jumlah orang berbeda yang mengirim laporan. Menunjukkan banyaknya pihak yang aktif melapor.',
      badge: 'Pelapor unik',
      icon: Users,
      tone: 'blue',
    },
    {
      label: 'Laporan Guest',
      value: formatNumber(overview.guestReports),
      hint: 'Tamu / non-karyawan',
      info: 'Laporan yang dikirim tamu atau non-karyawan. Membantu memantau pelaporan dari pihak luar.',
      badge: `${formatNumber(overview.guestReports)} laporan`,
      icon: UserRoundCheck,
      tone: 'violet',
    },
    {
      label: 'Area Rawan',
      value: overview.topArea?.name ?? '—',
      hint: overview.topArea
        ? 'Area dengan laporan terbanyak'
        : 'Belum ada laporan pada filter ini',
      info: 'Area dengan laporan terbanyak pada filter aktif. Menjadi prioritas pemeriksaan dan perbaikan.',
      badge: overview.topArea
        ? `${formatNumber(overview.topArea.count)} laporan`
        : undefined,
      icon: MapPin,
      tone: 'red',
      valueClassName: 'text-base leading-snug',
    },
    {
      label: 'Menunggu Approval',
      value: formatNumber(overview.pendingApproval),
      hint: 'Status PENDING_APPROVAL',
      info: 'Laporan yang masih menunggu persetujuan. Menunjukkan antrean approval yang perlu ditindaklanjuti.',
      badge: 'MENUNGGU_APPROVAL',
      icon: Clock,
      tone: 'amber',
      progress: percentage(overview.pendingApproval, totalIncidents),
    },
    {
      label: 'Disetujui',
      value: formatNumber(overview.approved),
      hint: 'Status APPROVED',
      info: 'Laporan yang sudah disetujui. Menandai laporan yang siap masuk proses tindak lanjut.',
      badge: 'APPROVED',
      icon: CheckCircle2,
      tone: 'lime',
      progress: percentage(overview.approved, totalIncidents),
    },
    {
      label: 'Kerusakan Berat',
      value: formatNumber(overview.criticalUnitDamage),
      hint: 'Damage level unit BERAT',
      info: 'Laporan dengan damage level unit BERAT. Menandai kejadian berdampak besar yang perlu perhatian khusus.',
      badge: 'DAMAGE LEVEL: BERAT',
      icon: ShieldAlert,
      tone: 'red',
      progress: percentage(overview.criticalUnitDamage, totalIncidents),
    },
    {
      label: 'CAPA Terlambat',
      value: formatNumber(overview.overdueCapas),
      hint: 'CAPA terbuka melewati due date',
      info: 'CAPA terbuka yang melewati due date. Menunjukkan tindak lanjut yang sudah terlambat.',
      badge: 'OVERDUE',
      icon: CalendarClock,
      tone: 'red',
      progress: percentage(overview.overdueCapas, capaTotal),
    },
  ];

  return (
    <section className={compact ? 'flex h-full flex-col gap-2' : 'space-y-3'}>
      <div className={compact ? 'flex min-h-10 items-center justify-between gap-2' : undefined}>
        <h2 className={compact ? 'text-lg font-bold tracking-tight text-text-heading' : 'text-lg font-bold text-text-heading'}>
          Ringkasan
        </h2>
        <p className={compact ? 'text-[10px] text-text-muted' : 'mt-0.5 text-xs text-text-muted'}>
          Angka mengikuti filter yang aktif.
        </p>
      </div>

      <div className={compact ? 'grid flex-1 auto-rows-fr grid-cols-2 gap-2 sm:grid-cols-4' : 'grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4'}>
        {cards.map((card) => {
          const Icon = card.icon;
          const tone = TONES[card.tone];

          return (
            <Card
              key={card.label}
              className="relative flex h-full flex-col overflow-hidden"
            >
              <span
                aria-hidden="true"
                className={`absolute inset-x-0 top-0 ${compact ? 'h-0.5' : 'h-1'} ${tone.accent}`}
              />
              <CardContent className={`flex flex-1 flex-col ${compact ? 'p-3' : 'p-4'}`}>
                <div className={`flex items-start ${compact ? 'gap-2' : 'justify-between gap-3'}`}>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-1.5">
                      <p
                        className={`min-w-0 font-semibold uppercase tracking-wide text-text-muted ${compact ? 'line-clamp-2 text-[9px] leading-tight' : 'text-[11px]'}`}
                        title={card.label}
                      >
                        {card.label}
                      </p>
                      {compact && (
                        <InfoButton
                          label={card.label}
                          open={openInfo === card.label}
                          onToggle={() =>
                            setOpenInfo((current) =>
                              current === card.label ? null : card.label
                            )
                          }
                          className="h-4 w-4"
                        />
                      )}
                    </div>
                    <p
                      className={`font-bold leading-tight text-text-heading ${
                        compact
                          ? card.valueClassName
                            ? 'mt-1 line-clamp-2 break-words text-sm'
                            : 'mt-1 text-lg tabular-nums'
                          : card.valueClassName ?? 'mt-2 text-2xl tabular-nums'
                      }`}
                      title={card.value}
                    >
                      {card.value}
                    </p>
                  </div>
                  {!compact && (
                    <div className="flex shrink-0 items-center gap-1">
                      <InfoButton
                        label={card.label}
                        open={openInfo === card.label}
                        onToggle={() =>
                          setOpenInfo((current) =>
                            current === card.label ? null : card.label
                          )
                        }
                      />
                      <span className={`flex h-9 w-9 items-center justify-center rounded-lg ${tone.icon}`}>
                        <Icon className="h-4 w-4" />
                      </span>
                    </div>
                  )}
                </div>

                {!compact && (
                  <p className="mt-1 text-[11px] leading-relaxed text-text-muted">
                    {card.hint}
                  </p>
                )}

                <InfoNote
                  open={openInfo === card.label}
                  className={compact ? 'mt-1.5 text-[9px] leading-snug' : undefined}
                >
                  {card.info}
                </InfoNote>

                <div className={compact ? 'mt-auto pt-1.5' : 'mt-auto space-y-2 pt-3'}>
                  {!compact && card.badge && (
                    <span
                      className={`inline-flex max-w-full truncate rounded-md px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${tone.badge}`}
                      title={card.badge}
                    >
                      {card.badge}
                    </span>
                  )}
                  {card.progress !== undefined && (
                    <div
                      role="progressbar"
                      aria-label={`${card.label} terhadap total`}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-valuenow={card.progress}
                      className={`w-full overflow-hidden rounded-full bg-slate-100 ${compact ? 'h-1' : 'h-1.5'}`}
                    >
                      <div
                        className={`h-full rounded-full transition-all ${tone.bar}`}
                        style={{ width: `${card.progress}%` }}
                      />
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </section>
  );
}

