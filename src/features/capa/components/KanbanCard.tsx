import { Calendar, Camera, CheckCircle2, UserPlus, AlertCircle } from 'lucide-react';
import { Badge } from '@/components/ui';
import { cn } from '@/lib/cn';
import type { CapaItem } from '../types';

interface KanbanCardProps {
  capa: CapaItem;
  canDelegate: boolean;
  canVerify: boolean;
  onClick: (capa: CapaItem) => void;
}

export function KanbanCard({
  capa,
  canDelegate,
  canVerify,
  onClick,
}: KanbanCardProps) {
  const isDelegatable = capa.status === 'OPEN' && canDelegate;
  const isVerifiable = capa.status === 'NEED_VERIFICATION' && canVerify;

  return (
    <button
      type="button"
      onClick={() => onClick(capa)}
      className={cn(
        'w-full rounded-xl border bg-white p-3.5 text-left shadow-sm transition-all hover:shadow-md',
        isDelegatable
          ? 'border-sky-300 ring-1 ring-sky-200 hover:border-sky-500'
          : isVerifiable
          ? 'border-orange-300 ring-1 ring-orange-200 hover:border-orange-500'
          : 'border-border-input hover:border-brand-primary/50'
      )}
    >
      <div className="flex items-center justify-between gap-2 mb-2">
        <span className="font-mono text-[11px] font-bold text-brand-primary">
          {capa.capaCode}
        </span>
        <Badge
          variant={
            capa.priority === 'HIGH'
              ? 'danger'
              : capa.priority === 'MEDIUM'
              ? 'warning'
              : 'default'
          }
        >
          {capa.priority}
        </Badge>
      </div>

      <p className="text-xs font-semibold text-text-heading line-clamp-3 leading-relaxed">
        {capa.description}
      </p>

      <div className="mt-3 space-y-1.5 text-[11px] text-text-muted">
        <div className="flex items-center justify-between">
          <span className="font-medium text-slate-700">{capa.department}</span>
          <span className="inline-flex items-center gap-1">
            <Calendar className="h-3 w-3" />
            {capa.dueDate}
          </span>
        </div>

        {capa.assigneeName && (
          <p className="text-slate-600">
            Eksekutor: <span className="font-semibold">{capa.assigneeName}</span>
          </p>
        )}

        {capa.revisionNote && capa.status === 'IN_PROGRESS' && (
          <p className="flex items-center gap-1 text-red-600 font-medium">
            <AlertCircle className="h-3 w-3 shrink-0" />
            Revisi: {capa.revisionNote}
          </p>
        )}
      </div>

      {isDelegatable && (
        <div className="mt-3 flex items-center gap-1.5 rounded-lg bg-sky-50 px-2.5 py-1.5 text-[11px] font-semibold text-sky-700">
          <UserPlus className="h-3.5 w-3.5" />
          Klik untuk Delegasi ke Aktor CAPA
        </div>
      )}

      {isVerifiable && (
        <div className="mt-3 flex items-center gap-1.5 rounded-lg bg-orange-50 px-2.5 py-1.5 text-[11px] font-semibold text-orange-700">
          <Camera className="h-3.5 w-3.5" />
          Klik untuk Verifikasi Foto Bukti
        </div>
      )}

      {capa.status === 'CLOSED' && (
        <div className="mt-3 flex items-center gap-1 text-[11px] font-semibold text-brand-primary">
          <CheckCircle2 className="h-3.5 w-3.5" />
          Verified by {capa.verifiedBy}
        </div>
      )}
    </button>
  );
}
