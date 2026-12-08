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
import type { CapaItem, CapaStatus } from '../types';

interface CapaChartSectionProps {
  capas: CapaItem[];
}

const STATUS_COLORS: Record<CapaStatus, string> = {
  OPEN: '#0EA5E9',
  DELEGATED: '#A855F7',
  IN_PROGRESS: '#F59E0B',
  NEED_VERIFICATION: '#F97316',
  CLOSED: '#0D683F',
};

export function CapaChartSection({ capas }: CapaChartSectionProps) {
  const deptData = useMemo(() => {
    const counts: Record<string, number> = {};
    capas.forEach((c) => {
      counts[c.department] = (counts[c.department] || 0) + 1;
    });
    return Object.entries(counts).map(([department, total]) => ({
      department: department.replace(' & ', '/'),
      total,
    }));
  }, [capas]);

  const statusData = useMemo(() => {
    const order: CapaStatus[] = [
      'OPEN',
      'DELEGATED',
      'IN_PROGRESS',
      'NEED_VERIFICATION',
      'CLOSED',
    ];
    return order
      .map((status) => ({
        name: status,
        value: capas.filter((c) => c.status === status).length,
        color: STATUS_COLORS[status],
      }))
      .filter((entry) => entry.value > 0);
  }, [capas]);

  const closedCount = capas.filter((c) => c.status === 'CLOSED').length;
  const completionPct =
    capas.length > 0 ? Math.round((closedCount / capas.length) * 100) : 0;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>CAPA per Departemen</CardTitle>
          <span className="text-xs text-text-muted">{capas.length} Total</span>
        </CardHeader>
        <CardContent>
          <div className="h-[290px] w-full">
            {deptData.length === 0 ? (
              <div className="flex h-full items-center justify-center text-sm text-text-muted">
                Tidak ada data.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={deptData} margin={{ top: 10, right: 16, left: -10, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis
                    dataKey="department"
                    tick={{ fontSize: 11, fill: '#64748B' }}
                    interval={0}
                    angle={-12}
                    textAnchor="end"
                    height={50}
                  />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64748B' }} />
                  <Tooltip />
                  <Bar dataKey="total" name="Jumlah CAPA" fill="#0D683F" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Distribusi Status</CardTitle>
          <span className="text-xs text-text-muted">{capas.length} Total</span>
        </CardHeader>
        <CardContent>
          <div className="relative h-[290px] w-full">
            {statusData.length === 0 ? (
              <div className="flex h-full items-center justify-center text-sm text-text-muted">
                Tidak ada data.
              </div>
            ) : (
              <>
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center pb-6">
                  <span className="text-2xl font-bold text-text-heading tabular-nums">
                    {completionPct}%
                  </span>
                  <span className="text-xs text-text-muted">Selesai</span>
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
    </div>
  );
}
