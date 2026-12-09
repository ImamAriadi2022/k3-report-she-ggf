import { AlertTriangle, MapPin, Users, UserRoundCheck } from 'lucide-react';
import { Card, CardContent } from '@/components/ui';
import type {
  IncidentAnalyticsRecord,
  IncidentCommandCenterAnalytics,
} from '../../types';

interface IncidentAnalyticsKpiCardsProps {
  overview?: IncidentCommandCenterAnalytics['overview'] | null;
  records?: IncidentAnalyticsRecord[];
}

function getTopArea(records: IncidentAnalyticsRecord[]) {
  const counts = new Map<string, number>();
  records.forEach((record) => {
    counts.set(record.areaName, (counts.get(record.areaName) ?? 0) + 1);
  });

  const top = Array.from(counts.entries()).sort((a, b) => b[1] - a[1])[0];
  return top ? { name: top[0], count: top[1] } : { name: '-', count: 0 };
}

export function IncidentAnalyticsKpiCards({
  overview,
  records = [],
}: IncidentAnalyticsKpiCardsProps) {
  const uniqueReporters = new Set(records.map((record) => record.reporterKey));
  const guestReports = records.filter((record) => record.reporterType === 'GUEST').length;
  const recordTopArea = getTopArea(records);
  const cards = [
    {
      label: 'Total Insiden',
      value: overview ? String(overview.totalIncidents) : String(records.length),
      hint: 'Sesuai filter aktif',
      icon: AlertTriangle,
      iconClass: 'bg-amber-50 text-amber-600',
      valueClass: 'text-text-heading',
    },
    {
      label: 'Total Pelapor Aktif',
      value: overview ? String(overview.uniqueReporters) : String(uniqueReporters.size),
      hint: 'Pelapor unik',
      icon: Users,
      iconClass: 'bg-sky-50 text-sky-600',
      valueClass: 'text-text-heading',
    },
    {
      label: 'Laporan by Guest',
      value: overview ? String(overview.guestReports) : String(guestReports),
      hint: 'Tamu / non-karyawan',
      icon: UserRoundCheck,
      iconClass: 'bg-purple-50 text-purple-600',
      valueClass: 'text-purple-700',
    },
    {
      label: 'Area Paling Rawan',
      value: overview?.topArea?.name ?? (overview ? '—' : recordTopArea.name),
      hint: overview?.topArea
        ? `${overview.topArea.count} laporan`
        : overview
          ? 'Sesuai filter aktif'
          : `${recordTopArea.count} laporan`,
      icon: MapPin,
      iconClass: 'bg-red-50 text-red-600',
      valueClass: 'text-base text-red-700',
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 tabular-nums">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <Card key={card.label}>
            <CardContent className="flex items-center justify-between p-5">
              <div className="min-w-0">
                <p className="text-xs font-medium text-text-muted">
                  {card.label}
                </p>
                <p
                  className={`mt-1 truncate font-bold ${card.valueClass}`}
                  title={card.value}
                >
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
