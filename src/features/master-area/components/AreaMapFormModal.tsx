import React, { useEffect, useState } from 'react';
import { divIcon, Marker as LeafletMarker } from 'leaflet';
import { Check, MapPin, RotateCcw, Trash2, Undo2 } from 'lucide-react';
import {
  MapContainer,
  Marker,
  Polygon,
  Polyline,
  TileLayer,
  Tooltip,
  useMapEvents,
} from 'react-leaflet';
import { Button, Input, Modal, Select } from '@/components/ui';
import type {
  MasterArea,
  MasterAreaBoundaryPoint,
  MasterAreaFormInput,
} from '../types';

const DEFAULT_CENTER: [number, number] = [-4.8186, 105.2203];
const DEFAULT_ZOOM = 16;
const SATELLITE_URL =
  'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}';

const START_MARKER_ICON = divIcon({
  className: '',
  html: '<div style="width:20px;height:20px;border:3px solid white;border-radius:50%;background:#22c55e;box-shadow:0 1px 6px #0f172a99"></div>',
  iconSize: [20, 20],
  iconAnchor: [10, 10],
});

const VERTEX_MARKER_ICON = divIcon({
  className: '',
  html: '<div style="width:14px;height:14px;border:2px solid white;border-radius:50%;background:#047857;box-shadow:0 1px 5px #0f172a99"></div>',
  iconSize: [14, 14],
  iconAnchor: [7, 7],
});

const MIDPOINT_MARKER_ICON = divIcon({
  className: '',
  html: '<div style="width:11px;height:11px;border:2px solid #047857;border-radius:50%;background:white;box-shadow:0 1px 4px #0f172a66"></div>',
  iconSize: [11, 11],
  iconAnchor: [5.5, 5.5],
});

function createEmptyForm(): MasterAreaFormInput {
  return {
    areaCode: '',
    areaName: '',
    location: '',
    latitude: null,
    longitude: null,
    description: '',
    boundary: [],
    k3RepName: '',
    k3RepNik: '',
    k3RepEmail: '',
    status: 'ACTIVE',
  };
}

function normalizeBoundary(
  boundary: MasterAreaBoundaryPoint[]
): MasterAreaBoundaryPoint[] {
  const points = boundary.map((point) => ({ lat: point.lat, lng: point.lng }));
  const first = points[0];
  const last = points[points.length - 1];

  if (first && last && first.lat === last.lat && first.lng === last.lng) {
    points.pop();
  }

  return points;
}

function getPolygonCentroid(
  points: MasterAreaBoundaryPoint[]
): MasterAreaBoundaryPoint | null {
  if (points.length < 3) return null;

  const origin = points[0];
  let twiceArea = 0;
  let xSum = 0;
  let ySum = 0;

  points.forEach((point, index) => {
    const next = points[(index + 1) % points.length];
    const x = point.lng - origin.lng;
    const y = point.lat - origin.lat;
    const nextX = next.lng - origin.lng;
    const nextY = next.lat - origin.lat;
    const cross = x * nextY - nextX * y;
    twiceArea += cross;
    xSum += (x + nextX) * cross;
    ySum += (y + nextY) * cross;
  });

  if (Math.abs(twiceArea) < 1e-12) {
    return {
      lat:
        origin.lat +
        points.reduce((sum, point) => sum + point.lat - origin.lat, 0) /
          points.length,
      lng:
        origin.lng +
        points.reduce((sum, point) => sum + point.lng - origin.lng, 0) /
          points.length,
    };
  }

  return {
    lat: origin.lat + ySum / (3 * twiceArea),
    lng: origin.lng + xSum / (3 * twiceArea),
  };
}

function toPositions(
  boundary: MasterAreaBoundaryPoint[]
): [number, number][] | null {
  if (
    boundary.length < 3 ||
    !boundary.every(
      (point) =>
        Number.isFinite(point.lat) &&
        Number.isFinite(point.lng) &&
        point.lat >= -90 &&
        point.lat <= 90 &&
        point.lng >= -180 &&
        point.lng <= 180
    )
  ) {
    return null;
  }

  return boundary.map((point) => [point.lat, point.lng]);
}

function getMidpoint(
  first: MasterAreaBoundaryPoint,
  second: MasterAreaBoundaryPoint
): MasterAreaBoundaryPoint {
  return {
    lat: (first.lat + second.lat) / 2,
    lng: (first.lng + second.lng) / 2,
  };
}

function PathTraceMapEvents({
  points,
  isClosed,
  onAddPoint,
  onCloseArea,
}: {
  points: MasterAreaBoundaryPoint[];
  isClosed: boolean;
  onAddPoint: (point: MasterAreaBoundaryPoint) => void;
  onCloseArea: () => void;
}) {
  const map = useMapEvents({
    click(event) {
      if (isClosed) return;

      const point = {
        lat: Number(event.latlng.lat.toFixed(7)),
        lng: Number(event.latlng.lng.toFixed(7)),
      };
      const firstPoint = points[0];

      if (firstPoint) {
        const start = map.latLngToContainerPoint([
          firstPoint.lat,
          firstPoint.lng,
        ]);
        const clicked = map.latLngToContainerPoint(event.latlng);
        if (Math.hypot(start.x - clicked.x, start.y - clicked.y) <= 16) {
          if (points.length >= 3) onCloseArea();
          return;
        }
      }

      if (event.originalEvent.detail > 1) return;
      onAddPoint(point);
    },
    dblclick(event) {
      event.originalEvent.preventDefault();
      event.originalEvent.stopPropagation();
      if (!isClosed && points.length >= 3) onCloseArea();
    },
  });

  return null;
}

function RubberBandPreview({
  lastPoint,
}: {
  lastPoint: [number, number] | null;
}) {
  const [cursor, setCursor] = useState<[number, number] | null>(null);

  useMapEvents({
    mousemove(event) {
      setCursor([event.latlng.lat, event.latlng.lng]);
    },
  });

  if (!lastPoint || !cursor) return null;

  return (
    <Polyline
      positions={[lastPoint, cursor]}
      pathOptions={{
        color: '#0EA5E9',
        weight: 2,
        opacity: 0.9,
        dashArray: '6 8',
      }}
    />
  );
}

interface AreaPathTraceMapProps {
  areas: MasterArea[];
  currentAreaId: string | null;
  areaName: string;
  boundary: MasterAreaBoundaryPoint[];
  isClosed: boolean;
  onAddPoint: (point: MasterAreaBoundaryPoint) => void;
  onCloseArea: () => void;
  onEditBoundary: (boundary: MasterAreaBoundaryPoint[]) => void;
}

function AreaPathTraceMap({
  areas,
  currentAreaId,
  areaName,
  boundary,
  isClosed,
  onAddPoint,
  onCloseArea,
  onEditBoundary,
}: AreaPathTraceMapProps) {
  const positions = boundary.map(
    (point): [number, number] => [point.lat, point.lng]
  );
  const referenceAreas = areas.filter((area) => area.id !== currentAreaId);

  const handleVertexDrag = (index: number, event: L.LeafletEvent) => {
    const marker = event.target as LeafletMarker;
    const latLng = marker.getLatLng();
    const nextBoundary = [...boundary];
    nextBoundary[index] = {
      lat: Number(latLng.lat.toFixed(7)),
      lng: Number(latLng.lng.toFixed(7)),
    };
    onEditBoundary(nextBoundary);
  };

  const handleInsertVertex = (
    edgeIndex: number,
    point: MasterAreaBoundaryPoint
  ) => {
    const nextBoundary = [...boundary];
    const insertIndex =
      edgeIndex === boundary.length - 1 ? boundary.length : edgeIndex + 1;
    nextBoundary.splice(insertIndex, 0, point);
    onEditBoundary(nextBoundary);
  };

  return (
    <>
      {referenceAreas.map((area) => {
        const referencePositions = toPositions(area.boundary ?? []);
        if (!referencePositions) return null;

        return (
          <Polygon
            key={`reference-${area.id}`}
            positions={referencePositions}
            pathOptions={{
              color: '#64748B',
              fillColor: '#E2E8F0',
              fillOpacity: 0.2,
              weight: 2,
              opacity: 0.8,
              dashArray: '6 6',
            }}
          >
            <Tooltip sticky>{area.areaName}</Tooltip>
          </Polygon>
        );
      })}

      {!isClosed && positions.length > 1 && (
        <Polyline
          positions={positions}
          pathOptions={{ color: '#047857', weight: 3, opacity: 0.95 }}
        />
      )}
      {!isClosed && positions.length > 0 && (
        <RubberBandPreview lastPoint={positions[positions.length - 1]} />
      )}
      {isClosed && positions.length >= 3 && (
        <Polygon
          positions={positions}
          pathOptions={{
            color: '#047857',
            fillColor: '#10B981',
            fillOpacity: 0.26,
            weight: 4,
            opacity: 1,
          }}
        >
          <Tooltip sticky>
            {areaName || 'Polygon area yang sedang diedit'}
          </Tooltip>
        </Polygon>
      )}

      {boundary.map((point, index) => (
        <Marker
          key={`vertex-${index}`}
          position={[point.lat, point.lng]}
          icon={index === 0 ? START_MARKER_ICON : VERTEX_MARKER_ICON}
          draggable={isClosed}
          eventHandlers={
            isClosed
              ? { dragend: (event) => handleVertexDrag(index, event) }
              : index === 0
              ? {
                  click: (event) => {
                    event.originalEvent.stopPropagation();
                    if (boundary.length >= 3) onCloseArea();
                  },
                }
              : undefined
          }
        >
          {index === 0 && !isClosed && (
            <Tooltip direction="top" offset={[0, -8]}>
              Titik awal — klik untuk menutup area
            </Tooltip>
          )}
        </Marker>
      ))}

      {isClosed &&
        boundary.map((point, index) => {
          const nextPoint = boundary[(index + 1) % boundary.length];
          const midpoint = getMidpoint(point, nextPoint);

          return (
            <Marker
              key={`midpoint-${index}`}
              position={[midpoint.lat, midpoint.lng]}
              icon={MIDPOINT_MARKER_ICON}
              eventHandlers={{
                click: (event) => {
                  event.originalEvent.stopPropagation();
                  handleInsertVertex(index, midpoint);
                },
              }}
            >
              <Tooltip direction="top" offset={[0, -6]}>
                Klik untuk menambah titik
              </Tooltip>
            </Marker>
          );
        })}

      <PathTraceMapEvents
        points={boundary}
        isClosed={isClosed}
        onAddPoint={onAddPoint}
        onCloseArea={onCloseArea}
      />
    </>
  );
}

interface AreaMapFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialArea: MasterArea | null;
  areas: MasterArea[];
  onSubmit: (input: MasterAreaFormInput) => Promise<MasterArea | null>;
}

export function AreaMapFormModal({
  isOpen,
  onClose,
  initialArea,
  areas,
  onSubmit,
}: AreaMapFormModalProps) {
  const [form, setForm] = useState<MasterAreaFormInput>(createEmptyForm);
  const [isPolygonClosed, setIsPolygonClosed] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    if (initialArea) {
      const boundary = normalizeBoundary(initialArea.boundary ?? []);
      const centroid = getPolygonCentroid(boundary);
      setForm({
        areaCode: initialArea.areaCode,
        areaName: initialArea.areaName,
        location: initialArea.location,
        latitude: centroid?.lat ?? initialArea.latitude ?? null,
        longitude: centroid?.lng ?? initialArea.longitude ?? null,
        description: initialArea.description ?? '',
        boundary,
        k3RepName: initialArea.k3RepName,
        k3RepNik: initialArea.k3RepNik,
        k3RepEmail: initialArea.k3RepEmail,
        status: initialArea.status,
      });
      setIsPolygonClosed(boundary.length >= 3);
    } else {
      setForm(createEmptyForm());
      setIsPolygonClosed(false);
    }

    setError(null);
  }, [initialArea, isOpen]);

  const boundary = form.boundary ?? [];
  const initialBoundary = normalizeBoundary(initialArea?.boundary ?? []);
  const initialCentroid = getPolygonCentroid(initialBoundary);
  const initialCenter: [number, number] =
    initialCentroid
      ? [initialCentroid.lat, initialCentroid.lng]
      : initialArea?.latitude != null && initialArea.longitude != null
      ? [initialArea.latitude, initialArea.longitude]
      : DEFAULT_CENTER;

  const updateCentroidFromBoundary = (
    nextBoundary: MasterAreaBoundaryPoint[]
  ) => {
    const centroid = getPolygonCentroid(nextBoundary);
    setForm((previous) => ({
      ...previous,
      boundary: nextBoundary,
      latitude: centroid?.lat ?? previous.latitude,
      longitude: centroid?.lng ?? previous.longitude,
    }));
    setError(null);
  };

  const handleAddPoint = (point: MasterAreaBoundaryPoint) => {
    setForm((previous) => ({
      ...previous,
      boundary: [...(previous.boundary ?? []), point],
    }));
    setError(null);
  };

  const handleCloseArea = () => {
    const normalized = normalizeBoundary(boundary);
    if (normalized.length < 3) {
      setError('Tambahkan minimal tiga titik sebelum menutup area.');
      return;
    }

    setIsPolygonClosed(true);
    updateCentroidFromBoundary(normalized);
  };

  const handleUndoPoint = () => {
    if (isPolygonClosed || boundary.length === 0) return;
    setForm((previous) => ({
      ...previous,
      boundary: (previous.boundary ?? []).slice(0, -1),
    }));
    setError(null);
  };

  const handleResetPolygon = () => {
    setForm((previous) => ({
      ...previous,
      boundary: [],
      latitude: null,
      longitude: null,
    }));
    setIsPolygonClosed(false);
    setError(null);
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (isSubmitting) return;

    if (!isPolygonClosed || boundary.length < 3) {
      setError('Gambar dan tutup polygon area terlebih dahulu.');
      return;
    }

    const centroid = getPolygonCentroid(boundary);
    if (!centroid) {
      setError('Polygon tidak valid. Tambahkan titik batas yang berbeda.');
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const saved = await onSubmit({
        ...form,
        boundary,
        latitude: centroid.lat,
        longitude: centroid.lng,
      });
      if (saved) onClose();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={initialArea ? `Edit Area — ${initialArea.areaName}` : 'Tambah Area Peta'}
      subtitle="Trace batas area mengikuti citra satelit. Titik pusat dihitung otomatis dari polygon."
      size="xl"
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            label="Kode Area"
            placeholder="cth: GGF-PLANT-CORE"
            value={form.areaCode}
            onChange={(event) =>
              setForm({ ...form, areaCode: event.target.value.toUpperCase() })
            }
            required
          />
          <Select
            label="Status Area"
            value={form.status}
            onChange={(event) =>
              setForm({
                ...form,
                status: event.target.value as 'ACTIVE' | 'INACTIVE',
              })
            }
            options={[
              { value: 'ACTIVE', label: 'Aktif' },
              { value: 'INACTIVE', label: 'Non-Aktif' },
            ]}
          />
          <Input
            label="Nama Area"
            placeholder="cth: Plant Pengalengan / Factory Core"
            value={form.areaName}
            onChange={(event) =>
              setForm({ ...form, areaName: event.target.value })
            }
            required
          />
          <Input
            label="Lokasi Detail"
            placeholder="cth: Kawasan Produksi Utama, Terbanggi Besar"
            value={form.location}
            onChange={(event) =>
              setForm({ ...form, location: event.target.value })
            }
            required
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="area-description"
            className="block text-sm font-medium text-text-heading"
          >
            Deskripsi Area
          </label>
          <textarea
            id="area-description"
            rows={3}
            value={form.description}
            onChange={(event) =>
              setForm({ ...form, description: event.target.value })
            }
            placeholder="Deskripsi singkat area, proses kerja, atau potensi bahaya."
            className="w-full rounded-lg border border-border-input bg-white px-4 py-3 text-sm text-text-heading placeholder:text-text-muted transition-all duration-150 focus:border-brand-primary focus:outline-none focus:ring-[3px] focus:ring-brand-primary/10"
          />
        </div>

        <div className="space-y-3 rounded-xl border border-border-input bg-slate-50/70 p-4">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
            <div>
              <p className="inline-flex items-center gap-1.5 text-sm font-semibold text-text-heading">
                <MapPin className="h-4 w-4 text-brand-primary" />
                Gambar Batas Area
              </p>
              <p className="mt-1 max-w-xl text-xs leading-relaxed text-text-muted">
                Klik titik-titik batas mengikuti citra. Tutup dengan klik titik
                awal, double-click, atau tombol “Tutup Area”. Area lain tampil
                sebagai referensi putus-putus.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {!isPolygonClosed && boundary.length >= 3 && (
                <Button
                  type="button"
                  size="sm"
                  onClick={handleCloseArea}
                  className="h-9"
                >
                  <Check className="h-3.5 w-3.5" />
                  Tutup Area
                </Button>
              )}
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={isPolygonClosed || boundary.length === 0}
                onClick={handleUndoPoint}
                className="h-9"
              >
                <Undo2 className="h-3.5 w-3.5" />
                Undo Titik
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={boundary.length === 0}
                onClick={handleResetPolygon}
                className="h-9"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset Polygon
              </Button>
            </div>
          </div>

          <div className="relative isolate z-0 h-[340px] overflow-hidden rounded-xl border border-border-input">
            <MapContainer
              center={initialCenter}
              zoom={DEFAULT_ZOOM}
              scrollWheelZoom
              doubleClickZoom={false}
              className="h-full w-full"
            >
              <TileLayer
                attribution="Tiles &copy; Esri &mdash; Source: Esri, Maxar, Earthstar Geographics"
                url={SATELLITE_URL}
              />
              <AreaPathTraceMap
                areas={areas}
                currentAreaId={initialArea?.id ?? null}
                areaName={form.areaName}
                boundary={boundary}
                isClosed={isPolygonClosed}
                onAddPoint={handleAddPoint}
                onCloseArea={handleCloseArea}
                onEditBoundary={updateCentroidFromBoundary}
              />
            </MapContainer>
            <div className="pointer-events-none absolute bottom-2 left-2 z-[400] rounded-md bg-white/95 px-2 py-1 text-[10px] font-medium text-slate-600 shadow">
              {isPolygonClosed
                ? `Polygon tertutup • ${boundary.length} titik`
                : boundary.length > 0
                ? `${boundary.length} titik • klik peta untuk melanjutkan path`
                : 'Klik peta untuk mulai menggambar batas'}
            </div>
            <div className="pointer-events-none absolute bottom-2 right-2 z-[400] rounded-md bg-white/95 px-2 py-1 text-[10px] text-slate-600 shadow">
              <span className="mr-2 inline-flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-slate-400" />
                Area lain
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-emerald-600" />
                Area aktif
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Input
              label="Latitude Centroid"
              type="number"
              step="any"
              value={form.latitude ?? ''}
              readOnly
              required
              helperText="Dihitung otomatis dari polygon."
              className="h-10 text-xs"
            />
            <Input
              label="Longitude Centroid"
              type="number"
              step="any"
              value={form.longitude ?? ''}
              readOnly
              required
              helperText="Dihitung otomatis dari polygon."
              className="h-10 text-xs"
            />
          </div>
        </div>

        <div className="space-y-4 border-t border-border-input pt-5">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-brand-primary">
              PIC K3 Rep Area
            </p>
            <p className="mt-0.5 text-xs text-text-muted">
              Data ini menjaga kompatibilitas area dengan workflow K3 Rep.
            </p>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Input
              label="Nama K3 Rep"
              value={form.k3RepName}
              onChange={(event) =>
                setForm({ ...form, k3RepName: event.target.value })
              }
              required
            />
            <Input
              label="NIK K3 Rep"
              value={form.k3RepNik}
              onChange={(event) =>
                setForm({ ...form, k3RepNik: event.target.value })
              }
              required
            />
            <Input
              label="Email K3 Rep"
              type="email"
              value={form.k3RepEmail}
              onChange={(event) =>
                setForm({ ...form, k3RepEmail: event.target.value })
              }
              required
            />
          </div>
        </div>

        {error && (
          <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
            {error}
          </p>
        )}

        <div className="flex items-center justify-end gap-3 border-t border-border-input pt-4">
          <Button type="button" variant="outline" onClick={onClose}>
            Batal
          </Button>
          <Button
            type="submit"
            disabled={isSubmitting || !isPolygonClosed || boundary.length < 3}
          >
            {isSubmitting ? 'Menyimpan...' : 'Simpan Area'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
