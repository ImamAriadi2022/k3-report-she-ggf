import { useMemo } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui';
import {
  CAPA_STATUS_META,
  isCapaOverdue,
  type CapaAnalyticsRecord,
} from '../../mocks/capaAnalyticsData';
import type { CapaStatus } from '../../types';

interface CapaPerformanceChartsProps {
  records: CapaAnalyticsRecord[];
}

const STATUS_ORDER: CapaStatus[] = [
  'OPEN',
  'DELEGATED',
  'IN_PROGRESS',
  'NEED_VERIFICATION',
  'CLOSED',
];

export function CapaPerformanceCharts({ records }: CapaPerformanceChartsProps) {
  const statusData = useMemo(() => {
    return STATUS_ORDER.map((status) => ({
      name: CAPA_STATUS_META[status].label,
      value: records.filter((record) => record.status === status).length,
      color: CAPA_STATUS_META[status].color,
    })).filter((entry) => entry.value > 0);
  }, [records]);

  const closed = records.filter((record) => record.status === 'CLOSED').length;
  const completionPct =
    records.length > 0 ? Math.round((closed / records.length) * 100) : 0;

  const areaData = useMemo(() => {
    const areaMap = new Map<string, { closed: number; overdue: number }>();

    records.forEach((record) => {
      const current = areaMap.get(record.areaName) ?? {
        closed: 0,
        overdue: 0,
      };
      if (record.status === 'CLOSED') {
        current.closed += 1;
      } else if (isCapaOverdue(record)) {
        current.overdue += 1;
      }
      areaMap.set(record.areaName, current);
    });

    return Array.from(areaMap.entries())
      .map(([area, value]) => ({
        area: area.replace(' & ', '/'),
        closed: value.closed,
        overdue: value.overdue,
      }))
      .sort((a, b) => b.closed + b.overdue - (a.closed + a.overdue));
  }, [records]);

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Distribusi Status CAPA</CardTitle>
            <p className="mt-1 text-xs text-text-muted">
              Proporsi status pada filter aktif.
            </p>
          </div>
          <span className="text-xs text-text-muted">{records.length} total</span>
        </CardHeader>
        <CardContent>
          <div className="relative h-[290px] w-full">
            {statusData.length === 0 ? (
              <div className="flex h-full items-center justify-center text-sm text-text-muted">
                Tidak ada data.
              </div>
            ) : (
              <>
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center pb-7">
                  <span className="text-2xl font-bold text-text-heading tabular-nums">
                    {completionPct}%
                  </span>
                  <span className="text-xs text-text-muted">Closed</span>
                </div>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={statusData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="46%"
                      innerRadius={62}
                      outerRadius={92}
                      paddingAngle={3}
                    >
                      {statusData.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend wrapperStyle={{ fontSize: '11px' }} />
                  </PieChart>
                </ResponsiveContainer>
              </>
            )}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Performa per Area / PIC</CardTitle>
            <p className="mt-1 text-xs text-text-muted">
              Perbandingan CAPA Closed vs Overdue.
            </p>
          </div>
          <span className="text-xs text-text-muted">{areaData.length} area</span>
        </CardHeader>
        <CardContent>
          <div className="h-[290px] w-full">
            {areaData.length === 0 ? (
              <div className="flex h-full items-center justify-center text-sm text-text-muted">
                Tidak ada data.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={areaData}
                  margin={{ top: 10, right: 16, left: -14, bottom: 44 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis
                    dataKey="area"
                    tick={{ fontSize: 10, fill: '#64748B' }}
                    interval={0}
                    angle={-14}
                    textAnchor="end"
                    height={64}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fontSize: 11, fill: '#64748B' }}
                  />
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                  <Bar
                    dataKey="closed"
                    name="Closed"
                    stackId="performance"
                    fill="#0D683F"
                    radius={[0, 0, 0, 0]}
                  />
                  <Bar
                    dataKey="overdue"
                    name="Overdue"
                    stackId="performance"
                    fill="#DC2626"
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
