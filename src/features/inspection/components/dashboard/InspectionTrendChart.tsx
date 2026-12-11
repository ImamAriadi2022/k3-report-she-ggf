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
import type { InspectionDashboardAnalytics } from './inspectionDashboardAnalytics';

interface InspectionTrendChartProps {
  trend: InspectionDashboardAnalytics['trend'];
  compact?: boolean;
}

function formatDay(value: string) {
  const date = new Date(`${value}T00:00:00`);
  return date.toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
  });
}

export function InspectionTrendChart({
  trend,
  compact = true,
}: InspectionTrendChartProps) {
  const chartData = useMemo(
    () => trend.map((item) => ({ ...item, label: formatDay(item.date) })),
    [trend]
  );
  const total = chartData.reduce((sum, item) => sum + item.total, 0);
  const unsafe = chartData.reduce((sum, item) => sum + item.unsafe, 0);

  return (
    <Card>
      <CardHeader className={compact ? 'px-4 py-2' : undefined}>
        <InfoHeader
          label="Tren Inspeksi"
          description="Grafik menunjukkan jumlah inspeksi dan temuan tidak aman dari waktu ke waktu. Gunakan untuk melihat kapan pemeriksaan meningkat dan kapan temuan menumpuk."
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <CardTitle className={compact ? 'text-sm' : undefined}>
                Tren Inspeksi
              </CardTitle>
              {!compact && (
                <p className="mt-1 text-xs text-text-muted">
                  Jumlah inspeksi dan temuan tidak aman pada rentang tanggal terpilih.
                </p>
              )}
            </div>
            <span className="shrink-0 text-right text-[10px] leading-tight text-text-muted">
              <span className="block font-semibold text-text-heading">
                {total} inspeksi
              </span>
              <span className="block">{unsafe} temuan</span>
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
                    id="inspectionTrendTotalFill"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop offset="0%" stopColor="#84B819" stopOpacity={0.4} />
                    <stop offset="100%" stopColor="#84B819" stopOpacity={0.02} />
                  </linearGradient>
                  <linearGradient
                    id="inspectionTrendUnsafeFill"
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
                  labelFormatter={(label) => `Tanggal ${label}`}
                  formatter={(value, name) => [
                    `${value} ${name === 'Temuan' ? 'temuan' : 'inspeksi'}`,
                    name,
                  ]}
                />
                <Area
                  type="monotone"
                  dataKey="total"
                  name="Inspeksi"
                  stroke="#84B819"
                  strokeWidth={2}
                  fill="url(#inspectionTrendTotalFill)"
                />
                <Area
                  type="monotone"
                  dataKey="unsafe"
                  name="Temuan"
                  stroke="#EF4444"
                  strokeWidth={1.5}
                  fill="url(#inspectionTrendUnsafeFill)"
                />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
