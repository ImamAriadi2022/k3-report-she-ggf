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
import type { IncidentAnalyticsRecord } from '../../types';

interface IncidentRankingChartsProps {
  records: IncidentAnalyticsRecord[];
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
}: {
  title: string;
  subtitle: string;
  data: { name: string; total: number }[];
  color: string;
}) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>{title}</CardTitle>
          <p className="mt-1 text-xs text-text-muted">{subtitle}</p>
        </div>
        <span className="text-xs text-text-muted">{data.length} entri</span>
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

export function IncidentRankingCharts({ records }: IncidentRankingChartsProps) {
  const topLocations = useMemo(
    () => countBy(records, (record) => record.locationName).slice(0, 6),
    [records]
  );

  const topAreas = useMemo(
    () => countBy(records, (record) => record.areaName).slice(0, 5),
    [records]
  );

  const departmentData = useMemo(() => {
    const departmentMap = new Map<
      string,
      { incidents: number; reporters: Set<string> }
    >();

    records.forEach((record) => {
      const current = departmentMap.get(record.department) ?? {
        incidents: 0,
        reporters: new Set<string>(),
      };
      current.incidents += 1;
      current.reporters.add(record.reporterKey);
      departmentMap.set(record.department, current);
    });

    return Array.from(departmentMap.entries())
      .map(([department, value]) => ({
        department: department.replace(' & ', '/'),
        insiden: value.incidents,
        pelapor: value.reporters.size,
      }))
      .sort((a, b) => b.insiden - a.insiden);
  }, [records]);

  const reporterData = useMemo(() => {
    const reporterMap = new Map<
      string,
      { name: string; total: number }
    >();

    records.forEach((record) => {
      const current = reporterMap.get(record.reporterKey) ?? {
        name: record.reporterName,
        total: 0,
      };
      current.total += 1;
      reporterMap.set(record.reporterKey, current);
    });

    return Array.from(reporterMap.values())
      .sort((a, b) => b.total - a.total)
      .slice(0, 8);
  }, [records]);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <HorizontalRanking
          title="Top Lokasi"
          subtitle="Lokasi spesifik dengan kejadian terbanyak."
          data={topLocations}
          color="#0EA5E9"
        />
        <HorizontalRanking
          title="Top Area"
          subtitle="Area pabrik dengan kejadian terbanyak."
          data={topAreas}
          color="#0D683F"
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Insiden & Pelapor per Departemen</CardTitle>
              <p className="mt-1 text-xs text-text-muted">
                Jumlah insiden dan pelapor unik tiap departemen.
              </p>
            </div>
            <span className="text-xs text-text-muted">
              {departmentData.length} departemen
            </span>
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
          title="Top Pelapor"
          subtitle="Pelapor dengan laporan terbanyak pada filter aktif."
          data={reporterData}
          color="#7C3AED"
        />
      </div>
    </div>
  );
}
