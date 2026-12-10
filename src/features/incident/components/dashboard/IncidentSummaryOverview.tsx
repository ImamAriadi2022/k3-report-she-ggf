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

type Overview = IncidentCommandCenterAnalytics['overview'];

interface IncidentSummaryOverviewProps {
  overview: Overview | null;
  capaTotal: number;
  compact?: boolean;
}

const TONES = {
  amber: {
    accent: 'bg-amber-400',
    icon: 'bg-amber-50 text-amber-600',
    badge: 'bg-amber-50 text-amber-700',
    bar: 'bg-amber-400',
  },
  sky: {
    accent: 'bg-sky-400',
    icon: 'bg-sky-50 text-sky-600',
    badge: 'bg-sky-50 text-sky-700',
    bar: 'bg-sky-400',
  },
  violet: {
    accent: 'bg-violet-400',
    icon: 'bg-violet-50 text-violet-600',
    badge: 'bg-violet-50 text-violet-700',
    bar: 'bg-violet-400',
  },
  rose: {
    accent: 'bg-rose-400',
    icon: 'bg-rose-50 text-rose-600',
    badge: 'bg-rose-50 text-rose-700',
    bar: 'bg-rose-400',
  },
  orange: {
    accent: 'bg-orange-400',
    icon: 'bg-orange-50 text-orange-600',
    badge: 'bg-orange-50 text-orange-700',
    bar: 'bg-orange-400',
  },
  emerald: {
    accent: 'bg-emerald-400',
    icon: 'bg-emerald-50 text-emerald-600',
    badge: 'bg-emerald-50 text-emerald-700',
    bar: 'bg-emerald-500',
  },
  red: {
    accent: 'bg-red-400',
    icon: 'bg-red-50 text-red-600',
    badge: 'bg-red-50 text-red-700',
    bar: 'bg-red-500',
  },
} as const;

type Tone = keyof typeof TONES;

interface SummaryCard {
  label: string;
  value: string;
  hint: string;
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
        <div className={compact ? 'grid grid-cols-2 gap-2' : 'grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4'}>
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
      badge: 'Filter aktif',
      icon: AlertTriangle,
      tone: 'amber',
    },
    {
      label: 'Total Pelapor Aktif',
      value: formatNumber(overview.uniqueReporters),
      hint: 'Orang berbeda yang melapor',
      badge: 'Pelapor unik',
      icon: Users,
      tone: 'sky',
    },
    {
      label: 'Laporan by Guest',
      value: formatNumber(overview.guestReports),
      hint: 'Tamu / non-karyawan',
      badge: `${formatNumber(overview.guestReports)} laporan`,
      icon: UserRoundCheck,
      tone: 'violet',
    },
    {
      label: 'Area Paling Rawan',
      value: overview.topArea?.name ?? '—',
      hint: overview.topArea
        ? 'Area dengan laporan terbanyak'
        : 'Belum ada laporan pada filter ini',
      badge: overview.topArea
        ? `${formatNumber(overview.topArea.count)} laporan`
        : undefined,
      icon: MapPin,
      tone: 'rose',
      valueClassName: 'text-base leading-snug',
    },
    {
      label: 'Menunggu approval',
      value: formatNumber(overview.pendingApproval),
      hint: 'Status PENDING_APPROVAL',
      badge: 'MENUNGGU_APPROVAL',
      icon: Clock,
      tone: 'orange',
      progress: percentage(overview.pendingApproval, totalIncidents),
    },
    {
      label: 'Sudah approved',
      value: formatNumber(overview.approved),
      hint: 'Status APPROVED',
      badge: 'APPROVED',
      icon: CheckCircle2,
      tone: 'emerald',
      progress: percentage(overview.approved, totalIncidents),
    },
    {
      label: 'Kerusakan unit berat',
      value: formatNumber(overview.criticalUnitDamage),
      hint: 'Damage level unit BERAT',
      badge: 'DAMAGE LEVEL: BERAT',
      icon: ShieldAlert,
      tone: 'red',
      progress: percentage(overview.criticalUnitDamage, totalIncidents),
    },
    {
      label: 'CAPA lewat tenggat',
      value: formatNumber(overview.overdueCapas),
      hint: 'CAPA terbuka melewati due date',
      badge: 'OVERDUE',
      icon: CalendarClock,
      tone: 'red',
      progress: percentage(overview.overdueCapas, capaTotal),
    },
  ];

  return (
    <section className={compact ? 'space-y-2' : 'space-y-3'}>
      <div className={compact ? 'flex items-baseline justify-between gap-2' : undefined}>
        <h2 className={compact ? 'text-base font-bold text-text-heading' : 'text-lg font-bold text-text-heading'}>
          Ringkasan
        </h2>
        <p className={compact ? 'text-[10px] text-text-muted' : 'mt-0.5 text-xs text-text-muted'}>
          Angka mengikuti filter yang aktif.
        </p>
      </div>

      <div className={compact ? 'grid grid-cols-2 gap-2' : 'grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4'}>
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
              <CardContent className={`flex flex-1 flex-col ${compact ? 'p-2' : 'p-4'}`}>
                <div className={`flex items-start justify-between ${compact ? 'gap-2' : 'gap-3'}`}>
                  <div className="min-w-0">
                    <p
                      className={`font-semibold uppercase tracking-wide text-text-muted ${compact ? 'truncate text-[10px] leading-tight' : 'text-[11px]'}`}
                      title={card.label}
                    >
                      {card.label}
                    </p>
                    <p
                      className={`truncate font-bold text-text-heading ${
                        compact
                          ? 'mt-1 text-base tabular-nums'
                          : card.valueClassName ?? 'mt-2 text-2xl tabular-nums'
                      }`}
                      title={card.value}
                    >
                      {card.value}
                    </p>
                  </div>
                  <span
                    className={`flex shrink-0 items-center justify-center ${compact ? 'h-6 w-6 rounded-md' : 'h-9 w-9 rounded-lg'} ${tone.icon}`}
                  >
                    <Icon className={compact ? 'h-3.5 w-3.5' : 'h-4 w-4'} />
                  </span>
                </div>

                {!compact && (
                  <p className="mt-1 text-[11px] leading-relaxed text-text-muted">
                    {card.hint}
                  </p>
                )}

                <div className={compact ? 'mt-1.5' : 'mt-auto space-y-2 pt-3'}>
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
