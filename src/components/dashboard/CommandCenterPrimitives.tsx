import { useState, type ReactNode } from 'react';
import { InfoButton, InfoNote } from './InfoHint';

export function SectionFrame({
  id,
  title,
  action,
  info,
  children,
}: {
  id: string;
  title: string;
  action?: ReactNode;
  info?: string;
  children: ReactNode;
}) {
  const [infoOpen, setInfoOpen] = useState(false);
  const noteId = `command-section-info-${id}`;

  return (
    <section
      aria-labelledby={`command-${id}`}
      className="flex h-full flex-col gap-2"
    >
      <div className="flex items-center gap-2.5 px-2 py-1.5">
        <h2
          id={`command-${id}`}
          className="text-base font-bold tracking-tight text-text-heading"
        >
          {title}
        </h2>
        {(action || info) && (
          <div className="ml-auto flex items-center gap-2">
            {action}
            {info && (
              <InfoButton
                label={title}
                open={infoOpen}
                onToggle={() => setInfoOpen((current) => !current)}
                controlsId={noteId}
              />
            )}
          </div>
        )}
      </div>
      {info && (
        <InfoNote open={infoOpen} id={noteId} className="mx-2 mt-0">
          {info}
        </InfoNote>
      )}
      {children}
    </section>
  );
}

export function MetricTile({
  label,
  value,
  detail,
  tone = 'default',
  info,
}: {
  label: string;
  value: string | number;
  detail: string;
  tone?: 'default' | 'warning' | 'danger';
  info?: string;
}) {
  const [infoOpen, setInfoOpen] = useState(false);
  const noteId = `metric-info-${label
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')}`;
  const toneClass =
    tone === 'danger'
      ? 'border-rose-200/70 bg-rose-50/60 text-rose-700'
      : tone === 'warning'
        ? 'border-amber-200/70 bg-amber-50/60 text-amber-800'
        : 'border-white/80 bg-white/55 text-text-heading';

  return (
    <div
      className={`rounded-xl border p-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.7)] backdrop-blur-sm ${toneClass}`}
    >
      <div className="flex items-start justify-between gap-2">
        <p className="text-xs font-medium opacity-80">{label}</p>
        {info && (
          <InfoButton
            label={label}
            open={infoOpen}
            onToggle={() => setInfoOpen((current) => !current)}
            controlsId={noteId}
          />
        )}
      </div>
      <p className="mt-1 text-xl font-bold tabular-nums">{value}</p>
      <p className="mt-1 text-[11px] opacity-75">{detail}</p>
      {info && (
        <InfoNote
          open={infoOpen}
          id={noteId}
          className="mt-2 border-[#84B819]/20 bg-white/50 text-[10px] text-current"
        >
          {info}
        </InfoNote>
      )}
    </div>
  );
}
