import { useMemo } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui';
import { InfoHeader } from '@/components/dashboard/InfoHint';
import type { CapaDashboardAnalytics } from './capaDashboardAnalytics';

interface CapaTrendChartProps {
  trend: CapaDashboardAnalytics['trend'];
  compact?: boolean;
}

export function CapaTrendChart({
  trend,
  compact = true,
}: CapaTrendChartProps) {
  const chartData = useMemo(() => trend, [trend]);
  const total = chartData.reduce((sum, item) => sum + item.total, 0);
  const overdue = chartData.reduce((sum, item) => sum + item.overdue, 0);

  return (
    <Card>
      <CardHeader className={compact ? 'px-4 py-2' : undefined}>
        <InfoHeader
          label="Tren CAPA"
          description="Grafik menunjukkan jumlah CAPA dan keterlambatan per pekan berdasarkan tanggal tenggat. Gunakan untuk melihat periode dengan beban tindak lanjut tinggi."
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <CardTitle className={compact ? 'text-sm' : undefined}>
                Tren CAPA
              </CardTitle>
              {!compact && (
                <p className="mt-1 text-xs text-text-muted">
                  Jumlah CAPA dan keterlambatan per pekan pada rentang tanggal terpilih.
                </p>
              )}
            </div>
            <span className="shrink-0 text-right text-[10px] leading-tight text-text-muted">
              <span className="block font-semibold text-text-heading">
                {total} CAPA
              </span>
              <span className="block">{overdue} overdue</span>
            </span>
          </div>
        </InfoHeader>
      </CardHeader>
      <CardContent className={compact ? 'p-2' : undefined}>
        <div className={`w-full ${compact ? 'h-[110px]' : 'h-[300px]'}`}>
          {chartData.length === 0 ? (
            <div className="flex h-full items-center justify-center text-sm text-text-muted">
              Tidak ada data pada rentang ini.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={chartData}
                margin={{ top: 8, right: 8, left: -20, bottom: 0 }}
              >
                <defs>
                  <linearGradient
                    id="capaTrendTotalFill"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop offset="0%" stopColor="#84B819" stopOpacity={0.4} />
                    <stop offset="100%" stopColor="#84B819" stopOpacity={0.02} />
                  </linearGradient>
                  <linearGradient
                    id="capaTrendOverdueFill"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop offset="0%" stopColor="#EF4444" stopOpacity={0.25} />
                    <stop offset="100%" stopColor="#EF4444" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 10, fill: '#64748B' }}
                  tickLine={false}
                  axisLine={false}
                  minTickGap={24}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fontSize: 10, fill: '#64748B' }}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip
                  labelFormatter={(label) => `Pekan ${label}`}
                  formatter={(value, name) => [
                    `${value} ${name === 'Overdue' ? 'overdue' : 'CAPA'}`,
                    name,
                  ]}
                />
                <Area
                  type="monotone"
                  dataKey="total"
                  name="CAPA"
                  stroke="#84B819"
                  strokeWidth={2}
                  fill="url(#capaTrendTotalFill)"
                />
                <Area
                  type="monotone"
                  dataKey="overdue"
                  name="Overdue"
                  stroke="#EF4444"
                  strokeWidth={1.5}
                  fill="url(#capaTrendOverdueFill)"
                />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
