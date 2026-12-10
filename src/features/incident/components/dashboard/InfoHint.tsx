import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { Info } from 'lucide-react';
import { cn } from '@/lib/cn';

export function InfoButton({
  label,
  description,
  className,
}: {
  label: string;
  description: string;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState<{
    left: number;
    top: number;
    above: boolean;
  } | null>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const popoverId = `info-${useId()}`;

  useEffect(() => {
    if (!open) return;

    const updatePosition = () => {
      const rect = buttonRef.current?.getBoundingClientRect();
      if (!rect) return;

      const popoverWidth = Math.min(280, window.innerWidth - 16);
      const showOnRight = rect.right + popoverWidth + 8 <= window.innerWidth;
      const above = rect.top > window.innerHeight / 2;
      setPosition({
        left: showOnRight
          ? rect.right + 8
          : Math.max(8, rect.left - popoverWidth - 8),
        top: above ? rect.top - 8 : rect.bottom + 8,
        above,
      });
    };

    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (
        !buttonRef.current?.contains(target) &&
        !popoverRef.current?.contains(target)
      ) {
        setOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };

    updatePosition();
    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', updatePosition, true);
    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', updatePosition, true);
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        aria-label={`Info ${label}`}
        aria-expanded={open}
        aria-controls={popoverId}
        aria-describedby={open ? popoverId : undefined}
        title={open ? 'Sembunyikan info' : `Info ${label}`}
        onClick={() => setOpen((current) => !current)}
        className={cn(
          'inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-[#84B819]/35 bg-white/70 text-[#84B819] transition-colors hover:bg-[#84B819]/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#84B819]/40',
          open && 'border-[#84B819]/60 bg-[#84B819]/15',
          className
        )}
      >
        <Info className="h-3 w-3" aria-hidden="true" />
      </button>
      {open &&
        position &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            ref={popoverRef}
            id={popoverId}
            role="tooltip"
            className="fixed z-[2000] w-[280px] max-w-[calc(100vw-1rem)] rounded-xl border border-[#84B819]/30 bg-white px-3 py-2.5 text-xs leading-relaxed text-slate-700 shadow-xl"
            style={{
              left: position.left,
              top: position.top,
              transform: position.above ? 'translateY(-100%)' : undefined,
            }}
          >
            {description}
          </div>,
          document.body
        )}
    </>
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
  return (
    <div className={cn('flex items-start justify-between gap-2', className)}>
      <div className="min-w-0 flex-1">{children}</div>
      <InfoButton label={label} description={description} />
    </div>
  );
}
