import React, { useEffect, useState } from 'react';
import { MapPin, MousePointerClick } from 'lucide-react';
import {
  CircleMarker,
  MapContainer,
  TileLayer,
  useMap,
  useMapEvents,
} from 'react-leaflet';
import { Button, Input, Modal, Select } from '@/components/ui';
import type { MasterArea, MasterAreaFormInput } from '../types';

const DEFAULT_CENTER: [number, number] = [-4.8186, 105.2203];
const DEFAULT_ZOOM = 16;

const SATELLITE_URL =
  'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}';

const LIGHT_URL =
  'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png';

function createEmptyForm(): MasterAreaFormInput {
  return {
    areaCode: '',
    areaName: '',
    location: '',
    latitude: null,
    longitude: null,
    description: '',
    k3RepName: '',
    k3RepNik: '',
    k3RepEmail: '',
    status: 'ACTIVE',
  };
}

function MapClickPicker({
  onPick,
}: {
  onPick: (latitude: number, longitude: number) => void;
}) {
  useMapEvents({
    click(event) {
      onPick(
        Number(event.latlng.lat.toFixed(7)),
        Number(event.latlng.lng.toFixed(7))
      );
    },
  });

  return null;
}

function MapFocus({
  latitude,
  longitude,
}: {
  latitude: number | null;
  longitude: number | null;
}) {
  const map = useMap();

  useEffect(() => {
    if (latitude == null || longitude == null) return;
    if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return;

    map.setView([latitude, longitude], Math.max(map.getZoom(), 16));
  }, [map, latitude, longitude]);

  return null;
}

interface AreaMapFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialArea: MasterArea | null;
  onSubmit: (input: MasterAreaFormInput) => Promise<MasterArea | null>;
}

export function AreaMapFormModal({
  isOpen,
  onClose,
  initialArea,
  onSubmit,
}: AreaMapFormModalProps) {
  const [form, setForm] = useState<MasterAreaFormInput>(createEmptyForm);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    if (initialArea) {
      setForm({
        areaCode: initialArea.areaCode,
        areaName: initialArea.areaName,
        location: initialArea.location,
        latitude: initialArea.latitude ?? null,
        longitude: initialArea.longitude ?? null,
        description: initialArea.description ?? '',
        k3RepName: initialArea.k3RepName,
        k3RepNik: initialArea.k3RepNik,
        k3RepEmail: initialArea.k3RepEmail,
        status: initialArea.status,
      });
    } else {
      setForm(createEmptyForm());
    }

    setError(null);
  }, [initialArea, isOpen]);

  const handlePickCoordinate = (latitude: number, longitude: number) => {
    setForm((prev) => ({ ...prev, latitude, longitude }));
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (isSubmitting) return;

    if (form.latitude == null || form.longitude == null) {
      setError('Klik peta untuk memilih titik koordinat area terlebih dahulu.');
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const saved = await onSubmit(form);
      if (saved) onClose();
    } finally {
      setIsSubmitting(false);
    }
  };

  const initialCenter: [number, number] =
    initialArea?.latitude != null && initialArea.longitude != null
      ? [initialArea.latitude, initialArea.longitude]
      : DEFAULT_CENTER;

  const markerPosition: [number, number] | null =
    form.latitude != null && form.longitude != null
      ? [form.latitude, form.longitude]
      : null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={initialArea ? `Edit Area — ${initialArea.areaName}` : 'Tambah Area Peta'}
      subtitle="Klik peta satelit untuk memilih latitude dan longitude area."
      size="xl"
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            label="Kode Area"
            placeholder="cth: GGF-PLANT-CORE"
            value={form.areaCode}
            onChange={(e) =>
              setForm({ ...form, areaCode: e.target.value.toUpperCase() })
            }
            required
          />
          <Select
            label="Status Area"
            value={form.status}
            onChange={(e) =>
              setForm({
                ...form,
                status: e.target.value as 'ACTIVE' | 'INACTIVE',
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
            onChange={(e) => setForm({ ...form, areaName: e.target.value })}
            required
          />
          <Input
            label="Lokasi Detail"
            placeholder="cth: Kawasan Produksi Utama, Terbanggi Besar"
            value={form.location}
            onChange={(e) => setForm({ ...form, location: e.target.value })}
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
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Deskripsi singkat area, proses kerja, atau potensi bahaya."
            className="w-full rounded-lg border border-border-input bg-white px-4 py-3 text-sm text-text-heading placeholder:text-text-muted transition-all duration-150 focus:border-brand-primary focus:outline-none focus:ring-[3px] focus:ring-brand-primary/10"
          />
        </div>

        <div className="space-y-3 rounded-xl border border-border-input bg-slate-50/70 p-4">
          <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="inline-flex items-center gap-1.5 text-sm font-semibold text-text-heading">
                <MapPin className="h-4 w-4 text-brand-primary" />
                Koordinat Area
              </p>
              <p className="mt-0.5 inline-flex items-center gap-1 text-xs text-text-muted">
                <MousePointerClick className="h-3.5 w-3.5" />
                Klik peta untuk memilih titik pusat area.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Input
                label="Latitude"
                type="number"
                step="any"
                value={form.latitude ?? ''}
                onChange={(e) =>
                  setForm({
                    ...form,
                    latitude: e.target.value === '' ? null : Number(e.target.value),
                  })
                }
                className="h-10 text-xs"
                required
              />
              <Input
                label="Longitude"
                type="number"
                step="any"
                value={form.longitude ?? ''}
                onChange={(e) =>
                  setForm({
                    ...form,
                    longitude: e.target.value === '' ? null : Number(e.target.value),
                  })
                }
                className="h-10 text-xs"
                required
              />
            </div>
          </div>

          <div className="relative isolate z-0 h-[280px] overflow-hidden rounded-xl border border-border-input">
            <MapContainer
              center={initialCenter}
              zoom={DEFAULT_ZOOM}
              scrollWheelZoom
              className="h-full w-full"
            >
              <TileLayer
                attribution="Tiles &copy; Esri &mdash; Source: Esri, Maxar, Earthstar Geographics"
                url={SATELLITE_URL}
              />
              <TileLayer
                attribution="&copy; OpenStreetMap contributors &copy; CARTO"
                url={LIGHT_URL}
                opacity={0}
              />
              <MapClickPicker onPick={handlePickCoordinate} />
              <MapFocus
                latitude={form.latitude}
                longitude={form.longitude}
              />
              {markerPosition && (
                <CircleMarker
                  center={markerPosition}
                  radius={12}
                  pathOptions={{
                    color: '#0D683F',
                    fillColor: '#0D683F',
                    fillOpacity: 0.35,
                    weight: 3,
                  }}
                />
              )}
            </MapContainer>
            <div className="pointer-events-none absolute bottom-2 left-2 z-[400] rounded-md bg-white/95 px-2 py-1 text-[10px] font-medium text-slate-600 shadow">
              {markerPosition
                ? `${markerPosition[0].toFixed(6)}, ${markerPosition[1].toFixed(6)}`
                : 'Belum ada koordinat dipilih'}
            </div>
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
              onChange={(e) => setForm({ ...form, k3RepName: e.target.value })}
              required
            />
            <Input
              label="NIK K3 Rep"
              value={form.k3RepNik}
              onChange={(e) => setForm({ ...form, k3RepNik: e.target.value })}
              required
            />
            <Input
              label="Email K3 Rep"
              type="email"
              value={form.k3RepEmail}
              onChange={(e) => setForm({ ...form, k3RepEmail: e.target.value })}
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
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Menyimpan...' : 'Simpan Area'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
