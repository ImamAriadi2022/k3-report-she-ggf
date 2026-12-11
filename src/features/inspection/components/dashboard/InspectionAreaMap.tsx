import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Info, Layers, LocateFixed, MapPin, RotateCcw } from 'lucide-react';
import {
  CircleMarker,
  MapContainer,
  Popup,
  TileLayer,
  Tooltip,
  useMap,
} from 'react-leaflet';
import { latLngBounds, type Map as LeafletMap } from 'leaflet';
import { Card, CardContent } from '@/components/ui';
import type { MasterArea } from '@/features/master-area';

const DEFAULT_CENTER: [number, number] = [-4.8186, 105.2203];
const DEFAULT_ZOOM = 15;
const SATELLITE_URL =
  'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}';
const LIGHT_URL =
  'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png';

type BaseLayer = 'satellite' | 'light';
type Coordinates = [number, number];

export interface InspectionAreaCount {
  total: number;
  followUp: number;
  unsafe: number;
  latestDate?: string;
}

interface InspectionAreaMapProps {
  areas: MasterArea[];
  counts: Record<string, InspectionAreaCount>;
  focusArea: { latitude: number; longitude: number } | null;
  isLoading?: boolean;
}

function getCoordinates(
  latitude?: number | null,
  longitude?: number | null
): Coordinates | null {
  if (
    latitude != null &&
    longitude != null &&
    Number.isFinite(latitude) &&
    Number.isFinite(longitude) &&
    latitude >= -90 &&
    latitude <= 90 &&
    longitude >= -180 &&
    longitude <= 180
  ) {
    return [latitude, longitude];
  }

  return null;
}

function MapViewSync({
  points,
  focusArea,
}: {
  points: Coordinates[];
  focusArea: { latitude: number; longitude: number } | null;
}) {
  const map = useMap();

  useEffect(() => {
    if (focusArea) {
      map.flyTo([focusArea.latitude, focusArea.longitude], 17, {
        duration: 0.8,
      });
      return;
    }

    if (points.length === 0) return;
    if (points.length === 1) {
      map.flyTo(points[0], 17, { duration: 0.8 });
      return;
    }

    map.fitBounds(latLngBounds(points), {
      padding: [48, 48],
      maxZoom: 17,
    });
  }, [map, points, focusArea]);

  return null;
}

function MapReady({ onReady }: { onReady: (map: LeafletMap) => void }) {
  const map = useMap();

  useEffect(() => {
    onReady(map);
  }, [map, onReady]);

  return null;
}

function dateLabel(date?: string) {
  if (!date) return 'Belum ada inspeksi';
  return new Date(`${date}T00:00:00`).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function markerColor(count?: InspectionAreaCount) {
  if (!count || count.total === 0) return '#94A3B8';
  if (count.followUp > 0) return '#EF4444';
  return '#22C55E';
}

export function InspectionAreaMap({
  areas,
  counts,
  focusArea,
  isLoading = false,
}: InspectionAreaMapProps) {
  const [baseLayer, setBaseLayer] = useState<BaseLayer>('satellite');
  const [isLegendOpen, setIsLegendOpen] = useState(false);
  const [map, setMap] = useState<LeafletMap | null>(null);
  const [currentLocation, setCurrentLocation] = useState<Coordinates | null>(
    null
  );
  const [isLocating, setIsLocating] = useState(false);
  const [locationError, setLocationError] = useState('');

  const areaMarkers = useMemo(
    () =>
      areas.flatMap((area) => {
        const coordinates = getCoordinates(area.latitude, area.longitude);
        return coordinates ? [{ area, coordinates }] : [];
      }),
    [areas]
  );
  const mapPoints = useMemo(
    () => areaMarkers.map((marker) => marker.coordinates),
    [areaMarkers]
  );
  const sortedMarkers = useMemo(
    () =>
      [...areaMarkers].sort(
        (left, right) =>
          (counts[left.area.id]?.total ?? 0) -
          (counts[right.area.id]?.total ?? 0)
      ),
    [areaMarkers, counts]
  );
  const totalInspections = Object.values(counts).reduce(
    (sum, count) => sum + count.total,
    0
  );
  const areasWithoutCoordinates = areas.length - areaMarkers.length;

  const handleResetView = () => {
    if (mapPoints.length > 1) {
      map?.fitBounds(latLngBounds(mapPoints), {
        padding: [48, 48],
        maxZoom: 17,
      });
    } else if (mapPoints.length === 1) {
      map?.flyTo(mapPoints[0], 17, { duration: 0.8 });
    } else {
      map?.flyTo(DEFAULT_CENTER, DEFAULT_ZOOM, { duration: 0.8 });
    }
  };

  const handleLocateMe = () => {
    if (!navigator.geolocation) {
      setLocationError('Browser ini tidak mendukung akses lokasi.');
      return;
    }

    setIsLocating(true);
    setLocationError('');
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        const coordinates: Coordinates = [coords.latitude, coords.longitude];
        setCurrentLocation(coordinates);
        map?.flyTo(coordinates, 18, { duration: 0.8 });
        setIsLocating(false);
      },
      (error) => {
        setLocationError(
          error.code === error.PERMISSION_DENIED
            ? 'Izin lokasi ditolak. Aktifkan akses lokasi browser untuk melihat posisi Anda.'
            : error.code === error.TIMEOUT
              ? 'Permintaan lokasi melewati batas waktu. Silakan coba lagi.'
              : 'Lokasi tidak dapat ditentukan. Periksa GPS atau jaringan perangkat.'
        );
        setIsLocating(false);
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 30000 }
    );
  };

  return (
    <Card className="flex flex-1 flex-col">
      <CardContent className="flex flex-1 flex-col p-2">
        <div className="relative isolate z-0 h-full min-h-[200px] w-full flex-1 overflow-hidden rounded-2xl border border-white/40">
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
            <MapReady onReady={setMap} />
            <MapViewSync points={mapPoints} focusArea={focusArea} />

            {sortedMarkers.map(({ area, coordinates }) => {
              const count = counts[area.id];
              const color = markerColor(count);
              const radius = count?.total
                ? Math.min(20, 9 + count.total)
                : 7;

              return (
                <CircleMarker
                  key={area.id}
                  center={coordinates}
                  radius={radius}
                  pathOptions={{
                    color: '#FFFFFF',
                    fillColor: color,
                    fillOpacity: 0.92,
                    weight: 2,
                  }}
                >
                  <Tooltip direction="top" offset={[0, -6]}>
                    {area.areaName} · {count?.total ?? 0} inspeksi
                  </Tooltip>
                  <Popup>
                    <div className="w-[250px] space-y-2.5">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-bold text-slate-900">
                            {area.areaName}
                          </p>
                          <p className="text-[11px] text-slate-500">
                            {area.location || area.areaCode}
                          </p>
                        </div>
                        <span
                          className="shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold text-white"
                          style={{ backgroundColor: color }}
                        >
                          {count?.total ?? 0} inspeksi
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-1.5 text-[11px]">
                        <div className="rounded-lg bg-emerald-50 px-2 py-1.5">
                          <p className="text-[9px] font-semibold uppercase tracking-wide text-emerald-700">
                            Perlu Tindak Lanjut
                          </p>
                          <p className="text-sm font-bold text-emerald-900">
                            {count?.followUp ?? 0}
                          </p>
                        </div>
                        <div className="rounded-lg bg-rose-50 px-2 py-1.5">
                          <p className="text-[9px] font-semibold uppercase tracking-wide text-rose-700">
                            Temuan Tidak Aman
                          </p>
                          <p className="text-sm font-bold text-rose-900">
                            {count?.unsafe ?? 0}
                          </p>
                        </div>
                      </div>
                      <p className="text-[10px] text-slate-500">
                        Inspeksi terakhir: {dateLabel(count?.latestDate)}
                      </p>
                      <Link
                        to="/inspection"
                        className="inline-flex items-center gap-1 text-xs font-semibold text-brand-primary hover:underline"
                      >
                        <MapPin className="h-3.5 w-3.5" />
                        Buka daftar inspeksi
                      </Link>
                    </div>
                  </Popup>
                </CircleMarker>
              );
            })}

            {currentLocation && (
              <CircleMarker
                center={currentLocation}
                radius={9}
                pathOptions={{
                  color: '#FFFFFF',
                  fillColor: '#2563EB',
                  fillOpacity: 1,
                  weight: 3,
                }}
              >
                <Tooltip direction="top" offset={[0, -6]}>
                  Lokasi Anda saat ini
                </Tooltip>
                <Popup>
                  <div className="space-y-1">
                    <p className="font-semibold">Lokasi Anda saat ini</p>
                    <p className="text-xs text-slate-600">
                      {currentLocation[0].toFixed(6)},{' '}
                      {currentLocation[1].toFixed(6)}
                    </p>
                  </div>
                </Popup>
              </CircleMarker>
            )}
          </MapContainer>

          {areaMarkers.length === 0 && !isLoading && (
            <div className="pointer-events-none absolute left-1/2 top-12 z-[900] -translate-x-1/2 rounded-xl border border-white/70 bg-white/90 px-4 py-2 text-center shadow-sm backdrop-blur">
              <p className="text-xs font-semibold text-text-heading">
                Belum ada area dengan koordinat
              </p>
              <p className="mt-0.5 text-[10px] text-text-muted">
                Lengkapi koordinat area pada Master Area.
              </p>
            </div>
          )}

          <div className="absolute right-3 top-3 z-[900] flex flex-col items-end gap-2">
            <div className="flex overflow-hidden rounded-full border border-white/60 bg-white/70 shadow-lg backdrop-blur">
              <button
                type="button"
                onClick={() => setBaseLayer('satellite')}
                className={`inline-flex items-center gap-1 px-2 py-1.5 text-[10px] font-semibold transition-colors ${
                  baseLayer === 'satellite'
                    ? 'bg-brand-primary text-white'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <Layers className="h-3 w-3" />
                Satelit
              </button>
              <button
                type="button"
                onClick={() => setBaseLayer('light')}
                className={`inline-flex items-center gap-1 px-2 py-1.5 text-[10px] font-semibold transition-colors ${
                  baseLayer === 'light'
                    ? 'bg-brand-primary text-white'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <Layers className="h-3 w-3" />
                Light
              </button>
            </div>
            <button
              type="button"
              onClick={handleLocateMe}
              disabled={isLocating}
              aria-label="Tampilkan lokasi saya"
              title="Tampilkan lokasi saya"
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/60 bg-white/80 text-blue-700 shadow-lg backdrop-blur transition-colors hover:bg-white disabled:cursor-wait disabled:opacity-70"
            >
              <LocateFixed className="h-4 w-4" />
            </button>
            {locationError && (
              <p
                role="alert"
                className="max-w-56 rounded-lg border border-red-200 bg-white/95 px-2.5 py-1.5 text-[10px] text-red-700 shadow-lg"
              >
                {locationError}
              </p>
            )}
            <button
              type="button"
              aria-label="Atur ulang tampilan peta"
              title="Atur ulang tampilan peta"
              onClick={handleResetView}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/60 bg-white/70 text-slate-700 shadow-lg backdrop-blur transition-colors hover:bg-white"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="absolute bottom-3 left-3 z-[900] flex flex-col items-start gap-1.5">
            {isLegendOpen && (
              <div className="w-52 rounded-xl border border-white/60 bg-white/90 p-2.5 shadow-lg backdrop-blur">
                <p className="mb-1.5 text-[9px] font-bold uppercase tracking-wider text-text-muted">
                  Status Area
                </p>
                <div className="space-y-1">
                  {[
                    { label: 'Ada temuan / tindak lanjut', color: '#EF4444' },
                    { label: 'Inspeksi aman', color: '#22C55E' },
                    { label: 'Belum ada inspeksi', color: '#94A3B8' },
                    { label: 'Lokasi Anda', color: '#2563EB' },
                  ].map((item) => (
                    <div
                      key={item.label}
                      className="flex items-center gap-1.5 text-[10px] text-text-heading"
                    >
                      <span
                        className="h-2.5 w-2.5 rounded-full border border-white shadow-sm"
                        style={{ backgroundColor: item.color }}
                      />
                      {item.label}
                    </div>
                  ))}
                  {areasWithoutCoordinates > 0 && (
                    <p className="border-t border-slate-200 pt-1.5 text-[9px] leading-relaxed text-text-muted">
                      {areasWithoutCoordinates} area belum memiliki koordinat.
                    </p>
                  )}
                </div>
              </div>
            )}
            <button
              type="button"
              onClick={() => setIsLegendOpen((open) => !open)}
              aria-expanded={isLegendOpen}
              aria-label={
                isLegendOpen
                  ? 'Sembunyikan legenda peta'
                  : 'Tampilkan legenda peta'
              }
              className="inline-flex items-center gap-1 rounded-full border border-white/60 bg-white/80 px-2 py-1 text-[10px] font-semibold text-text-heading shadow-lg backdrop-blur transition-colors hover:bg-white"
            >
              <Info className="h-3 w-3 text-brand-primary" />
              Legenda
            </button>
          </div>

          {!isLoading && (
            <div className="pointer-events-none absolute bottom-3 right-3 z-[900] rounded-full border border-white/60 bg-white/80 px-2.5 py-1 text-[10px] font-medium text-text-heading shadow-lg backdrop-blur">
              <span className="font-bold text-brand-primary">
                {areaMarkers.length}
              </span>{' '}
              area terpetakan / {totalInspections} inspeksi
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
