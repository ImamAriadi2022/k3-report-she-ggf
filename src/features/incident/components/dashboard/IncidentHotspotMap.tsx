import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Info, Layers, LocateFixed, MapPin, RotateCcw } from 'lucide-react';
import { CircleMarker, MapContainer, Popup, TileLayer, Tooltip, useMap } from 'react-leaflet';
import { latLngBounds, type Map as LeafletMap } from 'leaflet';
import { resolveFileUrl } from '@/lib/api';
import { Badge, Card, CardContent } from '@/components/ui';
import type {
  IncidentMapHotspot,
  IncidentMapIncident,
  IncidentMapSummary,
} from '../../types';

const DEFAULT_CENTER: [number, number] = [-4.8186, 105.2203];
const DEFAULT_ZOOM = 15;
const SATELLITE_URL =
  'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}';
const LIGHT_URL =
  'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png';

type BaseLayer = 'satellite' | 'light';
type Coordinates = [number, number];

interface IncidentMarker {
  areaName: string;
  incident: IncidentMapIncident;
  coordinates: Coordinates;
}

interface IncidentHotspotMapProps {
  hotspots: IncidentMapHotspot[];
  summary: IncidentMapSummary | null;
  isLoading: boolean;
  focusArea: { latitude: number; longitude: number } | null;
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

function getSeverityPresentation(severity: string) {
  if (severity === 'PARAH') {
    return {
      label: 'Parah',
      color: '#DC2626',
      fillColor: '#EF4444',
      className: 'bg-red-100 text-red-700',
    };
  }
  if (severity === 'SEDANG') {
    return {
      label: 'Sedang',
      color: '#D97706',
      fillColor: '#FBBF24',
      className: 'bg-amber-100 text-amber-800',
    };
  }
  if (severity === 'TIDAK_TERCATAT') {
    return {
      label: 'Belum diklasifikasikan',
      color: '#64748B',
      fillColor: '#94A3B8',
      className: 'bg-slate-100 text-slate-600',
    };
  }
  return {
    label: 'Ringan',
    color: '#059669',
    fillColor: '#34D399',
    className: 'bg-emerald-100 text-emerald-700',
  };
}

function MapReady({ onReady }: { onReady: (map: LeafletMap) => void }) {
  const map = useMap();

  useEffect(() => {
    onReady(map);
  }, [map, onReady]);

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

function incidentDateLabel(date: string) {
  return new Date(`${date}T00:00:00`).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function IncidentHotspotMap({
  hotspots,
  summary,
  isLoading,
  focusArea,
}: IncidentHotspotMapProps) {
  const [baseLayer, setBaseLayer] = useState<BaseLayer>('satellite');
  const [isLegendOpen, setIsLegendOpen] = useState(false);
  const [map, setMap] = useState<LeafletMap | null>(null);
  const [currentLocation, setCurrentLocation] = useState<Coordinates | null>(null);
  const [isLocating, setIsLocating] = useState(false);
  const [locationError, setLocationError] = useState('');

  const incidentMarkers = useMemo<IncidentMarker[]>(
    () =>
      hotspots.flatMap((hotspot) =>
        (hotspot.incidents ?? []).flatMap((incident) => {
          const coordinates = getCoordinates(
            incident.latitude,
            incident.longitude
          );
          return coordinates
            ? [{
                areaName: hotspot.areaName,
                incident,
                coordinates,
              }]
            : [];
        })
      ),
    [hotspots]
  );
  const mapPoints = useMemo(
    () => incidentMarkers.map((marker) => marker.coordinates),
    [incidentMarkers]
  );
  const incidentsWithoutCoordinates = hotspots.reduce(
    (total, hotspot) =>
      total +
      (hotspot.incidents ?? []).filter(
        (incident) => !getCoordinates(incident.latitude, incident.longitude)
      ).length,
    0
  );

  const handleMapReady = useCallback((instance: LeafletMap) => {
    setMap(instance);
  }, []);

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
            <MapReady onReady={handleMapReady} />
            <MapViewSync points={mapPoints} focusArea={focusArea} />

            {incidentMarkers.map(({ areaName, incident, coordinates }) => {
              const severity = getSeverityPresentation(incident.severity);

              return (
                <CircleMarker
                  key={incident.id}
                  center={coordinates}
                  radius={7}
                  pathOptions={{
                    color: '#FFFFFF',
                    fillColor: severity.fillColor,
                    fillOpacity: 0.95,
                    weight: 2,
                  }}
                >
                  <Tooltip direction="top" offset={[0, -6]}>{incident.incidentCode}</Tooltip>
                  <Popup>
                    <div className="w-[260px] space-y-2.5">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-bold text-slate-900">
                            {incident.incidentCode}
                          </p>
                          <p className="text-xs text-slate-600">{areaName}</p>
                          <p className="text-[11px] text-slate-500">
                            {incidentDateLabel(incident.incidentDate)}
                          </p>
                        </div>
                        <Badge className={`shrink-0 ${severity.className}`}>
                          {severity.label}
                        </Badge>
                      </div>
                      <p className="text-xs text-slate-600">
                        {incident.incidentType.replace(/_/g, ' ')}
                        {incident.unitName ? ` • ${incident.unitName}` : ''}
                        {incident.victimName ? ` • ${incident.victimName}` : ''}
                      </p>
                      {incident.chronology && (
                        <p className="line-clamp-3 text-xs leading-relaxed text-slate-600">
                          {incident.chronology}
                        </p>
                      )}
                      {incident.documents.length > 0 ? (
                        <div className="flex items-center gap-1.5">
                          {incident.documents.slice(0, 4).map((document) => {
                            const imageUrl =
                              resolveFileUrl(document.url) ?? document.url;

                            return (
                              <a
                                key={document.id}
                                href={imageUrl}
                                target="_blank"
                                rel="noreferrer"
                                title={document.fileName}
                                className="block h-10 w-10 shrink-0 overflow-hidden rounded border border-slate-200 bg-slate-100"
                              >
                                <img
                                  src={imageUrl}
                                  alt={`Foto ${incident.incidentCode}`}
                                  loading="lazy"
                                  className="h-full w-full object-cover"
                                />
                              </a>
                            );
                          })}
                          {incident.documents.length > 4 && (
                            <span className="text-[10px] text-slate-500">
                              +{incident.documents.length - 4} foto
                            </span>
                          )}
                        </div>
                      ) : (
                        <p className="text-[11px] text-slate-500">
                          Belum ada foto dokumentasi.
                        </p>
                      )}
                      <p className="text-[10px] text-slate-500">
                        {coordinates[0].toFixed(6)}, {coordinates[1].toFixed(6)}
                      </p>
                      <Link
                        to={`/incident/${incident.id}`}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-brand-primary hover:underline"
                      >
                        <MapPin className="h-3.5 w-3.5" />
                        Detail Insiden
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
                <Tooltip direction="top" offset={[0, -6]}>Lokasi Anda saat ini</Tooltip>
                <Popup>
                  <div className="space-y-1">
                    <p className="font-semibold">Lokasi Anda saat ini</p>
                    <p className="text-xs text-slate-600">
                      {currentLocation[0].toFixed(6)}, {currentLocation[1].toFixed(6)}
                    </p>
                  </div>
                </Popup>
              </CircleMarker>
            )}
          </MapContainer>

          {incidentMarkers.length === 0 && !isLoading && (
            <div className="pointer-events-none absolute left-1/2 top-12 z-[900] -translate-x-1/2 rounded-xl border border-white/70 bg-white/90 px-4 py-2 text-center shadow-sm backdrop-blur">
              <p className="text-xs font-semibold text-text-heading">
                Belum ada titik kejadian
              </p>
              <p className="mt-0.5 text-[10px] text-text-muted">
                Tambahkan koordinat GPS saat membuat laporan.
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
                  Titik Kejadian
                </p>
                <div className="space-y-1">
                  {[
                    { label: 'Parah', color: '#EF4444' },
                    { label: 'Sedang', color: '#FBBF24' },
                    { label: 'Ringan', color: '#34D399' },
                    { label: 'Belum diklasifikasikan', color: '#94A3B8' },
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
                  {incidentsWithoutCoordinates > 0 && (
                    <p className="border-t border-slate-200 pt-1.5 text-[9px] leading-relaxed text-text-muted">
                      {incidentsWithoutCoordinates} insiden belum memiliki koordinat GPS.
                    </p>
                  )}
                </div>
              </div>
            )}
            <button
              type="button"
              onClick={() => setIsLegendOpen((open) => !open)}
              aria-expanded={isLegendOpen}
              aria-label={isLegendOpen ? 'Sembunyikan legenda peta' : 'Tampilkan legenda peta'}
              className="inline-flex items-center gap-1 rounded-full border border-white/60 bg-white/80 px-2 py-1 text-[10px] font-semibold text-text-heading shadow-lg backdrop-blur transition-colors hover:bg-white"
            >
              <Info className="h-3 w-3 text-brand-primary" />
              Legenda
            </button>
          </div>

          {summary && !isLoading && (
            <div className="pointer-events-none absolute bottom-3 right-3 z-[900] rounded-full border border-white/60 bg-white/80 px-2.5 py-1 text-[10px] font-medium text-text-heading shadow-lg backdrop-blur">
              <span className="font-bold text-brand-primary">
                {incidentMarkers.length}
              </span>{' '}
              titik GPS / {summary.totalIncidents} insiden
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
