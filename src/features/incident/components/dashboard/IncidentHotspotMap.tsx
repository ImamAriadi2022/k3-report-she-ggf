import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Layers,
  LocateFixed,
  MapPin,
  RotateCcw,
  ShieldAlert,
} from 'lucide-react';
import { latLngBounds, type Map as LeafletMap } from 'leaflet';
import {
  MapContainer,
  Polygon,
  Popup,
  TileLayer,
  Tooltip,
  useMap,
} from 'react-leaflet';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Select,
} from '@/components/ui';
import { SEVERITY_META } from '../../severity';
import type {
  DamageSeverity,
  IncidentMapFrequency,
  IncidentMapHotspot,
  IncidentMapSummary,
} from '../../types';

const DEFAULT_CENTER: [number, number] = [-4.8186, 105.2203];
const DEFAULT_ZOOM = 15;

const SATELLITE_URL =
  'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}';
const LIGHT_URL =
  'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png';

type BaseLayer = 'satellite' | 'light';

interface IncidentHotspotMapProps {
  hotspots: IncidentMapHotspot[];
  summary: IncidentMapSummary | null;
  isLoading: boolean;
  severity: DamageSeverity | 'ALL';
  frequency: IncidentMapFrequency;
  selectedAreaId: string;
  focusArea: { latitude: number; longitude: number } | null;
  onSeverityChange: (value: DamageSeverity | 'ALL') => void;
  onFrequencyChange: (value: IncidentMapFrequency) => void;
}

function formatDate(value?: string | null) {
  if (!value) return 'Belum ada';
  return new Date(`${value}T00:00:00`).toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function fallbackBoundary(
  latitude: number,
  longitude: number
): [number, number][] {
  const radius = 0.0007;
  return [
    [latitude + radius, longitude],
    [latitude + radius * 0.7, longitude + radius * 0.7],
    [latitude, longitude + radius],
    [latitude - radius * 0.7, longitude + radius * 0.7],
    [latitude - radius, longitude],
    [latitude - radius * 0.7, longitude - radius * 0.7],
    [latitude, longitude - radius],
    [latitude + radius * 0.7, longitude - radius * 0.7],
  ];
}

function MapReady({ onReady }: { onReady: (map: LeafletMap) => void }) {
  const map = useMap();

  useEffect(() => {
    onReady(map);
  }, [map, onReady]);

  return null;
}

function MapViewSync({
  hotspots,
  selectedAreaId,
  focusArea,
}: {
  hotspots: IncidentMapHotspot[];
  selectedAreaId: string;
  focusArea: { latitude: number; longitude: number } | null;
}) {
  const map = useMap();

  useEffect(() => {
    if (selectedAreaId !== 'ALL' && focusArea) {
      map.flyTo([focusArea.latitude, focusArea.longitude], 17, {
        duration: 0.8,
      });
      return;
    }

    if (hotspots.length === 0) return;

    const points: [number, number][] = hotspots.flatMap((hotspot) =>
      hotspot.boundary.length > 0
        ? hotspot.boundary.map(
            (point): [number, number] => [point.lat, point.lng]
          )
        : fallbackBoundary(hotspot.latitude, hotspot.longitude)
    );

    if (points.length === 1) {
      map.flyTo(points[0], 17, { duration: 0.8 });
      return;
    }

    map.fitBounds(latLngBounds(points), {
      padding: [48, 48],
      maxZoom: 17,
    });
  }, [map, hotspots, selectedAreaId, focusArea]);

  return null;
}

export function IncidentHotspotMap({
  hotspots,
  summary,
  isLoading,
  severity,
  frequency,
  selectedAreaId,
  focusArea,
  onSeverityChange,
  onFrequencyChange,
}: IncidentHotspotMapProps) {
  const [baseLayer, setBaseLayer] = useState<BaseLayer>('satellite');
  const [map, setMap] = useState<LeafletMap | null>(null);

  const handleMapReady = useCallback((instance: LeafletMap) => {
    setMap(instance);
  }, []);

  const handleResetView = () => {
    map?.flyTo(DEFAULT_CENTER, DEFAULT_ZOOM, { duration: 0.8 });
  };

  return (
    <Card>
      <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <CardTitle className="flex items-center gap-2">
            <ShieldAlert className="h-4 w-4 text-brand-primary" />
            Peta Hotspot &amp; Garis Keliling Area
          </CardTitle>
          <p className="mt-1 text-xs text-text-muted">
            Setiap area ditandai dengan garis keliling. Warna mengikuti tingkat
            keparahan, ketebalan garis mengikuti frekuensi insiden.
          </p>
        </div>
        <div className="grid w-full grid-cols-2 gap-2 sm:w-auto sm:min-w-[340px]">
          <Select
            aria-label="Tingkat keparahan kerusakan"
            value={severity}
            onChange={(e) =>
              onSeverityChange(e.target.value as DamageSeverity | 'ALL')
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
            onChange={(e) =>
              onFrequencyChange(e.target.value as IncidentMapFrequency)
            }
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
        <div className="relative isolate z-0 h-[430px] w-full overflow-hidden rounded-2xl border border-border-input">
          <MapContainer
            center={DEFAULT_CENTER}
            zoom={DEFAULT_ZOOM}
            scrollWheelZoom
            className="h-full w-full"
          >
            <TileLayer
              key={baseLayer}
              attribution={
                baseLayer === 'satellite'
                  ? 'Tiles &copy; Esri &mdash; Source: Esri, Maxar, Earthstar Geographics'
                  : '&copy; OpenStreetMap contributors &copy; CARTO'
              }
              url={baseLayer === 'satellite' ? SATELLITE_URL : LIGHT_URL}
            />
            <MapReady onReady={handleMapReady} />
            <MapViewSync
              hotspots={hotspots}
              selectedAreaId={selectedAreaId}
              focusArea={focusArea}
            />

            {hotspots.map((hotspot) => {
              const meta = SEVERITY_META[hotspot.maxSeverity];
              const positions =
                hotspot.boundary.length > 0
                  ? hotspot.boundary.map(
                      (point) => [point.lat, point.lng] as [number, number]
                    )
                  : fallbackBoundary(hotspot.latitude, hotspot.longitude);
              const weight = Math.min(6, 2.5 + hotspot.totalIncidents * 0.35);
              const fillOpacity = Math.min(
                0.42,
                meta.fillOpacity + hotspot.totalIncidents * 0.015
              );

              return (
                <Polygon
                  key={hotspot.id}
                  positions={positions}
                  pathOptions={{
                    color: meta.color,
                    fillColor: meta.fillColor,
                    fillOpacity,
                    weight,
                    opacity: 0.95,
                  }}
                >
                  <Tooltip sticky opacity={1}>
                    <span className="font-semibold">{hotspot.areaName}</span>
                    <br />
                    {hotspot.totalIncidents} insiden • {meta.label}
                  </Tooltip>
                  <Popup>
                    <div className="min-w-[230px] space-y-2.5">
                      <div>
                        <p className="text-sm font-bold text-slate-900">
                          {hotspot.areaName}
                        </p>
                        <p className="text-xs text-slate-500">
                          {hotspot.location}
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge className={meta.badgeClass}>
                          {meta.label}
                        </Badge>
                        <span className="text-xs text-slate-600">
                          {hotspot.totalIncidents} insiden
                        </span>
                      </div>
                      <div className="rounded-lg bg-slate-50 p-2 text-xs text-slate-600">
                        <p>
                          Terakhir:{' '}
                          <span className="font-semibold text-slate-800">
                            {formatDate(hotspot.lastIncidentDate)}
                          </span>
                        </p>
                        <p className="mt-1">
                          Ringan {hotspot.severityCounts.RINGAN} • Sedang{' '}
                          {hotspot.severityCounts.SEDANG} • Parah{' '}
                          {hotspot.severityCounts.PARAH}
                        </p>
                      </div>
                      {hotspot.description && (
                        <p className="text-xs leading-relaxed text-slate-500">
                          {hotspot.description}
                        </p>
                      )}
                      <Link
                        to={`/incident?areaId=${encodeURIComponent(hotspot.id)}`}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-brand-primary hover:underline"
                      >
                        <MapPin className="h-3.5 w-3.5" />
                        Lihat Daftar Insiden
                      </Link>
                    </div>
                  </Popup>
                </Polygon>
              );
            })}
          </MapContainer>

          {/* Layer + reset controls */}
          <div className="absolute right-3 top-3 z-[900] flex flex-col gap-2">
            <div className="flex overflow-hidden rounded-lg border border-white/60 bg-white/95 shadow-lg backdrop-blur">
              <button
                type="button"
                onClick={() => setBaseLayer('satellite')}
                className={`inline-flex items-center gap-1.5 px-2.5 py-2 text-[11px] font-semibold transition-colors ${
                  baseLayer === 'satellite'
                    ? 'bg-brand-primary text-white'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <Layers className="h-3.5 w-3.5" />
                Satelit
              </button>
              <button
                type="button"
                onClick={() => setBaseLayer('light')}
                className={`inline-flex items-center gap-1.5 px-2.5 py-2 text-[11px] font-semibold transition-colors ${
                  baseLayer === 'light'
                    ? 'bg-brand-primary text-white'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <Layers className="h-3.5 w-3.5" />
                Light
              </button>
            </div>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={handleResetView}
              className="bg-white/95 shadow-lg backdrop-blur"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset View
            </Button>
          </div>

          {/* Legend */}
          <div className="pointer-events-none absolute bottom-3 left-3 z-[900] rounded-xl border border-border-input bg-white/95 p-3 shadow-lg backdrop-blur">
            <p className="mb-1.5 text-[10px] font-bold uppercase tracking-wider text-text-muted">
              Legenda Peta
            </p>
            <div className="space-y-1.5">
              {(['RINGAN', 'SEDANG', 'PARAH'] as DamageSeverity[]).map(
                (level) => (
                  <div
                    key={level}
                    className="flex items-center gap-2 text-[11px] text-text-heading"
                  >
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: SEVERITY_META[level].color }}
                    />
                    {SEVERITY_META[level].label}
                  </div>
                )
              )}
              <div className="flex items-center gap-2 text-[11px] text-text-muted">
                <LocateFixed className="h-3 w-3" />
                Garis tebal = frekuensi tinggi
              </div>
            </div>
          </div>

          {/* Summary chip */}
          {summary && !isLoading && (
            <div className="pointer-events-none absolute left-3 top-3 z-[900] rounded-lg border border-border-input bg-white/95 px-3 py-2 text-[11px] font-medium text-text-heading shadow-lg backdrop-blur">
              <span className="font-bold text-brand-primary">
                {summary.totalIncidents}
              </span>{' '}
              insiden •{' '}
              <span className="font-bold">{summary.uniqueReporters}</span>{' '}
              pelapor •{' '}
              <span className="font-bold text-purple-700">
                {summary.guestReports}
              </span>{' '}
              guest
            </div>
          )}

          {isLoading && (
            <div className="absolute inset-0 z-[950] flex items-center justify-center bg-white/70 backdrop-blur-[1px]">
              <p className="rounded-xl bg-white px-4 py-3 text-sm font-medium text-text-muted shadow-lg">
                Memuat hotspot dari database...
              </p>
            </div>
          )}

          {!isLoading && hotspots.length === 0 && (
            <div className="pointer-events-none absolute inset-0 z-[950] flex items-center justify-center">
              <p className="rounded-xl bg-white/95 px-4 py-3 text-sm font-medium text-text-muted shadow-lg">
                Tidak ada area dengan insiden pada filter ini.
              </p>
            </div>
          )}
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-text-muted">
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5" />
            Garis keliling menunjukkan batas area yang terdampak
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Layers className="h-3.5 w-3.5" />
            Klik area untuk detail &amp; daftar insiden
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
