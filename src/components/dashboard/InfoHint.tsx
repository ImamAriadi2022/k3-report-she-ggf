import { useId, useState, type ReactNode } from 'react';
import { Info } from 'lucide-react';
import { cn } from '@/lib/cn';

interface InfoButtonProps {
  label: string;
  open: boolean;
  onToggle: () => void;
  controlsId?: string;
  className?: string;
}

export function InfoButton({
  label,
  open,
  onToggle,
  controlsId,
  className,
}: InfoButtonProps) {
  return (
    <button
      type="button"
      aria-label={`Info ${label}`}
      aria-expanded={open}
      aria-controls={controlsId}
      title={open ? 'Sembunyikan info' : `Info ${label}`}
      onClick={onToggle}
      className={cn(
        'inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-[#84B819]/35 bg-white/70 text-[#84B819] transition-colors hover:bg-[#84B819]/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#84B819]/40',
        open && 'border-[#84B819]/60 bg-[#84B819]/15',
        className
      )}
    >
      <Info className="h-3 w-3" aria-hidden="true" />
    </button>
  );
}

export function InfoNote({
  open,
  id,
  children,
  className,
}: {
  open: boolean;
  id?: string;
  children: ReactNode;
  className?: string;
}) {
  if (!open) return null;

  return (
    <p
      id={id}
      className={cn(
        'mt-2 rounded-lg border border-[#84B819]/25 bg-[#84B819]/5 px-2.5 py-2 text-[11px] font-normal leading-relaxed text-slate-600',
        className
      )}
    >
      {children}
    </p>
  );
}

export function InfoHeader({
  label,
  description,
  children,
  className,
}: {
  label: string;
  description: string;
  children: ReactNode;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const noteId = `info-note-${useId()}`;

  return (
    <div className={className}>
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">{children}</div>
        <InfoButton
          label={label}
          open={open}
          onToggle={() => setOpen((current) => !current)}
          controlsId={noteId}
        />
      </div>
      <InfoNote open={open} id={noteId}>
        {description}
      </InfoNote>
    </div>
  );
}
