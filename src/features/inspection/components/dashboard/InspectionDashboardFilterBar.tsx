import { useEffect, useRef, useState } from 'react';
import {
  CalendarDays,
  ChevronDown,
  Filter,
  MapPin,
  RotateCcw,
  Tags,
} from 'lucide-react';
import { Card } from '@/components/ui';
import { FilterDateRangeMenu } from '@/components/dashboard/FilterDateRangeMenu';
import { cn } from '@/lib/cn';
import {
  INSPECTION_CATEGORY_META,
  type InspectionCategory,
  type InspectionStatus,
} from '../../types';
import type { InspectionDashboardFilter } from './inspectionDashboardAnalytics';

interface InspectionDashboardFilterBarProps {
  filter: InspectionDashboardFilter;
  areaOptions: { value: string; label: string }[];
  statusCounts: { key: InspectionStatus; name: string; total: number }[];
  onChange: (next: InspectionDashboardFilter) => void;
  onReset: () => void;
}

const MONTHS_SHORT = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'Mei',
  'Jun',
  'Jul',
  'Agu',
  'Sep',
  'Okt',
  'Nov',
  'Des',
];

function formatShortDate(value: string) {
  if (!value) return '—';
  const [year, month, day] = value.split('-').map(Number);
  return `${day} ${MONTHS_SHORT[month - 1] ?? ''} ${year}`;
}

function formatRangeLabel(dateFrom: string, dateTo: string) {
  if (!dateFrom && !dateTo) return 'Semua tanggal';
  if (!dateFrom) return `s/d ${formatShortDate(dateTo)}`;
  if (!dateTo) return `${formatShortDate(dateFrom)} s/d`;
  return `${formatShortDate(dateFrom)} – ${formatShortDate(dateTo)}`;
}

export function InspectionDashboardFilterBar({
  filter,
  areaOptions,
  statusCounts,
  onChange,
  onReset,
}: InspectionDashboardFilterBarProps) {
  const [dateMenuOpen, setDateMenuOpen] = useState(false);
  const dateMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!dateMenuOpen) return;

    const handlePointerDown = (event: MouseEvent) => {
      if (!dateMenuRef.current?.contains(event.target as Node)) {
        setDateMenuOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setDateMenuOpen(false);
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [dateMenuOpen]);

  const totalCount = statusCounts.reduce(
    (sum, status) => sum + status.total,
    0
  );
  const statusOptions = [
    { key: 'ALL' as const, label: 'Semua status', total: totalCount },
    ...statusCounts.map((status) => ({
      key: status.key,
      label: status.name,
      total: status.total,
    })),
  ];

  return (
    <Card className="border-white/70 bg-white/55 p-2.5 backdrop-blur-md">
      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1.5 px-1 text-[11px] font-bold uppercase tracking-wider text-text-muted">
          <Filter className="h-3.5 w-3.5 text-[#84B819]" />
          Filter
        </span>

        <label className="inline-flex items-center gap-1.5 rounded-full border border-white/70 bg-white/75 px-2.5 shadow-sm">
          <MapPin className="h-3.5 w-3.5 text-emerald-700" />
          <select
            aria-label="Filter area"
            value={filter.areaId}
            onChange={(event) =>
              onChange({ ...filter, areaId: event.target.value })
            }
            className="h-8 max-w-[190px] appearance-none bg-transparent pr-1 text-[11px] font-semibold text-text-heading outline-none"
          >
            <option value="ALL">Semua area</option>
            {areaOptions.map((area) => (
              <option key={area.value} value={area.value}>
                {area.label}
              </option>
            ))}
          </select>
        </label>

        <label className="inline-flex items-center gap-1.5 rounded-full border border-white/70 bg-white/75 px-2.5 shadow-sm">
          <Tags className="h-3.5 w-3.5 text-violet-600" />
          <select
            aria-label="Filter kategori inspeksi"
            value={filter.category}
            onChange={(event) =>
              onChange({
                ...filter,
                category: event.target.value as InspectionCategory | 'ALL',
              })
            }
            className="h-8 max-w-[210px] appearance-none bg-transparent pr-1 text-[11px] font-semibold text-text-heading outline-none"
          >
            <option value="ALL">Semua kategori</option>
            {Object.entries(INSPECTION_CATEGORY_META).map(([key, meta]) => (
              <option key={key} value={key}>
                {meta.label}
              </option>
            ))}
          </select>
        </label>

        <div ref={dateMenuRef} className="relative">
          <button
            type="button"
            aria-haspopup="dialog"
            aria-expanded={dateMenuOpen}
            onClick={() => setDateMenuOpen((open) => !open)}
            className="inline-flex h-8 items-center gap-1.5 rounded-full border border-white/70 bg-white/75 px-2.5 text-[11px] font-semibold text-text-heading shadow-sm transition-colors hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#84B819]/30"
          >
            <CalendarDays className="h-3.5 w-3.5 text-sky-600" />
            <span className="whitespace-nowrap tabular-nums">
              {formatRangeLabel(filter.dateFrom, filter.dateTo)}
            </span>
            <ChevronDown
              className={cn(
                'h-3.5 w-3.5 shrink-0 text-text-muted transition-transform',
                dateMenuOpen && 'rotate-180'
              )}
            />
          </button>
          {dateMenuOpen && (
            <div className="absolute left-0 top-full z-50 mt-2">
              <FilterDateRangeMenu
                dateFrom={filter.dateFrom}
                dateTo={filter.dateTo}
                onChange={(dateFrom, dateTo) => {
                  onChange({ ...filter, dateFrom, dateTo });
                  setDateMenuOpen(false);
                }}
                onClose={() => setDateMenuOpen(false)}
              />
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={() => {
            setDateMenuOpen(false);
            onReset();
          }}
          className="ml-auto inline-flex h-8 items-center gap-1.5 rounded-full border border-white/70 bg-white/75 px-3 text-[11px] font-semibold text-text-muted shadow-sm transition-colors hover:bg-white hover:text-text-heading"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset
        </button>
      </div>

      <div className="mt-2 flex flex-wrap items-center gap-1.5">
        {statusOptions.map((status) => {
          const active = filter.status === status.key;
          return (
            <button
              key={status.key}
              type="button"
              aria-pressed={active}
              onClick={() =>
                onChange({
                  ...filter,
                  status: status.key as InspectionStatus | 'ALL',
                })
              }
              className={cn(
                'inline-flex h-7 items-center gap-1.5 rounded-full border px-2.5 text-[10px] font-semibold transition-colors',
                active
                  ? 'border-[#84B819]/60 bg-[#84B819]/15 text-emerald-900'
                  : 'border-white/70 bg-white/60 text-text-muted hover:bg-white hover:text-text-heading'
              )}
            >
              {status.label}
              <span
                className={cn(
                  'rounded-full px-1.5 py-0.5 text-[9px] font-bold tabular-nums',
                  active
                    ? 'bg-[#84B819]/20 text-emerald-900'
                    : 'bg-slate-100 text-slate-600'
                )}
              >
                {status.total}
              </span>
            </button>
          );
        })}
      </div>
    </Card>
  );
}
