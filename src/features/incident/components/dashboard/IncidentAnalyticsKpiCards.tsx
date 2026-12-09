import { AlertTriangle, MapPin, Users, UserRoundCheck } from 'lucide-react';
import { Card, CardContent } from '@/components/ui';
import type { IncidentAnalyticsRecord } from '../../mocks/incidentAnalyticsData';

interface IncidentAnalyticsKpiCardsProps {
  records: IncidentAnalyticsRecord[];
}

function getTopArea(records: IncidentAnalyticsRecord[]) {
  const counts = new Map<string, number>();
  records.forEach((record) => {
    counts.set(record.areaName, (counts.get(record.areaName) ?? 0) + 1);
  });

  let topName = '-';
  let topCount = 0;
  counts.forEach((count, name) => {
    if (count > topCount) {
      topName = name;
      topCount = count;
    }
  });

  return { name: topName, count: topCount };
}

export function IncidentAnalyticsKpiCards({
  records,
}: IncidentAnalyticsKpiCardsProps) {
  const uniqueReporters = new Set(records.map((record) => record.reporterName));
  const guestReports = records.filter(
    (record) => record.reporterType === 'GUEST'
  ).length;
  const topArea = getTopArea(records);

  const cards = [
    {
      label: 'Total Insiden',
      value: String(records.length),
      hint: 'Sesuai filter aktif',
      icon: AlertTriangle,
      iconClass: 'bg-amber-50 text-amber-600',
      valueClass: 'text-text-heading',
    },
    {
      label: 'Total Pelapor Aktif',
      value: String(uniqueReporters.size),
      hint: 'Pelapor unik',
      icon: Users,
      iconClass: 'bg-sky-50 text-sky-600',
      valueClass: 'text-text-heading',
    },
    {
      label: 'Laporan by Guest',
      value: String(guestReports),
      hint: 'Tamu / non-karyawan',
      icon: UserRoundCheck,
      iconClass: 'bg-purple-50 text-purple-600',
      valueClass: 'text-purple-700',
    },
    {
      label: 'Area Paling Rawan',
      value: topArea.name,
      hint: `${topArea.count} laporan`,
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
