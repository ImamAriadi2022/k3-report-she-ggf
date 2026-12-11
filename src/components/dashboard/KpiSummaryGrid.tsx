import { useState } from 'react';
import type { LucideIcon } from 'lucide-react';
import { Card, CardContent } from '@/components/ui';
import { InfoButton, InfoNote } from './InfoHint';

export type KpiTone = 'amber' | 'blue' | 'violet' | 'red' | 'lime';

export interface KpiSummaryCard {
  label: string;
  value: string;
  hint: string;
  info: string;
  badge?: string;
  icon: LucideIcon;
  tone: KpiTone;
  progress?: number;
  valueClassName?: string;
}

interface KpiSummaryGridProps {
  cards: KpiSummaryCard[];
  title?: string;
  subtitle?: string;
  compact?: boolean;
}

const TONES: Record<
  KpiTone,
  { accent: string; icon: string; badge: string; bar: string }
> = {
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
};

export function KpiSummaryGrid({
  cards,
  title = 'Ringkasan',
  subtitle = 'Angka mengikuti filter yang aktif.',
  compact = true,
}: KpiSummaryGridProps) {
  const [openInfo, setOpenInfo] = useState<string | null>(null);

  return (
    <section className={compact ? 'flex h-full flex-col gap-2' : 'space-y-3'}>
      <div
        className={
          compact ? 'flex min-h-10 items-center justify-between gap-2' : undefined
        }
      >
        <h2
          className={
            compact
              ? 'text-lg font-bold tracking-tight text-text-heading'
              : 'text-lg font-bold text-text-heading'
          }
        >
          {title}
        </h2>
        <p
          className={
            compact ? 'text-[10px] text-text-muted' : 'mt-0.5 text-xs text-text-muted'
          }
        >
          {subtitle}
        </p>
      </div>

      <div
        className={
          compact
            ? 'grid flex-1 auto-rows-fr grid-cols-2 gap-2 sm:grid-cols-4'
            : 'grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4'
        }
      >
        {cards.map((card) => {
          const Icon = card.icon;
          const tone = TONES[card.tone];
          const isOpen = openInfo === card.label;

          return (
            <Card
              key={card.label}
              className="relative flex h-full flex-col overflow-hidden"
            >
              <span
                aria-hidden="true"
                className={`absolute inset-x-0 top-0 ${compact ? 'h-0.5' : 'h-1'} ${tone.accent}`}
              />
              <CardContent
                className={`flex flex-1 flex-col ${compact ? 'p-3' : 'p-4'}`}
              >
                <div
                  className={`flex items-start ${compact ? 'gap-2' : 'justify-between gap-3'}`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-1.5">
                      <p
                        className={`min-w-0 font-semibold uppercase tracking-wide text-text-muted ${
                          compact
                            ? 'line-clamp-2 text-[9px] leading-tight'
                            : 'text-[11px]'
                        }`}
                        title={card.label}
                      >
                        {card.label}
                      </p>
                      {compact && (
                        <InfoButton
                          label={card.label}
                          open={isOpen}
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
                        open={isOpen}
                        onToggle={() =>
                          setOpenInfo((current) =>
                            current === card.label ? null : card.label
                          )
                        }
                      />
                      <span
                        className={`flex h-9 w-9 items-center justify-center rounded-lg ${tone.icon}`}
                      >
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
                  open={isOpen}
                  className={compact ? 'mt-1.5 text-[9px] leading-snug' : undefined}
                >
                  {card.info}
                </InfoNote>

                <div
                  className={
                    compact ? 'mt-auto pt-1.5' : 'mt-auto space-y-2 pt-3'
                  }
                >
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
                      className={`w-full overflow-hidden rounded-full bg-slate-100 ${
                        compact ? 'h-1' : 'h-1.5'
                      }`}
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
