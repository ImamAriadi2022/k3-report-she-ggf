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
import type {
  IncidentAnalyticsRecord,
  IncidentCommandCenterAnalytics,
} from '../../types';
import { InfoHeader } from './InfoHint';

interface IncidentTrendChartProps {
  data?: IncidentCommandCenterAnalytics['trend'];
  records?: IncidentAnalyticsRecord[];
  compact?: boolean;
  accentColor?: string;
}

function formatDay(value: string) {
  const date = new Date(`${value}T00:00:00`);
  return date.toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
  });
}

export function IncidentTrendChart({
  data,
  records = [],
  compact = false,
  accentColor = '#0D683F',
}: IncidentTrendChartProps) {
  const chartData = useMemo(() => {
    const trend = data ?? Array.from(
      records.reduce((counts, record) => {
        counts.set(record.incidentDate, (counts.get(record.incidentDate) ?? 0) + 1);
        return counts;
      }, new Map<string, number>())
    )
      .sort(([left], [right]) => left.localeCompare(right))
      .map(([date, total]) => ({ date, total }));

    return trend.map((item) => ({ ...item, label: formatDay(item.date) }));
  }, [data, records]);
  const total = chartData.reduce((sum, item) => sum + item.total, 0);

  return (
    <Card>
      <CardHeader className={compact ? 'px-4 py-2' : undefined}>
        <InfoHeader
          label="Tren Insiden"
          description="Grafik ini menunjukkan jumlah laporan dari waktu ke waktu. Gunakan untuk melihat kapan insiden meningkat atau menurun."
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <CardTitle className={compact ? 'text-sm' : undefined}>Tren Insiden</CardTitle>
              {!compact && (
                <p className="mt-1 text-xs text-text-muted">
                  Jumlah insiden berdasarkan rentang tanggal terpilih.
                </p>
              )}
            </div>
            <span className="shrink-0 text-xs text-text-muted">
              {total} insiden
            </span>
          </div>
        </InfoHeader>
      </CardHeader>
      <CardContent className={compact ? 'p-2' : undefined}>
        <div className={`w-full ${compact ? 'h-[70px]' : 'h-[300px]'}`}>
          {chartData.length === 0 ? (
            <div className="flex h-full items-center justify-center text-sm text-text-muted">
              Tidak ada data pada rentang ini.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={chartData}
                margin={{ top: 10, right: 16, left: -16, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="incidentTrendFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={accentColor} stopOpacity={0.35} />
                    <stop offset="100%" stopColor={accentColor} stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 11, fill: '#64748B' }}
                  tickLine={false}
                  axisLine={false}
                  minTickGap={24}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fontSize: 11, fill: '#64748B' }}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip
                  labelFormatter={(label) => `Tanggal ${label}`}
                  formatter={(value) => [`${value} insiden`, 'Jumlah']}
                />
                <Area
                  type="monotone"
                  dataKey="total"
                  stroke={accentColor}
                  strokeWidth={2}
                  fill="url(#incidentTrendFill)"
                />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
