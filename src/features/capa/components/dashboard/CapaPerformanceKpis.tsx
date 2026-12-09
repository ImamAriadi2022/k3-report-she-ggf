import { AlertTriangle, CheckCircle2, ClipboardCheck, Clock } from 'lucide-react';
import { Card, CardContent } from '@/components/ui';
import {
  isCapaOverdue,
  type CapaAnalyticsRecord,
} from '../../mocks/capaAnalyticsData';

interface CapaPerformanceKpisProps {
  records: CapaAnalyticsRecord[];
}

function daysBetween(start: string, end: string) {
  const startTime = new Date(`${start}T00:00:00`).getTime();
  const endTime = new Date(`${end}T00:00:00`).getTime();
  return Math.max(0, Math.round((endTime - startTime) / 86_400_000));
}

export function CapaPerformanceKpis({ records }: CapaPerformanceKpisProps) {
  const total = records.length;
  const closed = records.filter((record) => record.status === 'CLOSED').length;
  const completionRate = total > 0 ? Math.round((closed / total) * 100) : 0;
  const overdue = records.filter((record) => isCapaOverdue(record)).length;
  const waitingVerification = records.filter(
    (record) => record.status === 'NEED_VERIFICATION'
  ).length;

  const completionDurations = records
    .filter((record) => record.status === 'CLOSED' && record.closedAt)
    .map((record) => daysBetween(record.createdAt, record.closedAt as string));
  const averageCompletion =
    completionDurations.length > 0
      ? Math.round(
          completionDurations.reduce((totalDays, value) => totalDays + value, 0) /
            completionDurations.length
        )
      : 0;

  const cards = [
    {
      label: 'Completion Rate',
      value: `${completionRate}%`,
      hint: `${closed} dari ${total} CAPA closed`,
      icon: CheckCircle2,
      iconClass: 'bg-emerald-50 text-brand-primary',
      valueClass: 'text-brand-primary',
    },
    {
      label: 'Total Overdue',
      value: String(overdue),
      hint: 'Melewati tenggat waktu',
      icon: AlertTriangle,
      iconClass: 'bg-red-50 text-red-600',
      valueClass: 'text-red-600',
    },
    {
      label: 'Menunggu Verifikasi',
      value: String(waitingVerification),
      hint: 'Perlu pengecekan K3 Super',
      icon: ClipboardCheck,
      iconClass: 'bg-orange-50 text-orange-600',
      valueClass: 'text-orange-600',
    },
    {
      label: 'Rata-rata Penyelesaian',
      value: `${averageCompletion} hari`,
      hint: 'Dari CAPA yang sudah closed',
      icon: Clock,
      iconClass: 'bg-sky-50 text-sky-600',
      valueClass: 'text-text-heading',
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 tabular-nums">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <Card key={card.label}>
            <CardContent className="flex items-center justify-between p-5">
              <div>
                <p className="text-xs font-medium text-text-muted">
                  {card.label}
                </p>
                <p className={`mt-1 text-2xl font-bold ${card.valueClass}`}>
                  {card.value}
                </p>
                <p className="mt-0.5 text-[11px] text-text-muted">{card.hint}</p>
              </div>
              <div
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${card.iconClass}`}
              >
                <Icon className="h-5 w-5" />
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
