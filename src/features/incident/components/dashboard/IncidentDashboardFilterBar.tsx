import { useEffect, useRef, useState } from 'react';
import type { LucideIcon } from 'lucide-react';
import {
  AlertTriangle,
  BarChart3,
  CalendarDays,
  Check,
  ChevronDown,
  Filter,
  MapPin,
  RotateCcw,
  Zap,
} from 'lucide-react';
import { Card } from '@/components/ui';
import { cn } from '@/lib/cn';
import type {
  DamageSeverity,
  IncidentMapFrequency,
  IncidentStatus,
} from '../../types';
import { FilterDateRangeMenu } from './FilterDateRangeMenu';
import type {
  IncidentDashboardFilter,
  IncidentFilterCounts,
} from './types';

interface IncidentDashboardFilterBarProps {
  filter: IncidentDashboardFilter;
  areaOptions: { value: string; label: string }[];
  counts?: IncidentFilterCounts;
  onChange: (next: IncidentDashboardFilter) => void;
  onReset: () => void;
  showAdvancedFilters?: boolean;
}

interface ChipOption {
  value: string;
  label: string;
  count?: number;
  dot?: string;
}

const CHIP_BASE =
  'inline-flex h-8 max-w-full items-center gap-1.5 rounded-full border border-emerald-900/10 bg-white/80 px-3 text-[11px] font-semibold text-text-heading shadow-sm transition-colors hover:border-emerald-700/20 hover:bg-emerald-50/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700/25';

const DATE_FORMATTER = new Intl.DateTimeFormat('id-ID', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
});

function formatRangeLabel(dateFrom: string, dateTo: string) {
  const from = DATE_FORMATTER.format(new Date(`${dateFrom}T00:00:00`));
  const to = DATE_FORMATTER.format(new Date(`${dateTo}T00:00:00`));
  return `${from} – ${to}`;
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
                  className={cn('h-1.5 w-1.5 shrink-0 rounded-full', option.dot)}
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
  options: ChipOption[];
  value: string;
  onSelect: (value: string) => void;
  open: boolean;
  onToggle: () => void;
  align?: 'left' | 'right';
}) {
  return (
    <div className="relative min-w-0">
      <button
        id={id}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={onToggle}
        title={`${prefix}: ${valueLabel}`}
        className={cn(CHIP_BASE, 'w-full min-w-0 justify-between px-2.5')}
      >
        <Icon className="h-3.5 w-3.5 shrink-0 text-emerald-700" aria-hidden="true" />
        <span className="min-w-0 flex-1 truncate">{valueLabel}</span>
        <ChevronDown
          className={cn(
            'h-3.5 w-3.5 shrink-0 transition-transform',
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

export function IncidentDashboardFilterBar({
  filter,
  areaOptions,
  counts,
  onChange,
  onReset,
  showAdvancedFilters = true,
}: IncidentDashboardFilterBarProps) {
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

  const areaTotal = Object.values(counts?.area ?? {}).reduce(
    (sum, value) => sum + value,
    0
  );

  const areaChipOptions: ChipOption[] = [
    {
      value: 'ALL',
      label: 'Semua Area',
      count: counts?.area ? areaTotal : undefined,
    },
    ...areaOptions.map((option) => ({
      value: option.value,
      label: option.label,
      count: counts?.area?.[option.value],
    })),
  ];

  const statusOptions: ChipOption[] = [
    {
      value: 'ALL',
      label: 'Semua Status',
      dot: 'bg-slate-400',
      count: counts?.status?.ALL,
    },
    {
      value: 'PENDING_APPROVAL',
      label: 'Menunggu Approval',
      dot: 'bg-amber-400',
      count: counts?.status?.PENDING_APPROVAL,
    },
    {
      value: 'APPROVED',
      label: 'Sudah Approved',
      dot: 'bg-emerald-500',
      count: counts?.status?.APPROVED,
    },
  ];

  const severityOptions: ChipOption[] = [
    {
      value: 'ALL',
      label: 'Semua Tingkat',
      dot: 'bg-slate-400',
      count: counts?.severity?.ALL,
    },
    {
      value: 'RINGAN',
      label: 'Ringan',
      dot: 'bg-emerald-500',
      count: counts?.severity?.RINGAN,
    },
    {
      value: 'SEDANG',
      label: 'Sedang',
      dot: 'bg-amber-400',
      count: counts?.severity?.SEDANG,
    },
    {
      value: 'PARAH',
      label: 'Parah',
      dot: 'bg-rose-500',
      count: counts?.severity?.PARAH,
    },
  ];

  const frequencyOptions: ChipOption[] = [
    { value: 'ALL', label: 'Semua Frekuensi', dot: 'bg-slate-400' },
    { value: 'HIGH', label: 'Sering (≥3)', dot: 'bg-rose-500' },
    { value: 'MEDIUM', label: 'Sedang (2)', dot: 'bg-amber-400' },
    { value: 'LOW', label: 'Jarang (1)', dot: 'bg-emerald-500' },
  ];

  const areaLabel =
    areaOptions.find((option) => option.value === filter.areaId)?.label ??
    'Semua Area';
  const statusLabel =
    statusOptions.find((option) => option.value === filter.status)?.label ??
    'Semua Status';
  const severityLabel =
    severityOptions.find((option) => option.value === filter.severity)
      ?.label ?? 'Semua Tingkat';
  const frequencyLabel =
    frequencyOptions.find((option) => option.value === filter.frequency)
      ?.label ?? 'Semua Frekuensi';
  const filterGridClass = showAdvancedFilters
    ? 'grid-cols-[auto_minmax(0,0.92fr)_minmax(0,1.08fr)_minmax(0,0.92fr)_minmax(0,1.12fr)_minmax(0,1.48fr)_auto]'
    : 'grid-cols-[auto_minmax(0,1.1fr)_minmax(0,1fr)_minmax(0,1.6fr)_auto]';

  return (
    <Card className="sticky top-20 z-20 rounded-2xl border border-emerald-900/10 bg-white/80 shadow-[0_4px_20px_-4px_rgba(22,62,41,0.06)] backdrop-blur-md">
      <div
        ref={containerRef}
        role="group"
        aria-label="Filter analitik insiden"
        className={cn(
          'grid items-center gap-1.5 p-2.5 sm:px-3',
          filterGridClass
        )}
      >
        <span className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full bg-emerald-50/80 px-2.5 text-[11px] font-bold text-emerald-900">
          <Filter className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
          Filter
        </span>

        <DropdownChip
          id="filter-area"
          icon={MapPin}
          prefix="Area"
          valueLabel={areaLabel}
          options={areaChipOptions}
          value={filter.areaId}
          open={openMenu === 'area'}
          onToggle={() => toggleMenu('area')}
          onSelect={(value) => {
            onChange({ ...filter, areaId: value });
            closeMenu();
          }}
        />

        <DropdownChip
          id="filter-status"
          icon={Zap}
          prefix="Status"
          valueLabel={statusLabel}
          options={statusOptions}
          value={filter.status}
          open={openMenu === 'status'}
          onToggle={() => toggleMenu('status')}
          onSelect={(value) => {
            onChange({
              ...filter,
              status: value as IncidentStatus | 'ALL',
            });
            closeMenu();
          }}
        />

        {showAdvancedFilters && (
          <>
            <DropdownChip
              id="filter-severity"
              icon={AlertTriangle}
              prefix="Kerusakan"
              valueLabel={severityLabel}
              options={severityOptions}
              value={filter.severity}
              open={openMenu === 'severity'}
              onToggle={() => toggleMenu('severity')}
              onSelect={(value) => {
                onChange({
                  ...filter,
                  severity: value as DamageSeverity | 'ALL',
                });
                closeMenu();
              }}
            />

            <DropdownChip
              id="filter-frequency"
              icon={BarChart3}
              prefix="Frekuensi"
              valueLabel={frequencyLabel}
              options={frequencyOptions}
              value={filter.frequency}
              open={openMenu === 'frequency'}
              onToggle={() => toggleMenu('frequency')}
              onSelect={(value) => {
                onChange({
                  ...filter,
                  frequency: value as IncidentMapFrequency,
                });
                closeMenu();
              }}
            />
          </>
        )}

        <div className="relative min-w-0">
          <button
            id="filter-date-range"
            type="button"
            aria-haspopup="dialog"
            aria-expanded={openMenu === 'date'}
            onClick={() => toggleMenu('date')}
            className={cn(
              CHIP_BASE,
              'w-full min-w-0 justify-between px-2.5 tabular-nums'
            )}
          >
            <CalendarDays className="h-3.5 w-3.5 shrink-0 text-emerald-700" aria-hidden="true" />
            <span className="min-w-0 flex-1 truncate whitespace-nowrap font-semibold">
              {formatRangeLabel(filter.dateFrom, filter.dateTo)}
            </span>
            <ChevronDown
              className={cn(
                'h-3.5 w-3.5 shrink-0 transition-transform',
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
          className="inline-flex h-8 shrink-0 items-center gap-1.5 justify-self-end rounded-full border border-emerald-900/10 bg-white/80 px-2.5 text-[11px] font-semibold text-emerald-800 shadow-sm transition-colors hover:bg-emerald-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          Reset Filter
        </button>
      </div>
    </Card>
  );
}
