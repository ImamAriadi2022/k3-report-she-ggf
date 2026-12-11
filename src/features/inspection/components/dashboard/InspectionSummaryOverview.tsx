import { useState } from 'react';
import type { LucideIcon } from 'lucide-react';
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardCheck,
  Gauge,
  MapPin,
  ShieldAlert,
  Tags,
  Users,
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui';
import { InfoButton, InfoNote } from '@/components/dashboard/InfoHint';
import type { InspectionDashboardAnalytics } from './inspectionDashboardAnalytics';

interface InspectionSummaryOverviewProps {
  analytics: InspectionDashboardAnalytics;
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

export function InspectionSummaryOverview({
  analytics,
  compact = true,
}: InspectionSummaryOverviewProps) {
  const [openInfo, setOpenInfo] = useState<string | null>(null);
  const { checklist } = analytics;

  const cards: SummaryCard[] = [
    {
      label: 'Total Inspeksi',
      value: formatNumber(analytics.total),
      hint: 'Sesuai filter aktif',
      info: 'Jumlah seluruh laporan inspeksi pada filter aktif. Menunjukkan volume pemeriksaan yang sudah dilakukan.',
      badge: 'Filter aktif',
      icon: ClipboardCheck,
      tone: 'amber',
    },
    {
      label: 'Inspeksi Selesai',
      value: formatNumber(analytics.completed),
      hint: 'Status SELESAI',
      info: 'Inspeksi dengan seluruh checklist berstatus aman. Menandai pemeriksaan yang tidak memerlukan tindak lanjut.',
      badge: 'SELESAI',
      icon: CheckCircle2,
      tone: 'lime',
      progress: percentage(analytics.completed, analytics.total),
    },
    {
      label: 'Perlu Tindak Lanjut',
      value: formatNumber(analytics.followUp),
      hint: 'Status PERLU_TINDAK_LANJUT',
      info: 'Inspeksi yang memiliki minimal satu temuan tidak aman. Perlu dibuatkan CAPA atau tindakan perbaikan.',
      badge: 'PERLU_TINDAK_LANJUT',
      icon: AlertTriangle,
      tone: 'red',
      progress: percentage(analytics.followUp, analytics.total),
    },
    {
      label: 'Temuan Tidak Aman',
      value: formatNumber(checklist.unsafe),
      hint: 'Butir checklist TIDAK_AMAN',
      info: 'Jumlah butir checklist yang dinilai tidak aman. Menunjukkan banyaknya kondisi yang perlu diperbaiki.',
      badge: 'TIDAK_AMAN',
      icon: ShieldAlert,
      tone: 'red',
      progress: percentage(checklist.unsafe, checklist.safe + checklist.unsafe),
    },
    {
      label: 'Inspektor Aktif',
      value: formatNumber(analytics.uniqueInspectors),
      hint: 'Orang berbeda yang melakukan inspeksi',
      info: 'Jumlah inspektor berbeda pada filter aktif. Menunjukkan sebaran petugas yang terlibat dalam pemeriksaan.',
      badge: 'Inspektor unik',
      icon: Users,
      tone: 'blue',
    },
    {
      label: 'Kepatuhan Checklist',
      value: `${checklist.rate}%`,
      hint: 'Butir aman dibanding butir dinilai',
      info: 'Persentase butir checklist aman terhadap seluruh butir yang dinilai (di luar N/A). Membantu melihat tingkat kepatuhan area.',
      badge: `${formatNumber(checklist.safe)} aman`,
      icon: Gauge,
      tone: 'lime',
      progress: checklist.rate,
    },
    {
      label: 'Area Terbanyak',
      value: analytics.topArea?.name ?? '—',
      hint: analytics.topArea
        ? 'Area dengan inspeksi terbanyak'
        : 'Belum ada inspeksi pada filter ini',
      info: 'Area dengan jumlah inspeksi terbanyak pada filter aktif. Menjadi area yang paling rutin diperiksa.',
      badge: analytics.topArea
        ? `${formatNumber(analytics.topArea.total)} inspeksi`
        : undefined,
      icon: MapPin,
      tone: 'violet',
      valueClassName: 'text-base leading-snug',
    },
    {
      label: 'Kategori Terbanyak',
      value: analytics.topCategory?.name ?? '—',
      hint: analytics.topCategory
        ? 'Kategori inspeksi paling sering'
        : 'Belum ada kategori pada filter ini',
      info: 'Kategori inspeksi yang paling sering dilakukan pada filter aktif. Membantu melihat fokus pemeriksaan.',
      badge: analytics.topCategory
        ? `${formatNumber(analytics.topCategory.total)} inspeksi`
        : undefined,
      icon: Tags,
      tone: 'blue',
      valueClassName: 'text-base leading-snug',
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
