import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/cn';

interface FilterDateRangeMenuProps {
  dateFrom: string;
  dateTo: string;
  onChange: (dateFrom: string, dateTo: string) => void;
  onClose: () => void;
}

const MONTHS = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

const WEEKDAYS = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

function pad(value: number) {
  return String(value).padStart(2, '0');
}

function toISO(date: Date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
    date.getDate()
  )}`;
}

function parseISO(value: string) {
  const [year, month, day] = value.split('-').map(Number);
  return new Date(year, month - 1, day);
}

function todayISO() {
  return toISO(new Date());
}

function addDays(date: Date, days: number) {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

function isSameDay(a: Date, b: Date) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export function FilterDateRangeMenu({
  dateFrom,
  dateTo,
  onChange,
  onClose,
}: FilterDateRangeMenuProps) {
  const [tab, setTab] = useState<'7' | '30' | 'custom'>('custom');
  const [viewMonth, setViewMonth] = useState(() => {
    const base = parseISO(dateFrom || todayISO());
    return new Date(base.getFullYear(), base.getMonth(), 1);
  });
  const [draftStart, setDraftStart] = useState<string | null>(null);
  const [draftEnd, setDraftEnd] = useState<string | null>(null);

  const year = viewMonth.getFullYear();
  const month = viewMonth.getMonth();
  const firstWeekday = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells: (Date | null)[] = [
    ...Array.from({ length: firstWeekday }, () => null),
    ...Array.from(
      { length: daysInMonth },
      (_, index) => new Date(year, month, index + 1)
    ),
  ];

  const start = draftStart
    ? parseISO(draftStart)
    : parseISO(dateFrom || todayISO());
  const end = draftStart
    ? draftEnd
      ? parseISO(draftEnd)
      : null
    : parseISO(dateTo || todayISO());

  const applyQuickRange = (days: number) => {
    const last = parseISO(todayISO());
    const first = addDays(last, -(days - 1));
    onChange(toISO(first), toISO(last));
    onClose();
  };

  const handleSelectDay = (date: Date) => {
    const iso = toISO(date);

    if (!draftStart || draftEnd) {
      setDraftStart(iso);
      setDraftEnd(null);
      return;
    }

    if (iso < draftStart) {
      setDraftStart(iso);
      return;
    }

    setDraftEnd(iso);
    onChange(draftStart, iso);
    onClose();
  };

  const changeMonth = (offset: number) => {
    setViewMonth(new Date(year, month + offset, 1));
  };

  return (
    <div className="w-[320px] max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl border border-emerald-900/10 bg-white/95 shadow-[0_8px_24px_-8px_rgba(22,62,41,0.18)] backdrop-blur-md">
      <div className="flex items-center gap-1 border-b border-emerald-900/10 bg-emerald-50/70 p-1.5">
        <button
          type="button"
          onClick={() => {
            setTab('7');
            applyQuickRange(7);
          }}
          className={cn(
            'flex-1 rounded-lg px-2 py-1.5 text-[11px] font-semibold transition-colors',
            tab === '7'
              ? 'bg-white text-emerald-900 shadow-sm'
              : 'text-text-muted hover:bg-white/70 hover:text-text-heading'
          )}
        >
          7 Hari Terakhir
        </button>
        <button
          type="button"
          onClick={() => {
            setTab('30');
            applyQuickRange(30);
          }}
          className={cn(
            'flex-1 rounded-lg px-2 py-1.5 text-[11px] font-semibold transition-colors',
            tab === '30'
              ? 'bg-white text-emerald-900 shadow-sm'
              : 'text-text-muted hover:bg-white/70 hover:text-text-heading'
          )}
        >
          30 Hari Terakhir
        </button>
        <button
          type="button"
          onClick={() => setTab('custom')}
          className={cn(
            'flex-1 rounded-lg px-2 py-1.5 text-[11px] font-semibold transition-colors',
            tab === 'custom'
              ? 'bg-white text-emerald-900 shadow-sm'
              : 'text-text-muted hover:bg-white/70 hover:text-text-heading'
          )}
        >
          Kustom
        </button>
      </div>

      <div className="p-3">
        <div className="mb-2 flex items-center justify-between">
          <button
            type="button"
            onClick={() => changeMonth(-1)}
            className="flex h-7 w-7 items-center justify-center rounded-lg text-text-muted transition-colors hover:bg-emerald-50 hover:text-emerald-900"
            aria-label="Bulan sebelumnya"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <p className="text-xs font-bold text-text-heading">
            {MONTHS[month]} {year}
          </p>
          <button
            type="button"
            onClick={() => changeMonth(1)}
            className="flex h-7 w-7 items-center justify-center rounded-lg text-text-muted transition-colors hover:bg-emerald-50 hover:text-emerald-900"
            aria-label="Bulan berikutnya"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        <div className="grid grid-cols-7 gap-y-1 text-center">
          {WEEKDAYS.map((day) => (
            <span
              key={day}
              className="py-1 text-[10px] font-semibold uppercase tracking-wide text-text-muted"
            >
              {day}
            </span>
          ))}
          {cells.map((date, index) => {
            if (!date) {
              return <span key={`empty-${index}`} />;
            }

            const isStart = isSameDay(date, start);
            const isEnd = end ? isSameDay(date, end) : false;
            const inRange =
              Boolean(end) && date > start && end !== null && date < end;
            const isToday = isSameDay(date, parseISO(todayISO()));

            return (
              <button
                key={toISO(date)}
                type="button"
                onClick={() => handleSelectDay(date)}
                className={cn(
                  'mx-auto flex h-7 w-7 items-center justify-center rounded-lg text-[11px] font-medium transition-colors',
                  isStart || isEnd
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : inRange
                      ? 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                      : 'text-text-heading hover:bg-emerald-50',
                  isToday &&
                    !isStart &&
                    !isEnd &&
                    'ring-1 ring-emerald-300'
                )}
              >
                {date.getDate()}
              </button>
            );
          })}
        </div>

        <p className="mt-3 rounded-lg bg-emerald-50/70 px-2.5 py-1.5 text-[10px] font-medium text-emerald-900/75">
          {draftStart && !draftEnd
            ? 'Pilih tanggal akhir untuk menyelesaikan rentang.'
            : 'Pilih tanggal mulai, lalu tanggal akhir.'}
        </p>
      </div>
    </div>
  );
}
