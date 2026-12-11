import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui';
import { InfoHeader } from '@/components/dashboard/InfoHint';
import type { InspectionNamedCount } from './inspectionDashboardAnalytics';

interface InspectionRankingPanelsProps {
  areaCounts: InspectionNamedCount[];
  categoryCounts: InspectionNamedCount[];
  inspectorCounts: InspectionNamedCount[];
  statusCounts: InspectionNamedCount[];
}

interface RankingPanel {
  title: string;
  data: { name: string; total: number; color?: string }[];
  color: string;
  info: string;
}

export function InspectionRankingPanels({
  areaCounts,
  categoryCounts,
  inspectorCounts,
  statusCounts,
}: InspectionRankingPanelsProps) {
  const panels: RankingPanel[] = [
    {
      title: 'Area',
      data: areaCounts,
      color: 'bg-emerald-500',
      info: 'Area dengan inspeksi terbanyak pada filter aktif. Membantu melihat area yang paling rutin diperiksa.',
    },
    {
      title: 'Kategori',
      data: categoryCounts,
      color: 'bg-violet-500',
      info: 'Kategori inspeksi yang paling sering dilakukan. Membantu melihat fokus pemeriksaan pada filter aktif.',
    },
    {
      title: 'Inspektor',
      data: inspectorCounts,
      color: 'bg-blue-500',
      info: 'Inspektor dengan jumlah pemeriksaan terbanyak. Membantu memahami distribusi beban inspeksi.',
    },
    {
      title: 'Status',
      data: statusCounts.map((status) => ({
        ...status,
        color:
          status.name === 'Perlu Tindak Lanjut'
            ? 'bg-rose-500'
            : 'bg-[#84B819]',
      })),
      color: 'bg-[#84B819]',
      info: 'Perbandingan inspeksi yang selesai dan yang masih memerlukan tindak lanjut. Membantu memantau antrean perbaikan.',
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-2 lg:grid-cols-4">
      {panels.map((panel) => {
        const rows = panel.data.slice(0, 3);
        const max = Math.max(1, ...rows.map((item) => item.total));
        return (
          <Card key={panel.title} className="flex h-full flex-col">
            <CardHeader className="px-3 py-1.5">
              <InfoHeader label={panel.title} description={panel.info}>
                <div className="flex items-center justify-between gap-1">
                  <CardTitle className="text-xs">{panel.title}</CardTitle>
                  <span className="text-[10px] text-text-muted">
                    {panel.data.length}
                  </span>
                </div>
              </InfoHeader>
            </CardHeader>
            <CardContent className="flex-1 p-0">
              {rows.length ? (
                <ul className="space-y-1.5 px-3 py-2">
                  {rows.map((item, index) => (
                    <li key={`${panel.title}-${item.name}-${index}`}>
                      <div className="flex items-center gap-1.5 text-[11px]">
                        <span className="w-2.5 shrink-0 text-[9px] text-text-muted">
                          {index + 1}
                        </span>
                        <span
                          className="min-w-0 flex-1 truncate text-text-heading"
                          title={item.name}
                        >
                          {item.name}
                        </span>
                        <span className="shrink-0 font-semibold tabular-nums text-text-heading">
                          {item.total}
                        </span>
                      </div>
                      <div className="ml-4 mt-1 h-1.5 overflow-hidden rounded-full bg-slate-100">
                        <div
                          className={`h-full rounded-full ${item.color ?? panel.color}`}
                          style={{
                            width:
                              item.total > 0
                                ? `${Math.max(
                                    4,
                                    Math.round((item.total / max) * 100)
                                  )}%`
                                : '0%',
                          }}
                        />
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="px-3 py-2 text-[11px] text-text-muted">
                  Tidak ada data.
                </p>
              )}
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
