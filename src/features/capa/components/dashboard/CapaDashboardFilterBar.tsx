import { useEffect, useRef, useState } from 'react';
import type { LucideIcon } from 'lucide-react';
import {
  AlertTriangle,
  CalendarDays,
  Check,
  ChevronDown,
  Filter,
  MapPin,
  RotateCcw,
  Zap,
} from 'lucide-react';
import { Card } from '@/components/ui';
import { FilterDateRangeMenu } from '@/components/dashboard/FilterDateRangeMenu';
import { cn } from '@/lib/cn';
import type { CapaPriority } from '../../types';
import type {
  CapaAreaOption,
  CapaDashboardFilter,
  CapaDashboardStatusFilter,
} from './types';

export interface CapaFilterCounts {
  status: Record<CapaDashboardStatusFilter, number>;
  priority: Record<CapaPriority | 'ALL', number>;
  area: Record<string, number>;
}

interface CapaDashboardFilterBarProps {
  filter: CapaDashboardFilter;
  areaOptions: CapaAreaOption[];
  counts: CapaFilterCounts;
  onChange: (next: CapaDashboardFilter) => void;
  onReset: () => void;
}

interface ChipOption {
  value: string;
  label: string;
  count?: number;
  dot?: string;
}

const CHIP_BASE =
  'inline-flex h-8 max-w-full items-center gap-1.5 rounded-full border border-emerald-900/10 bg-white/80 px-3 text-[11px] font-semibold text-text-heading shadow-sm transition-colors hover:border-emerald-700/20 hover:bg-emerald-50/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700/25';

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

function ChipMenu({
  id,
  options,
  value,
  onSelect,
  align = 'left',
}: {
  id: string;
  options: ChipOption[];
  value: string;
  onSelect: (value: string) => void;
  align?: 'left' | 'right';
}) {
  return (
    <div
      role="listbox"
      aria-labelledby={id}
      className={cn(
        'absolute top-full z-50 mt-2 w-[240px] overflow-hidden rounded-2xl border border-emerald-900/10 bg-white/95 shadow-[0_8px_24px_-8px_rgba(22,62,41,0.18)] backdrop-blur-md',
        align === 'right' ? 'right-0' : 'left-0'
      )}
    >
      <div className="max-h-72 overflow-y-auto p-1.5">
        {options.map((option) => {
          const selected = option.value === value;

          return (
            <button
              key={option.value}
              type="button"
              role="option"
              aria-selected={selected}
              onClick={() => onSelect(option.value)}
              className={cn(
                'flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-[11px] transition-colors',
                selected
                  ? 'bg-emerald-50 font-semibold text-emerald-950'
                  : 'text-text-heading hover:bg-emerald-50/70'
              )}
            >
              <span className="flex h-3.5 w-3.5 shrink-0 items-center justify-center">
                {selected && (
                  <Check className="h-3.5 w-3.5 text-brand-primary" />
                )}
              </span>
              {option.dot && (
                <span
                  className={cn(
                    'h-1.5 w-1.5 shrink-0 rounded-full',
                    option.dot
                  )}
                />
              )}
              <span className="min-w-0 flex-1 truncate">{option.label}</span>
              {option.count !== undefined && (
                <span className="shrink-0 tabular-nums text-text-muted">
                  ({option.count})
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function DropdownChip({
  id,
  icon: Icon,
  prefix,
  valueLabel,
  iconClass,
  options,
  value,
  onSelect,
  open,
  onToggle,
  align = 'left',
}: {
  id: string;
  icon: LucideIcon;
  prefix: string;
  valueLabel: string;
  iconClass: string;
  options: ChipOption[];
  value: string;
  onSelect: (value: string) => void;
  open: boolean;
  onToggle: () => void;
  align?: 'left' | 'right';
}) {
  return (
    <div className="relative">
      <button
        id={id}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={onToggle}
        title={`${prefix}: ${valueLabel}`}
        className={CHIP_BASE}
      >
        <Icon className={cn('h-3.5 w-3.5 shrink-0', iconClass)} aria-hidden="true" />
        <span className="max-w-[150px] truncate">{valueLabel}</span>
        <ChevronDown
          className={cn(
            'h-3.5 w-3.5 shrink-0 text-text-muted transition-transform',
            open && 'rotate-180'
          )}
          aria-hidden="true"
        />
      </button>
      {open && (
        <ChipMenu
          id={id}
          options={options}
          value={value}
          onSelect={onSelect}
          align={align}
        />
      )}
    </div>
  );
}

export function CapaDashboardFilterBar({
  filter,
  areaOptions,
  counts,
  onChange,
  onReset,
}: CapaDashboardFilterBarProps) {
  const [openMenu, setOpenMenu] = useState<string | null>(null);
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

  const toggleMenu = (key: string) => {
    setOpenMenu((current) => (current === key ? null : key));
  };
  const closeMenu = () => setOpenMenu(null);

  const statusOptions: ChipOption[] = [
    {
      value: 'ALL',
      label: 'Semua Status',
      dot: 'bg-slate-400',
      count: counts.status.ALL,
    },
    {
      value: 'OPEN',
      label: 'Open',
      dot: 'bg-sky-500',
      count: counts.status.OPEN,
    },
    {
      value: 'DELEGATED',
      label: 'Delegated',
      dot: 'bg-violet-500',
      count: counts.status.DELEGATED,
    },
    {
      value: 'IN_PROGRESS',
      label: 'In Progress',
      dot: 'bg-amber-500',
      count: counts.status.IN_PROGRESS,
    },
    {
      value: 'NEED_VERIFICATION',
      label: 'Menunggu Verifikasi',
      dot: 'bg-orange-500',
      count: counts.status.NEED_VERIFICATION,
    },
    {
      value: 'CLOSED',
      label: 'Closed',
      dot: 'bg-emerald-600',
      count: counts.status.CLOSED,
    },
    {
      value: 'OVERDUE',
      label: 'Overdue',
      dot: 'bg-rose-500',
      count: counts.status.OVERDUE,
    },
  ];

  const priorityOptions: ChipOption[] = [
    {
      value: 'ALL',
      label: 'Semua Prioritas',
      dot: 'bg-slate-400',
      count: counts.priority.ALL,
    },
    {
      value: 'HIGH',
      label: 'Prioritas Tinggi',
      dot: 'bg-rose-500',
      count: counts.priority.HIGH,
    },
    {
      value: 'MEDIUM',
      label: 'Prioritas Sedang',
      dot: 'bg-amber-400',
      count: counts.priority.MEDIUM,
    },
    {
      value: 'LOW',
      label: 'Prioritas Rendah',
      dot: 'bg-emerald-500',
      count: counts.priority.LOW,
    },
  ];

  const areaOptionsWithCounts: ChipOption[] = [
    {
      value: 'ALL',
      label: 'Semua Area / PIC',
      count: Object.values(counts.area).reduce((sum, value) => sum + value, 0),
    },
    ...areaOptions.map((option) => ({
      value: option.value,
      label: option.label,
      count: counts.area[option.value],
    })),
  ];

  const areaLabel =
    areaOptions.find((option) => option.value === filter.areaName)?.label ??
    'Semua Area / PIC';
  const statusLabel =
    statusOptions.find((option) => option.value === filter.status)?.label ??
    'Semua Status';
  const priorityLabel =
    priorityOptions.find((option) => option.value === filter.priority)?.label ??
    'Semua Prioritas';

  return (
    <Card className="z-20 rounded-2xl border border-emerald-900/10 bg-white/80 shadow-[0_4px_20px_-4px_rgba(22,62,41,0.06)] backdrop-blur-md">
      <div
        ref={containerRef}
        role="group"
        aria-label="Filter analitik CAPA"
        className="flex flex-wrap items-center gap-2 p-2.5 sm:px-3"
      >
        <span className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full bg-emerald-50/80 px-2.5 text-[11px] font-bold text-emerald-900">
          <Filter className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
          Filter
        </span>

        <DropdownChip
          id="capa-filter-area"
          icon={MapPin}
          prefix="Area"
          valueLabel={areaLabel}
          iconClass="text-emerald-700"
          options={areaOptionsWithCounts}
          value={filter.areaName}
          open={openMenu === 'area'}
          onToggle={() => toggleMenu('area')}
          onSelect={(value) => {
            onChange({ ...filter, areaName: value });
            closeMenu();
          }}
        />

        <DropdownChip
          id="capa-filter-status"
          icon={Zap}
          prefix="Status"
          valueLabel={statusLabel}
          iconClass="text-emerald-700"
          options={statusOptions}
          value={filter.status}
          open={openMenu === 'status'}
          onToggle={() => toggleMenu('status')}
          onSelect={(value) => {
            onChange({
              ...filter,
              status: value as CapaDashboardStatusFilter,
            });
            closeMenu();
          }}
        />

        <DropdownChip
          id="capa-filter-priority"
          icon={AlertTriangle}
          prefix="Prioritas"
          valueLabel={priorityLabel}
          iconClass="text-emerald-700"
          options={priorityOptions}
          value={filter.priority}
          open={openMenu === 'priority'}
          onToggle={() => toggleMenu('priority')}
          onSelect={(value) => {
            onChange({
              ...filter,
              priority: value as CapaPriority | 'ALL',
            });
            closeMenu();
          }}
        />

        <div className="relative">
          <button
            id="capa-filter-date"
            type="button"
            aria-haspopup="dialog"
            aria-expanded={openMenu === 'date'}
            onClick={() => toggleMenu('date')}
            className={cn(CHIP_BASE, 'tabular-nums')}
          >
            <CalendarDays className="h-3.5 w-3.5 shrink-0 text-emerald-700" aria-hidden="true" />
            <span className="whitespace-nowrap">
              {formatRangeLabel(filter.dateFrom, filter.dateTo)}
            </span>
            <ChevronDown
              className={cn(
                'h-3.5 w-3.5 shrink-0 text-text-muted transition-transform',
                openMenu === 'date' && 'rotate-180'
              )}
              aria-hidden="true"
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
          className="ml-auto inline-flex h-8 items-center gap-1.5 rounded-full border border-emerald-900/10 bg-white/80 px-3 text-[11px] font-semibold text-text-muted shadow-sm transition-colors hover:border-emerald-700/20 hover:bg-emerald-50/70 hover:text-text-heading focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700/25"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset
        </button>
      </div>
    </Card>
  );
}
