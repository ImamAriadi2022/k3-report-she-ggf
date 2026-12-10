import { MapPin } from 'lucide-react';
import { CircleMarker, MapContainer, Popup, TileLayer } from 'react-leaflet';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui';
import { resolveFileUrl } from '@/lib/api';
import type { Incident } from '../types';

const SATELLITE_URL =
  'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}';

type Coordinates = [number, number];

function isValidCoordinates(latitude: number, longitude: number): boolean {
  return (
    Number.isFinite(latitude) &&
    Number.isFinite(longitude) &&
    latitude >= -90 &&
    latitude <= 90 &&
    longitude >= -180 &&
    longitude <= 180
  );
}

function parseCoordinates(location?: string): Coordinates | null {
  if (!location) return null;

  const match = location.match(/(-?\d+(?:\.\d+)?)\s*[,;]\s*(-?\d+(?:\.\d+)?)/);
  if (!match) return null;

  const latitude = Number(match[1]);
  const longitude = Number(match[2]);

  return isValidCoordinates(latitude, longitude)
    ? [latitude, longitude]
    : null;
}

export function IncidentLocationMap({ incident }: { incident: Incident }) {
  const documentCoordinates = parseCoordinates(
    incident.victimDocs?.mapsLocation
  );
  const incidentCoordinates =
    incident.latitude != null &&
    incident.longitude != null &&
    isValidCoordinates(incident.latitude, incident.longitude)
      ? [incident.latitude, incident.longitude] as Coordinates
      : null;
  const areaCoordinates =
    incident.areaLatitude != null && incident.areaLongitude != null &&
    isValidCoordinates(incident.areaLatitude, incident.areaLongitude)
      ? [incident.areaLatitude, incident.areaLongitude] as Coordinates
      : null;
  const coordinates =
    incidentCoordinates ?? documentCoordinates ?? areaCoordinates;
  const locationDescription = incidentCoordinates
    ? 'Koordinat titik kejadian'
    : documentCoordinates
      ? 'Koordinat dari dokumentasi kejadian'
      : 'Titik pusat area insiden (perkiraan)';
  const previewDocument = incident.documents?.[0];
  const previewUrl = previewDocument
    ? resolveFileUrl(previewDocument.url) ?? previewDocument.url
    : null;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MapPin className="h-4 w-4 text-brand-primary" />
          Peta Lokasi Kejadian
        </CardTitle>
        <p className="text-xs text-text-muted">
          {incident.areaName}
          {incident.areaLocation ? ` • ${incident.areaLocation}` : ''}
        </p>
      </CardHeader>
      <CardContent>
        {coordinates ? (
          <div className="relative isolate z-0 h-[280px] w-full overflow-hidden rounded-xl border border-border-input sm:h-[360px]">
            <MapContainer
              key={incident.id}
              center={coordinates}
              zoom={incidentCoordinates ? 17 : 16}
              scrollWheelZoom
              className="h-full w-full"
            >
              <TileLayer
                attribution="Tiles &copy; Esri &mdash; Source: Esri, Maxar, Earthstar Geographics"
                url={SATELLITE_URL}
              />
              <CircleMarker
                center={coordinates}
                radius={10}
                pathOptions={{
                  color: '#ffffff',
                  fillColor: '#0D683F',
                  fillOpacity: 0.9,
                  weight: 3,
                }}
              >
                <Popup>
                  <div className="w-56 space-y-2">
                    <div>
                      <p className="font-semibold">{incident.incidentCode}</p>
                      <p>{incident.areaName}</p>
                    </div>
                    {previewDocument && previewUrl ? (
                      <img
                        src={previewUrl}
                        alt={`Dokumentasi ${incident.incidentCode}: ${previewDocument.fileName}`}
                        className="h-28 w-full rounded-md object-cover"
                      />
                    ) : (
                      <p className="rounded-md bg-slate-50 p-2 text-xs text-slate-500">
                        Belum ada foto dokumentasi untuk kejadian ini.
                      </p>
                    )}
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span>
                        {incident.documents?.length ?? 0} foto dokumentasi
                      </span>
                      <a
                        href="#incident-documentation"
                        className="font-semibold text-brand-primary hover:underline"
                      >
                        Lihat semua
                      </a>
                    </div>
                    <p className="text-[11px] text-slate-500">
                      {coordinates[0].toFixed(6)}, {coordinates[1].toFixed(6)}
                    </p>
                  </div>
                </Popup>
              </CircleMarker>
            </MapContainer>
            <div className="pointer-events-none absolute bottom-3 left-3 z-[400] rounded-lg bg-white/95 px-3 py-2 text-xs shadow">
              <p className="font-semibold text-text-heading">
                {locationDescription}
              </p>
              <p className="mt-0.5 text-text-muted">
                {coordinates[0].toFixed(6)}, {coordinates[1].toFixed(6)}
              </p>
            </div>
          </div>
        ) : (
          <div className="flex h-48 items-center justify-center rounded-xl border border-dashed border-border-input bg-slate-50 px-4 text-center text-sm text-text-muted">
            Koordinat peta untuk area ini belum tersedia.
          </div>
        )}
      </CardContent>
    </Card>
  );
}
