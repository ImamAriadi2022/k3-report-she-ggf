import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Info,
  Layers,
  LocateFixed,
  MapPin,
  Pencil,
  RotateCcw,
  SquarePen,
} from 'lucide-react';
import { resolveFileUrl } from '@/lib/api';
import {
  latLngBounds,
  Polygon as LeafletPolygon,
  type Map as LeafletMap,
} from 'leaflet';
import {
  MapContainer,
  Polygon as MapPolygon,
  Popup,
  TileLayer,
  Tooltip,
  useMap,
} from 'react-leaflet';
import '@geoman-io/leaflet-geoman-free';
import {
  Badge,
  Button,
  Card,
  CardContent,
  Select,
} from '@/components/ui';
import type { MasterArea } from '@/features/master-area/types';
import type {
  IncidentMapHotspot,
  IncidentMapSummary,
  MapBoundaryPoint,
} from '../../types';

const DEFAULT_CENTER: [number, number] = [-4.8186, 105.2203];
const DEFAULT_ZOOM = 15;

const SATELLITE_URL =
  'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}';
const LIGHT_URL =
  'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png';

type BaseLayer = 'satellite' | 'light';
type SaveBoundary = (
  areaId: string,
  boundary: MapBoundaryPoint[]
) => Promise<boolean>;

interface IncidentHotspotMapProps {
  hotspots: IncidentMapHotspot[];
  summary: IncidentMapSummary | null;
  isLoading: boolean;
  selectedAreaId: string;
  focusArea: { latitude: number; longitude: number } | null;
  editableAreas: MasterArea[];
  canEditPolygon: boolean;
  onSaveBoundary: SaveBoundary;
}

function getScoreMeta(score: number) {
  if (score >= 20) {
    return {
      label: 'Parah',
      color: '#DC2626',
      fillColor: '#EF4444',
      badgeClass: 'border border-red-200 bg-red-50 text-red-700',
    };
  }
  if (score >= 10) {
    return {
      label: 'Sedang',
      color: '#F59E0B',
      fillColor: '#FBBF24',
      badgeClass: 'border border-amber-200 bg-amber-50 text-amber-800',
    };
  }
  if (score > 0) {
    return {
      label: 'Ringan',
      color: '#059669',
      fillColor: '#34D399',
      badgeClass: 'border border-emerald-200 bg-emerald-50 text-emerald-700',
    };
  }
  return {
    label: 'Tanpa Skor',
    color: '#94A3B8',
    fillColor: '#CBD5E1',
    badgeClass: 'border border-slate-200 bg-slate-50 text-slate-600',
  };
}

function getTotalScore(hotspot: IncidentMapHotspot): number {
  return (
    hotspot.totalScore ??
    hotspot.severityCounts.PARAH * 3 +
      hotspot.severityCounts.SEDANG * 2 +
      hotspot.severityCounts.RINGAN
  );
}

function getSeverityPresentation(severity: string) {
  if (severity === 'PARAH') {
    return {
      label: 'Parah',
      className: 'bg-red-100 text-red-700',
    };
  }
  if (severity === 'SEDANG') {
    return {
      label: 'Sedang',
      className: 'bg-amber-100 text-amber-800',
    };
  }
  if (severity === 'TIDAK_TERCATAT') {
    return {
      label: 'Belum diklasifikasikan',
      className: 'bg-slate-100 text-slate-600',
    };
  }
  return {
    label: 'Ringan',
    className: 'bg-emerald-100 text-emerald-700',
  };
}

function getPolygonPositions(
  boundary: MapBoundaryPoint[]
): [number, number][] | null {
  if (boundary.length < 3) return null;

  const positions = boundary.map(
    (point): [number, number] => [point.lat, point.lng]
  );

  return positions.every(
    ([latitude, longitude]) =>
      Number.isFinite(latitude) &&
      Number.isFinite(longitude) &&
      latitude >= -90 &&
      latitude <= 90 &&
      longitude >= -180 &&
      longitude <= 180
  )
    ? positions
    : null;
}

function getBoundaryFromPolygon(
  polygon: LeafletPolygon
): MapBoundaryPoint[] {
  const geometry = polygon.toGeoJSON().geometry;
  if (geometry.type !== 'Polygon' || geometry.coordinates.length === 0) {
    return [];
  }

  const ring = geometry.coordinates[0];
  const first = ring[0];
  const last = ring[ring.length - 1];
  const openRing =
    first && last && first[0] === last[0] && first[1] === last[1]
      ? ring.slice(0, -1)
      : ring;

  return openRing.map(([longitude, latitude]) => ({
    lat: latitude,
    lng: longitude,
  }));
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
  focusArea,
}: {
  hotspots: IncidentMapHotspot[];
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

    const points = hotspots.flatMap(
      (hotspot) => getPolygonPositions(hotspot.boundary) ?? []
    );
    if (points.length === 0) return;

    if (points.length === 1) {
      map.flyTo(points[0], 17, { duration: 0.8 });
      return;
    }

    map.fitBounds(latLngBounds(points), {
      padding: [48, 48],
      maxZoom: 17,
    });
  }, [map, hotspots, focusArea]);

  return null;
}

function PolygonEditorController({
  enabled,
  drawing,
  areaId,
  hotspots,
  polygonLayers,
  onSaveBoundary,
  onDrawingComplete,
  onSavingChange,
}: {
  enabled: boolean;
  drawing: boolean;
  areaId: string;
  hotspots: IncidentMapHotspot[];
  polygonLayers: React.MutableRefObject<Map<string, LeafletPolygon>>;
  onSaveBoundary: SaveBoundary;
  onDrawingComplete: () => void;
  onSavingChange: (saving: boolean) => void;
}) {
  const map = useMap();
  const saveBoundaryRef = useRef(onSaveBoundary);
  const drawingCompleteRef = useRef(onDrawingComplete);
  const savingChangeRef = useRef(onSavingChange);

  saveBoundaryRef.current = onSaveBoundary;
  drawingCompleteRef.current = onDrawingComplete;
  savingChangeRef.current = onSavingChange;

  const targetHotspot = hotspots.find((hotspot) => hotspot.id === areaId);
  const originalPositions = useMemo(
    () =>
      targetHotspot ? getPolygonPositions(targetHotspot.boundary) : null,
    [targetHotspot?.boundary]
  );

  useEffect(() => {
    if (!enabled || !areaId) return;

    const targetLayer = polygonLayers.current.get(areaId) ?? null;
    let active = true;

    const persistBoundary = async (
      layer: LeafletPolygon,
      removeLayerAfterSave: boolean
    ) => {
      const boundary = getBoundaryFromPolygon(layer);
      if (boundary.length < 3) return;

      savingChangeRef.current(true);
      try {
        const saved = await saveBoundaryRef.current(areaId, boundary);
        if (!active) return;

        if (removeLayerAfterSave) map.removeLayer(layer);
        if (!saved && targetLayer && originalPositions) {
          targetLayer.setLatLngs(originalPositions);
        }
      } finally {
        if (active) savingChangeRef.current(false);
      }
    };

    const handleEdit = (event: L.LeafletEvent) => {
      const { layer } = event as L.LeafletEvent & { layer: LeafletPolygon };
      if (targetLayer && layer === targetLayer) {
        targetLayer.pm.disable();
        void persistBoundary(targetLayer, false).finally(() => {
          if (active && !drawing) {
            targetLayer.pm.enable({
              allowSelfIntersection: false,
              allowRemoval: false,
              snappable: true,
              snapDistance: 16,
            });
          }
        });
      }
    };

    const handleCreate = (event: L.LeafletEvent) => {
      const { layer } = event as L.LeafletEvent & { layer: L.Layer };
      map.pm.disableDraw();
      if (!(layer instanceof LeafletPolygon)) {
        map.removeLayer(layer);
        drawingCompleteRef.current();
        return;
      }

      void persistBoundary(layer, true).finally(() => {
        if (active) drawingCompleteRef.current();
      });
    };

    map.pm.setGlobalOptions({
      allowSelfIntersection: false,
      snappable: true,
      snapDistance: 16,
    });

    if (drawing) {
      targetLayer?.pm.disable();
      map.pm.enableDraw('Polygon', {
        allowSelfIntersection: false,
        continueDrawing: false,
        pathOptions: {
          color: '#2563EB',
          fillColor: '#60A5FA',
          fillOpacity: 0.2,
          weight: 3,
        },
        snappable: true,
        snapDistance: 16,
      });
      map.on('pm:create', handleCreate);
    } else {
      map.pm.disableDraw();
      targetLayer?.pm.enable({
        allowSelfIntersection: false,
        allowRemoval: false,
        snappable: true,
        snapDistance: 16,
      });
      targetLayer?.on('pm:edit', handleEdit);
    }

    return () => {
      active = false;
      map.pm.disableDraw();
      map.off('pm:create', handleCreate);
      targetLayer?.off('pm:edit', handleEdit);
      targetLayer?.pm.disable();
    };
  }, [areaId, drawing, enabled, map, originalPositions, polygonLayers]);

  return null;
}

export function IncidentHotspotMap({
  hotspots,
  summary,
  isLoading,
  selectedAreaId,
  focusArea,
  editableAreas,
  canEditPolygon,
  onSaveBoundary,
}: IncidentHotspotMapProps) {
  const [baseLayer, setBaseLayer] = useState<BaseLayer>('satellite');
  const [isLegendOpen, setIsLegendOpen] = useState(false);
  const [isEditPanelOpen, setIsEditPanelOpen] = useState(false);
  const [map, setMap] = useState<LeafletMap | null>(null);
  const [isEditMode, setIsEditMode] = useState(false);
  const [isDrawingNew, setIsDrawingNew] = useState(false);
  const [isSavingBoundary, setIsSavingBoundary] = useState(false);
  const [editableAreaId, setEditableAreaId] = useState(
    selectedAreaId === 'ALL' ? '' : selectedAreaId
  );
  const polygonLayers = useRef(new Map<string, LeafletPolygon>());

  useEffect(() => {
    if (selectedAreaId !== 'ALL') setEditableAreaId(selectedAreaId);
  }, [selectedAreaId]);

  useEffect(() => {
    if (!canEditPolygon) {
      setIsEditMode(false);
      setIsDrawingNew(false);
    }
  }, [canEditPolygon]);

  const uniqueHotspots = useMemo(() => {
    const byAreaId = new Map<string, IncidentMapHotspot>();
    hotspots.forEach((hotspot) => byAreaId.set(hotspot.id, hotspot));

    if (canEditPolygon && isEditMode && editableAreaId) {
      const area = editableAreas.find((item) => item.id === editableAreaId);
      if (area && !byAreaId.has(area.id)) {
        byAreaId.set(area.id, {
          id: area.id,
          areaCode: area.areaCode,
          areaName: area.areaName,
          location: area.location,
          description: area.description,
          latitude: area.latitude ?? DEFAULT_CENTER[0],
          longitude: area.longitude ?? DEFAULT_CENTER[1],
          boundary: area.boundary ?? [],
          isActive: area.status === 'ACTIVE',
          totalIncidents: 0,
          totalScore: 0,
          maxSeverity: 'RINGAN',
          lastIncidentDate: null,
          severityCounts: { RINGAN: 0, SEDANG: 0, PARAH: 0 },
          unclassifiedCount: 0,
        });
      }
    }

    return Array.from(byAreaId.values());
  }, [canEditPolygon, editableAreaId, editableAreas, hotspots, isEditMode]);

  const editableArea = editableAreas.find((area) => area.id === editableAreaId);
  const editorFocus =
    isEditMode &&
    editableArea?.latitude != null &&
    editableArea.longitude != null
      ? {
          latitude: editableArea.latitude,
          longitude: editableArea.longitude,
        }
      : null;
  const mapFocus = editorFocus ?? focusArea;

  const handleMapReady = useCallback((instance: LeafletMap) => {
    setMap(instance);
  }, []);

  const setPolygonRef = useCallback(
    (areaId: string, polygon: LeafletPolygon | null) => {
      if (polygon) polygonLayers.current.set(areaId, polygon);
      else polygonLayers.current.delete(areaId);
    },
    []
  );

  const handleResetView = () => {
    map?.flyTo(DEFAULT_CENTER, DEFAULT_ZOOM, { duration: 0.8 });
  };

  const handleToggleEditMode = () => {
    setIsDrawingNew(false);
    setIsEditMode((enabled) => !enabled);
  };

  const handleSaveBoundary = useCallback(
    async (areaId: string, boundary: MapBoundaryPoint[]) =>
      (await onSaveBoundary(areaId, boundary)),
    [onSaveBoundary]
  );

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
            <MapViewSync hotspots={uniqueHotspots} focusArea={mapFocus} />

            {uniqueHotspots.map((hotspot) => {
              const positions = getPolygonPositions(hotspot.boundary);
              if (!positions) return null;

              const score = getTotalScore(hotspot);
              const meta = getScoreMeta(score);
              const weight = Math.min(7, 2 + score * 0.2);
              const fillOpacity = score === 0 ? 0.06 : Math.min(0.38, 0.14 + score * 0.006);

              return (
                <MapPolygon
                  key={hotspot.id}
                  ref={(layer) => setPolygonRef(hotspot.id, layer)}
                  positions={positions}
                  pathOptions={{
                    color: meta.color,
                    fillColor: meta.fillColor,
                    fillOpacity,
                    weight,
                    opacity: 0.95,
                  }}
                >
                  <Tooltip
                    sticky
                    interactive
                    opacity={0.98}
                    className="!max-w-none !border-0 !bg-transparent !p-0 !shadow-none"
                  >
                    <div className="w-[290px] overflow-hidden rounded-xl border border-slate-200 bg-white text-slate-800 shadow-xl">
                      <div className="border-b border-slate-100 bg-slate-50 px-3 py-2">
                        <p className="text-sm font-bold">{hotspot.areaName}</p>
                        <p className="mt-0.5 text-[11px] text-slate-600">
                          {hotspot.totalIncidents} insiden â€¢ Skor {score}
                        </p>
                      </div>
                      <div className="max-h-[300px] space-y-2 overflow-y-auto p-2">
                        {(hotspot.incidents ?? []).length > 0 ? (
                          hotspot.incidents?.map((incident) => {
                            const severityMeta = getSeverityPresentation(
                              incident.severity
                            );

                            return (
                              <div
                                key={incident.id}
                                className="rounded-lg border border-slate-100 bg-white p-2"
                              >
                                <div className="flex items-start justify-between gap-2">
                                  <div className="min-w-0">
                                    <p className="truncate text-[11px] font-bold text-slate-800">
                                      {incident.incidentCode}
                                    </p>
                                    <p className="text-[10px] text-slate-500">
                                      {new Date(
                                        incident.incidentDate
                                      ).toLocaleDateString('id-ID')}
                                    </p>
                                  </div>
                                  <span
                                    className={`shrink-0 rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${severityMeta.className}`}
                                  >
                                    {incident.damageLevel
                                      ? `Kerusakan ${severityMeta.label}`
                                      : severityMeta.label}
                                  </span>
                                </div>
                                {(incident.unitName || incident.victimName) && (
                                  <p className="mt-1 text-[10px] text-slate-600">
                                    {incident.unitName &&
                                      `Unit: ${incident.unitName}`}
                                    {incident.unitName &&
                                      incident.victimName &&
                                      ' â€¢ '}
                                    {incident.victimName &&
                                      `Korban: ${incident.victimName}`}
                                  </p>
                                )}
                                {incident.chronology && (
                                  <p className="mt-1 line-clamp-2 text-[10px] leading-relaxed text-slate-500">
                                    {incident.chronology}
                                  </p>
                                )}
                                {incident.documents.length > 0 ? (
                                  <div className="mt-2 flex items-center gap-1.5">
                                    {incident.documents.slice(0, 3).map((document) => {
                                      const imageUrl =
                                        resolveFileUrl(document.url) ??
                                        document.url;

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
                                    {incident.documents.length > 3 && (
                                      <span className="text-[10px] text-slate-500">
                                        +{incident.documents.length - 3} foto
                                      </span>
                                    )}
                                  </div>
                                ) : (
                                  <p className="mt-1.5 text-[10px] text-slate-400">
                                    Belum ada foto dokumentasi
                                  </p>
                                )}
                              </div>
                            );
                          })
                        ) : (
                          <p className="px-1 py-2 text-xs text-slate-500">
                            Tidak ada insiden pada filter ini.
                          </p>
                        )}
                      </div>
                    </div>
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
                          Total Skor: {score} â€¢ {meta.label}
                        </Badge>
                        <span className="text-xs text-slate-600">
                          {hotspot.totalIncidents} insiden
                        </span>
                      </div>
                      <div className="rounded-lg bg-slate-50 p-2 text-xs text-slate-600">
                        <p>
                          Parah {hotspot.severityCounts.PARAH} â€¢ Sedang{' '}
                          {hotspot.severityCounts.SEDANG} â€¢ Ringan{' '}
                          {hotspot.severityCounts.RINGAN} â€¢ Belum diklasifikasi{' '}
                          {hotspot.unclassifiedCount ?? 0}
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
                </MapPolygon>
              );
            })}

            <PolygonEditorController
              enabled={canEditPolygon && isEditMode && Boolean(editableAreaId)}
              drawing={isDrawingNew}
              areaId={editableAreaId}
              hotspots={uniqueHotspots}
              polygonLayers={polygonLayers}
              onSaveBoundary={handleSaveBoundary}
              onDrawingComplete={() => setIsDrawingNew(false)}
              onSavingChange={setIsSavingBoundary}
            />
          </MapContainer>

          {!isLoading && uniqueHotspots.length === 0 && (
            <div
              className="pointer-events-none absolute left-1/2 top-12 z-[900] -translate-x-1/2 rounded-full border border-dashed border-slate-300 bg-white/70 px-3 py-1.5 text-center shadow-sm backdrop-blur"
              title="Tambahkan area dan boundary, atau ubah filter untuk menampilkan peta."
            >
              <p className="whitespace-nowrap text-[10px] font-semibold text-text-heading">
                Belum ada area dengan polygon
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
              aria-label="Reset view"
              title="Reset view"
              onClick={handleResetView}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/60 bg-white/70 text-slate-700 shadow-lg backdrop-blur transition-colors hover:bg-white"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>

            {canEditPolygon && (
              <>
                <button
                  type="button"
                  aria-label="Mode Edit Polygon"
                  title="Mode Edit Polygon"
                  aria-expanded={isEditPanelOpen}
                  onClick={() => setIsEditPanelOpen((open) => !open)}
                  className={`inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/60 shadow-lg backdrop-blur transition-colors ${
                    isEditMode
                      ? 'bg-brand-primary text-white'
                      : 'bg-white/70 text-slate-700 hover:bg-white'
                  }`}
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                {isEditPanelOpen && (
                  <div className="w-56 space-y-2 rounded-xl border border-white/60 bg-white/70 p-2.5 shadow-lg backdrop-blur">
                    <Button
                      type="button"
                      size="sm"
                      variant={isEditMode ? 'primary' : 'outline'}
                      disabled={isSavingBoundary}
                      onClick={handleToggleEditMode}
                      className="w-full"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      {isEditMode ? 'Keluar Mode Edit' : 'Mode Edit Polygon'}
                    </Button>
                    {isEditMode && (
                      <>
                        <Select
                          aria-label="Pilih area yang polygon-nya akan diedit"
                          value={editableAreaId}
                          onChange={(event) => {
                            setIsDrawingNew(false);
                            setEditableAreaId(event.target.value);
                          }}
                          options={editableAreas.map((area) => ({
                            value: area.id,
                            label: area.areaName,
                          }))}
                          placeholder="Pilih area untuk diedit"
                          className="h-9 text-xs"
                        />
                        <Button
                          type="button"
                          size="sm"
                          variant={isDrawingNew ? 'primary' : 'outline'}
                          disabled={!editableAreaId || isSavingBoundary}
                          onClick={() => setIsDrawingNew((drawing) => !drawing)}
                          className="w-full"
                        >
                          <SquarePen className="h-3.5 w-3.5" />
                          {isDrawingNew ? 'Batal Gambar' : 'Gambar Polygon Baru'}
                        </Button>
                        <p className="text-[10px] leading-relaxed text-slate-600">
                          {isSavingBoundary
                            ? 'Menyimpan bentuk area...'
                            : isDrawingNew
                            ? 'Klik peta untuk menambah titik; klik titik awal untuk menyelesaikan. Polygon tersimpan otomatis.'
                            : 'Geser titik sudut, klik garis untuk menambah titik, atau klik kanan titik untuk menghapus. Perubahan tersimpan otomatis.'}
                        </p>
                      </>
                    )}
                  </div>
                )}
              </>
            )}
          </div>

          <div className="absolute bottom-3 left-3 z-[900] flex flex-col items-start gap-1.5">
            {isLegendOpen && (
              <div className="w-44 rounded-xl border border-white/60 bg-white/70 p-2.5 shadow-lg backdrop-blur">
                <p className="mb-1.5 text-[9px] font-bold uppercase tracking-wider text-text-muted">
                  Legenda Skor Area
                </p>
                <div className="space-y-1">
                  {[
                    { label: 'Ringan â€¢ 1â€“9 poin', color: '#059669' },
                    { label: 'Sedang â€¢ 10â€“19 poin', color: '#F59E0B' },
                    { label: 'Parah â€¢ â‰¥20 poin', color: '#DC2626' },
                    { label: '0 poin â€¢ netral', color: '#94A3B8' },
                  ].map((item) => (
                    <div
                      key={item.label}
                      className="flex items-center gap-1.5 text-[10px] text-text-heading"
                    >
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: item.color }}
                      />
                      {item.label}
                    </div>
                  ))}
                  <div className="flex items-center gap-1.5 pt-0.5 text-[9px] text-text-muted">
                    <LocateFixed className="h-2.5 w-2.5" />
                    Garis makin tebal = skor makin tinggi
                  </div>
                </div>
              </div>
            )}
            <button
              type="button"
              onClick={() => setIsLegendOpen((open) => !open)}
              aria-expanded={isLegendOpen}
              className="inline-flex items-center gap-1 rounded-full border border-white/60 bg-white/70 px-2 py-1 text-[10px] font-semibold text-text-heading shadow-lg backdrop-blur transition-colors hover:bg-white"
            >
              <Info className="h-3 w-3 text-brand-primary" />
              Legenda
            </button>
          </div>

          {summary && !isLoading && (
            <div className="pointer-events-none absolute bottom-3 right-3 z-[900] rounded-full border border-white/60 bg-white/70 px-2.5 py-1 text-[10px] font-medium text-text-heading shadow-lg backdrop-blur">
              <span className="font-bold text-brand-primary">
                {summary.totalIncidents}
              </span>{' '}
              insiden â€¢{' '}
              <span className="font-bold">{summary.uniqueReporters}</span>{' '}
              pelapor â€¢{' '}
              <span className="font-bold text-purple-700">
                {summary.guestReports}
              </span>{' '}
              guest
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

