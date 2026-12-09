import { useMemo, useState } from 'react';
import { MapPin, X } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, Select } from '@/components/ui';
import {
  SEVERITY_META,
  type DamageSeverity,
  type IncidentAnalyticsRecord,
} from '../../mocks/incidentAnalyticsData';

type FrequencyFilter = 'ALL' | 'HIGH' | 'MEDIUM' | 'LOW';

interface IncidentHotspotMapProps {
  records: IncidentAnalyticsRecord[];
}

const SEVERITY_RANK: Record<DamageSeverity, number> = {
  RINGAN: 0,
  SEDANG: 1,
  PARAH: 2,
};

interface HotspotGroup {
  id: string;
  locationName: string;
  areaName: string;
  count: number;
  maxSeverity: DamageSeverity;
  latestDate: string;
  lat: number;
  lng: number;
  left: number;
  top: number;
  incidents: IncidentAnalyticsRecord[];
}

export function IncidentHotspotMap({ records }: IncidentHotspotMapProps) {
  const [severity, setSeverity] = useState<DamageSeverity | 'ALL'>('ALL');
  const [frequency, setFrequency] = useState<FrequencyFilter>('ALL');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const groups = useMemo<HotspotGroup[]>(() => {
    const bySeverity =
      severity === 'ALL'
        ? records
        : records.filter((record) => record.severity === severity);

    const grouped = new Map<string, IncidentAnalyticsRecord[]>();
    bySeverity.forEach((record) => {
      const key = `${record.areaId}-${record.locationName}`;
      grouped.set(key, [...(grouped.get(key) ?? []), record]);
    });

    const list = Array.from(grouped.entries()).map(([id, incidents]) => {
      const latest = incidents.reduce((current, item) =>
        item.incidentDate > current.incidentDate ? item : current
      );
      const maxSeverity = incidents.reduce<DamageSeverity>(
        (current, item) =>
          SEVERITY_RANK[item.severity] > SEVERITY_RANK[current]
            ? item.severity
            : current,
        'RINGAN'
      );

      return {
        id,
        locationName: latest.locationName,
        areaName: latest.areaName,
        count: incidents.length,
        maxSeverity,
        latestDate: latest.incidentDate,
        lat:
          incidents.reduce((total, item) => total + item.lat, 0) /
          incidents.length,
        lng:
          incidents.reduce((total, item) => total + item.lng, 0) /
          incidents.length,
        left: 0,
        top: 0,
        incidents,
      };
    });

    const lats = list.map((group) => group.lat);
    const lngs = list.map((group) => group.lng);
    const minLat = Math.min(...lats);
    const maxLat = Math.max(...lats);
    const minLng = Math.min(...lngs);
    const maxLng = Math.max(...lngs);
    const latSpan = maxLat - minLat || 1;
    const lngSpan = maxLng - minLng || 1;

    return list
      .map((group) => ({
        ...group,
        left: 8 + ((group.lng - minLng) / lngSpan) * 84,
        top: 10 + ((maxLat - group.lat) / latSpan) * 76,
      }))
      .filter((group) => {
        if (frequency === 'ALL') return true;
        if (frequency === 'HIGH') return group.count >= 3;
        if (frequency === 'MEDIUM') return group.count === 2;
        return group.count === 1;
      })
      .sort((a, b) => b.count - a.count);
  }, [records, severity, frequency]);

  const selected = groups.find((group) => group.id === selectedId) ?? null;

  return (
    <Card>
      <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <CardTitle>Map Filtering — Hotspot Kerusakan</CardTitle>
          <p className="mt-1 text-xs text-text-muted">
            Klik marker untuk melihat detail lokasi dan kejadian terbaru.
          </p>
        </div>
        <div className="grid w-full grid-cols-2 gap-2 sm:w-auto sm:min-w-[340px]">
          <Select
            aria-label="Tingkat keparahan kerusakan"
            value={severity}
            onChange={(e) =>
              setSeverity(e.target.value as DamageSeverity | 'ALL')
            }
            options={[
              { value: 'ALL', label: 'Semua Tingkat' },
              { value: 'RINGAN', label: 'Ringan' },
              { value: 'SEDANG', label: 'Sedang' },
              { value: 'PARAH', label: 'Parah' },
            ]}
            className="h-10 text-xs"
          />
          <Select
            aria-label="Frekuensi kejadian"
            value={frequency}
            onChange={(e) => setFrequency(e.target.value as FrequencyFilter)}
            options={[
              { value: 'ALL', label: 'Semua Frekuensi' },
              { value: 'HIGH', label: 'Sering (≥3)' },
              { value: 'MEDIUM', label: 'Sedang (2)' },
              { value: 'LOW', label: 'Jarang (1)' },
            ]}
            className="h-10 text-xs"
          />
        </div>
      </CardHeader>

      <CardContent>
        <div className="relative h-[360px] w-full overflow-hidden rounded-2xl border border-border-input bg-[#E8F2EC]">
          <div
            aria-hidden="true"
            className="absolute inset-0 opacity-60 [background-image:linear-gradient(#c9dfd2_1px,transparent_1px),linear-gradient(90deg,#c9dfd2_1px,transparent_1px)] [background-size:44px_44px]"
          />
          <div
            aria-hidden="true"
            className="absolute left-[12%] top-[30%] h-2 w-[76%] -rotate-3 rounded-full bg-white/80 shadow-sm"
          />
          <div
            aria-hidden="true"
            className="absolute left-[48%] top-[8%] h-[78%] w-2 rotate-6 rounded-full bg-white/80 shadow-sm"
          />
          <div
            aria-hidden="true"
            className="absolute -right-16 -top-16 h-52 w-52 rounded-full border-[18px] border-emerald-200/40"
          />

          {groups.length === 0 && (
            <div className="absolute inset-0 flex items-center justify-center">
              <p className="rounded-xl bg-white/90 px-4 py-3 text-sm font-medium text-text-muted shadow-sm">
                Tidak ada hotspot sesuai filter.
              </p>
            </div>
          )}

          {groups.map((group) => {
            const meta = SEVERITY_META[group.maxSeverity];
            const size = Math.min(48, 26 + group.count * 5);
            const isSelected = group.id === selectedId;

            return (
              <button
                key={group.id}
                type="button"
                title={`${group.locationName} — ${group.count} insiden (${meta.label})`}
                aria-label={`${group.locationName}, ${group.count} insiden, keparahan ${meta.label}`}
                onClick={() =>
                  setSelectedId((current) =>
                    current === group.id ? null : group.id
                  )
                }
                className="absolute z-10 flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-white text-[11px] font-bold text-white shadow-lg transition-transform hover:scale-110"
                style={{
                  left: `${group.left}%`,
                  top: `${group.top}%`,
                  width: size,
                  height: size,
                  backgroundColor: meta.color,
                  boxShadow: isSelected
                    ? `0 0 0 6px ${meta.color}33`
                    : undefined,
                }}
              >
                {group.count}
              </button>
            );
          })}

          {selected && (
            <div className="absolute bottom-3 left-3 right-3 z-20 rounded-xl border border-border-input bg-white/95 p-3 shadow-lg backdrop-blur sm:right-auto sm:max-w-sm">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-bold text-text-heading">
                    {selected.locationName}
                  </p>
                  <p className="text-xs text-text-muted">{selected.areaName}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedId(null)}
                  className="rounded-md p-1 text-text-muted hover:bg-slate-100"
                  aria-label="Tutup detail hotspot"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
                <span
                  className={`rounded-full border px-2 py-0.5 font-semibold ${
                    SEVERITY_META[selected.maxSeverity].badgeClass
                  }`}
                >
                  {SEVERITY_META[selected.maxSeverity].label}
                </span>
                <span className="text-text-muted">
                  {selected.count} kejadian • terakhir {selected.latestDate}
                </span>
              </div>
              <p className="mt-2 line-clamp-2 text-xs text-text-muted">
                {selected.incidents[0]?.description}
              </p>
            </div>
          )}
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-text-muted">
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5" /> Ukuran marker = frekuensi kejadian
          </span>
          {(['RINGAN', 'SEDANG', 'PARAH'] as DamageSeverity[]).map(
            (level) => (
              <span key={level} className="inline-flex items-center gap-1.5">
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: SEVERITY_META[level].color }}
                />
                {SEVERITY_META[level].label}
              </span>
            )
          )}
        </div>
      </CardContent>
    </Card>
  );
}
