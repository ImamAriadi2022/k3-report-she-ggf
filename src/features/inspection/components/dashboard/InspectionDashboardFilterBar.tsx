import { useEffect, useRef, useState } from 'react';
import {
  CalendarDays,
  Check,
  ClipboardCheck,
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

const CHIP_BASE =
  'inline-flex h-8 max-w-full items-center gap-1.5 rounded-full border border-emerald-900/10 bg-white/80 px-3 text-[11px] font-semibold text-text-heading shadow-sm transition-colors hover:border-emerald-700/20 hover:bg-emerald-50/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700/25';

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
  const [openMenu, setOpenMenu] = useState<'date' | 'status' | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!openMenu) return;

    const handlePointerDown = (event: MouseEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) {
        setOpenMenu(null);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpenMenu(null);
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [openMenu]);

  const toggleMenu = (menu: 'date' | 'status') => {
    setOpenMenu((current) => (current === menu ? null : menu));
  };
  const closeMenu = () => setOpenMenu(null);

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
  const selectedStatus =
    statusOptions.find((status) => status.key === filter.status) ??
    statusOptions[0];

  return (
    <Card className="rounded-2xl border border-emerald-900/10 bg-white/80 shadow-[0_4px_20px_-4px_rgba(22,62,41,0.06)] backdrop-blur-md">
      <div
        ref={containerRef}
        className="grid grid-cols-[auto_minmax(0,1.05fr)_minmax(0,1.1fr)_minmax(0,0.95fr)_minmax(0,1.1fr)_auto] items-center gap-2 p-2.5 sm:px-3"
      >
        <span className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full bg-emerald-50/80 px-2.5 text-[11px] font-bold text-emerald-900">
          <Filter className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
          Filter
        </span>

        <label className="inline-flex h-8 w-full min-w-0 items-center gap-1.5 rounded-full border border-emerald-900/10 bg-white/80 px-2.5 shadow-sm transition-colors hover:border-emerald-700/20 hover:bg-emerald-50/70 focus-within:ring-2 focus-within:ring-emerald-700/25">
          <MapPin className="h-3.5 w-3.5 shrink-0 text-emerald-700" aria-hidden="true" />
          <select
            aria-label="Filter area"
            value={filter.areaId}
            onChange={(event) =>
              onChange({ ...filter, areaId: event.target.value })
            }
            className="min-w-0 flex-1 truncate appearance-none bg-transparent text-[11px] font-semibold text-text-heading outline-none"
          >
            <option value="ALL">Semua area</option>
            {areaOptions.map((area) => (
              <option key={area.value} value={area.value}>
                {area.label}
              </option>
            ))}
          </select>
          <ChevronDown className="h-3.5 w-3.5 shrink-0 text-text-muted" aria-hidden="true" />
        </label>

        <label className="inline-flex h-8 w-full min-w-0 items-center gap-1.5 rounded-full border border-emerald-900/10 bg-white/80 px-2.5 shadow-sm transition-colors hover:border-emerald-700/20 hover:bg-emerald-50/70 focus-within:ring-2 focus-within:ring-emerald-700/25">
          <Tags className="h-3.5 w-3.5 shrink-0 text-emerald-700" aria-hidden="true" />
          <select
            aria-label="Filter kategori inspeksi"
            value={filter.category}
            onChange={(event) =>
              onChange({
                ...filter,
                category: event.target.value as InspectionCategory | 'ALL',
              })
            }
            className="min-w-0 flex-1 truncate appearance-none bg-transparent text-[11px] font-semibold text-text-heading outline-none"
          >
            <option value="ALL">Semua kategori</option>
            {Object.entries(INSPECTION_CATEGORY_META).map(([key, meta]) => (
              <option key={key} value={key}>
                {meta.label}
              </option>
            ))}
          </select>
          <ChevronDown className="h-3.5 w-3.5 shrink-0 text-text-muted" aria-hidden="true" />
        </label>

        <div className="relative min-w-0">
          <button
            id="inspection-filter-status"
            type="button"
            aria-label={`Status inspeksi: ${selectedStatus.label}`}
            aria-haspopup="listbox"
            aria-expanded={openMenu === 'status'}
            onClick={() => toggleMenu('status')}
            className={cn(CHIP_BASE, 'w-full justify-between px-2.5')}
          >
            <span className="flex min-w-0 items-center gap-1.5">
              <ClipboardCheck className="h-3.5 w-3.5 shrink-0 text-emerald-700" aria-hidden="true" />
              <span className="truncate">{selectedStatus.label}</span>
            </span>
            <span className="shrink-0 rounded-full bg-emerald-50 px-1.5 py-0.5 text-[9px] font-bold tabular-nums text-emerald-800">
              {selectedStatus.total}
            </span>
            <ChevronDown
              className={cn(
                'h-3.5 w-3.5 shrink-0 text-text-muted transition-transform',
                openMenu === 'status' && 'rotate-180'
              )}
              aria-hidden="true"
            />
          </button>
          {openMenu === 'status' && (
            <div
              role="listbox"
              aria-labelledby="inspection-filter-status"
              className="absolute left-0 top-full z-50 mt-2 w-[220px] overflow-hidden rounded-2xl border border-emerald-900/10 bg-white/95 p-1.5 shadow-[0_8px_24px_-8px_rgba(22,62,41,0.18)] backdrop-blur-md"
            >
              {statusOptions.map((status) => {
                const active = filter.status === status.key;
                return (
                  <button
                    key={status.key}
                    type="button"
                    role="option"
                    aria-selected={active}
                    onClick={() => {
                      onChange({
                        ...filter,
                        status: status.key as InspectionStatus | 'ALL',
                      });
                      closeMenu();
                    }}
                    className={cn(
                      'flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-[11px] transition-colors',
                      active
                        ? 'bg-emerald-50 font-semibold text-emerald-950'
                        : 'text-text-heading hover:bg-emerald-50/70'
                    )}
                  >
                    <span className="flex h-3.5 w-3.5 shrink-0 items-center justify-center">
                      {active && <Check className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />}
                    </span>
                    <span className="min-w-0 flex-1 truncate">{status.label}</span>
                    <span className="shrink-0 tabular-nums text-text-muted">
                      ({status.total})
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="relative min-w-0">
          <button
            type="button"
            aria-haspopup="dialog"
            aria-expanded={openMenu === 'date'}
            aria-label={`Rentang tanggal: ${formatRangeLabel(filter.dateFrom, filter.dateTo)}`}
            onClick={() => toggleMenu('date')}
            className={cn(CHIP_BASE, 'w-full min-w-0 justify-between px-2.5 tabular-nums')}
          >
            <CalendarDays className="h-3.5 w-3.5 shrink-0 text-emerald-700" aria-hidden="true" />
            <span className="min-w-0 truncate whitespace-nowrap tabular-nums">
              {formatRangeLabel(filter.dateFrom, filter.dateTo)}
            </span>
            <ChevronDown
              className={cn(
                'h-3.5 w-3.5 shrink-0 text-text-muted transition-transform',
                openMenu === 'date' && 'rotate-180'
              )}
            />
          </button>
          {openMenu === 'date' && (
            <div className="absolute left-0 top-full z-50 mt-2">
              <FilterDateRangeMenu
                dateFrom={filter.dateFrom}
                dateTo={filter.dateTo}
                onChange={(dateFrom, dateTo) => {
                  onChange({ ...filter, dateFrom, dateTo });
                  closeMenu();
                }}
                onClose={closeMenu}
              />
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={() => {
            closeMenu();
            onReset();
          }}
          className="inline-flex h-8 shrink-0 items-center gap-1.5 justify-self-end rounded-full border border-emerald-900/10 bg-white/80 px-3 text-[11px] font-semibold text-text-muted shadow-sm transition-colors hover:border-emerald-700/20 hover:bg-emerald-50/70 hover:text-text-heading focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700/25"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset
        </button>
      </div>
    </Card>
  );
}
