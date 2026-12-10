import { useMemo } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui';
import type {
  IncidentAnalyticsRecord,
  IncidentCommandCenterAnalytics,
} from '../../types';
import { InfoHeader } from './InfoHint';

interface IncidentRankingChartsProps {
  rankings?: IncidentCommandCenterAnalytics['rankings'];
  records?: IncidentAnalyticsRecord[];
  compact?: boolean;
}

function countBy(
  records: IncidentAnalyticsRecord[],
  selector: (record: IncidentAnalyticsRecord) => string
) {
  const counts = new Map<string, number>();
  records.forEach((record) => {
    const key = selector(record);
    counts.set(key, (counts.get(key) ?? 0) + 1);
  });
  return Array.from(counts.entries())
    .map(([name, total]) => ({ name, total }))
    .sort((a, b) => b.total - a.total);
}

function HorizontalRanking({
  title,
  subtitle,
  data,
  color,
  info,
}: {
  title: string;
  subtitle: string;
  data: { name: string; total: number }[];
  color: string;
  info: string;
}) {
  return (
    <Card>
      <CardHeader>
        <InfoHeader label={title} description={info}>
          <div className="flex items-start justify-between gap-2">
            <div>
              <CardTitle>{title}</CardTitle>
              <p className="mt-1 text-xs text-text-muted">{subtitle}</p>
            </div>
            <span className="shrink-0 text-xs text-text-muted">{data.length} entri</span>
          </div>
        </InfoHeader>
      </CardHeader>
      <CardContent>
        <div className="h-[280px] w-full">
          {data.length === 0 ? (
            <div className="flex h-full items-center justify-center text-sm text-text-muted">
              Tidak ada data.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={data}
                layout="vertical"
                margin={{ top: 4, right: 24, left: 0, bottom: 4 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" horizontal={false} />
                <XAxis
                  type="number"
                  allowDecimals={false}
                  tick={{ fontSize: 11, fill: '#64748B' }}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={132}
                  tick={{ fontSize: 11, fill: '#475569' }}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip formatter={(value) => [`${value} insiden`, 'Jumlah']} />
                <Bar
                  dataKey="total"
                  name="Jumlah insiden"
                  fill={color}
                  radius={[0, 6, 6, 0]}
                  barSize={16}
                />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

export function IncidentRankingCharts({
  rankings: suppliedRankings,
  records = [],
  compact = false,
}: IncidentRankingChartsProps) {
  const rankings = useMemo(() => {
    if (suppliedRankings) return suppliedRankings;

    const departments = new Map<string, { incidents: number; reporters: Set<string> }>();
    const reporters = new Map<string, { name: string; total: number }>();
    records.forEach((record) => {
      const department = departments.get(record.department) ?? {
        incidents: 0,
        reporters: new Set<string>(),
      };
      department.incidents += 1;
      department.reporters.add(record.reporterKey);
      departments.set(record.department, department);

      const reporter = reporters.get(record.reporterKey) ?? {
        name: record.reporterName,
        total: 0,
      };
      reporter.total += 1;
      reporters.set(record.reporterKey, reporter);
    });

    return {
      locations: countBy(records, (record) => record.locationName).slice(0, 6),
      areas: countBy(records, (record) => record.areaName).slice(0, 5),
      departments: Array.from(departments.entries())
        .map(([department, value]) => ({
          department,
          incidents: value.incidents,
          reporters: value.reporters.size,
        }))
        .sort((a, b) => b.incidents - a.incidents),
      reporters: Array.from(reporters.values())
        .sort((a, b) => b.total - a.total)
        .slice(0, 8),
    };
  }, [records, suppliedRankings]);

  if (compact) {
    const panels = [
      {
        title: 'Lokasi',
        data: rankings.locations,
        color: 'bg-[#84B819]',
        info: 'Daftar lokasi kejadian yang paling sering muncul pada filter aktif. Membantu menentukan titik yang perlu diperiksa.',
      },
      {
        title: 'Area',
        data: rankings.areas,
        color: 'bg-emerald-500',
        info: 'Daftar area dengan laporan terbanyak pada filter aktif. Membantu memprioritaskan pengawasan dan perbaikan.',
      },
      {
        title: 'Departemen',
        data: rankings.departments.map((item) => ({
          name: item.department,
          total: item.incidents,
        })),
        color: 'bg-violet-500',
        info: 'Jumlah insiden yang tercatat di tiap departemen. Membantu melihat bagian organisasi yang paling banyak melaporkan kejadian.',
      },
      {
        title: 'Pelapor',
        data: rankings.reporters,
        color: 'bg-blue-500',
        info: 'Daftar pelapor dengan laporan terbanyak pada filter aktif. Membantu memahami partisipasi pelaporan.',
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
                <InfoHeader
                  label={panel.title}
                  description={panel.info}
                >
                  <div className="flex items-center justify-between gap-1">
                    <CardTitle className="text-xs">{panel.title}</CardTitle>
                    <span className="text-[10px] text-text-muted">{panel.data.length}</span>
                  </div>
                </InfoHeader>
              </CardHeader>
              <CardContent className="flex-1 p-0">
                {rows.length ? (
                  <ul className="space-y-1.5 px-3 py-2">
                    {rows.map((item, index) => (
                      <li key={`${panel.title}-${item.name}-${index}`}>
                        <div className="flex items-center gap-1.5 text-[11px]">
                          <span className="w-2.5 shrink-0 text-[9px] text-text-muted">{index + 1}</span>
                          <span className="min-w-0 flex-1 truncate text-text-heading" title={item.name}>
                            {item.name}
                          </span>
                          <span className="shrink-0 font-semibold tabular-nums text-text-heading">
                            {item.total}
                          </span>
                        </div>
                        <div className="ml-4 mt-1 h-1.5 overflow-hidden rounded-full bg-slate-100">
                          <div
                            className={`h-full rounded-full ${panel.color}`}
                            style={{ width: `${Math.max(4, Math.round((item.total / max) * 100))}%` }}
                          />
                        </div>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="px-3 py-2 text-[11px] text-text-muted">Tidak ada data.</p>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>
    );
  }

  const departmentData = rankings.departments.map((item) => ({
    department: item.department.replace(' & ', '/'),
    insiden: item.incidents,
    pelapor: item.reporters,
  }));
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <HorizontalRanking
          title="Lokasi"
          subtitle="Lokasi spesifik dengan kejadian terbanyak."
          data={rankings.locations}
          color="#0EA5E9"
          info="Daftar lokasi kejadian yang paling sering muncul pada filter aktif. Membantu menentukan titik yang perlu diperiksa."
        />
        <HorizontalRanking
          title="Area"
          subtitle="Area pabrik dengan kejadian terbanyak."
          data={rankings.areas}
          color="#0D683F"
          info="Daftar area dengan laporan terbanyak pada filter aktif. Membantu memprioritaskan pengawasan dan perbaikan."
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <InfoHeader
              label="Departemen"
              description="Grafik membandingkan jumlah insiden dan pelapor unik tiap departemen. Membantu melihat pola pelaporan antarbagian."
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <CardTitle>Departemen</CardTitle>
                  <p className="mt-1 text-xs text-text-muted">
                    Jumlah insiden dan pelapor unik tiap departemen.
                  </p>
                </div>
                <span className="shrink-0 text-xs text-text-muted">
                  {departmentData.length} departemen
                </span>
              </div>
            </InfoHeader>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] w-full">
              {departmentData.length === 0 ? (
                <div className="flex h-full items-center justify-center text-sm text-text-muted">
                  Tidak ada data.
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={departmentData}
                    margin={{ top: 10, right: 16, left: -10, bottom: 34 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                    <XAxis
                      dataKey="department"
                      tick={{ fontSize: 11, fill: '#64748B' }}
                      interval={0}
                      angle={-14}
                      textAnchor="end"
                      height={60}
                    />
                    <YAxis
                      allowDecimals={false}
                      tick={{ fontSize: 11, fill: '#64748B' }}
                    />
                    <Tooltip />
                    <Legend wrapperStyle={{ fontSize: '11px' }} />
                    <Bar
                      dataKey="insiden"
                      name="Jumlah Insiden"
                      fill="#0D683F"
                      radius={[6, 6, 0, 0]}
                    />
                    <Bar
                      dataKey="pelapor"
                      name="Pelapor Unik"
                      fill="#F59E0B"
                      radius={[6, 6, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </CardContent>
        </Card>

        <HorizontalRanking
          title="Pelapor"
          subtitle="Pelapor dengan laporan terbanyak pada filter aktif."
          data={rankings.reporters}
          color="#7C3AED"
          info="Daftar pelapor dengan laporan terbanyak pada filter aktif. Membantu memahami partisipasi pelaporan."
        />
      </div>
    </div>
  );
}

