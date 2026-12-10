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
  'inline-flex h-8 items-center gap-1.5 rounded-full border px-2 text-[11px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/30';

const CHIP_TONES = {
  neutral: 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50',
  emerald:
    'border-emerald-200 bg-emerald-50/80 text-emerald-800 hover:bg-emerald-100',
  sky: 'border-sky-200 bg-sky-50/80 text-sky-800 hover:bg-sky-100',
  amber: 'border-amber-200 bg-amber-50/80 text-amber-800 hover:bg-amber-100',
  violet:
    'border-violet-200 bg-violet-50/80 text-violet-800 hover:bg-violet-100',
  teal: 'border-teal-200 bg-teal-50/80 text-teal-800 hover:bg-teal-100',
} as const;

type ChipTone = keyof typeof CHIP_TONES;

function formatRangeLabel(dateFrom: string, dateTo: string) {
  const format = (value: string) => {
    const [year, month, day] = value.split('-');
    return `${month}/${day}/${year}`;
  };
  return `${format(dateFrom)} - ${format(dateTo)}`;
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
        'absolute top-full z-50 mt-2 w-[240px] overflow-hidden rounded-xl border border-border-input bg-white shadow-xl',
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
                  ? 'bg-slate-50 font-semibold text-text-heading'
                  : 'text-text-heading hover:bg-slate-50'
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
  tone,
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
  tone: ChipTone;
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
        className={cn(CHIP_BASE, CHIP_TONES[tone])}
      >
        <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span className="max-w-[112px] truncate">{valueLabel}</span>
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

  return (
    <Card className="z-20 lg:sticky lg:top-20">
      <div
        ref={containerRef}
        role="group"
        aria-label="Filter analitik insiden"
        className="flex flex-wrap items-center gap-1.5 p-2"
      >
        <span
          className={cn(
            CHIP_BASE,
            'border-slate-200 bg-white text-slate-700'
          )}
        >
          <Filter className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
          Filter
        </span>

        <DropdownChip
          id="filter-area"
          icon={MapPin}
          prefix="Area"
          valueLabel={areaLabel}
          tone="emerald"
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
          tone="sky"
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
              tone="amber"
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
              tone="violet"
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

        <div className="relative">
          <button
            id="filter-date-range"
            type="button"
            aria-haspopup="dialog"
            aria-expanded={openMenu === 'date'}
            onClick={() => toggleMenu('date')}
            className={cn(
              CHIP_BASE,
              CHIP_TONES.teal,
              'tabular-nums'
            )}
          >
            <CalendarDays className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="whitespace-nowrap font-semibold">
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
          className="ml-auto inline-flex h-8 items-center gap-1.5 rounded-full px-2 text-[11px] font-semibold text-rose-600 transition-colors hover:bg-rose-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-300"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          Reset Filter
        </button>
      </div>
    </Card>
  );
}
