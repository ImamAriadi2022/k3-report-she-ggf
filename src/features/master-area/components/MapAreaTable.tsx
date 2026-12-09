import { Edit2, MapPin, Trash2 } from 'lucide-react';
import {
  Badge,
  Button,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui';
import type { MasterArea } from '../types';

interface MapAreaTableProps {
  areas: MasterArea[];
  onEdit: (area: MasterArea) => void;
  onDelete: (area: MasterArea) => void;
}

function formatCoordinate(value?: number | null) {
  return value == null ? '—' : value.toFixed(6);
}

export function MapAreaTable({ areas, onEdit, onDelete }: MapAreaTableProps) {
  if (areas.length === 0) {
    return (
      <div className="py-12 text-center text-sm text-text-muted">
        Belum ada area peta. Tambahkan area pertama untuk mulai memetakan
        hotspot insiden.
      </div>
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Area</TableHead>
          <TableHead>Koordinat</TableHead>
          <TableHead>PIC K3 Rep</TableHead>
          <TableHead>Status</TableHead>
          <TableHead className="text-right">Aksi</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {areas.map((area) => (
          <TableRow key={area.id}>
            <TableCell>
              <div className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-primary" />
                <div className="min-w-0">
                  <p className="font-semibold text-text-heading">
                    {area.areaName}
                  </p>
                  <p className="font-mono text-[11px] font-bold text-brand-primary">
                    {area.areaCode}
                  </p>
                  <p className="mt-0.5 text-xs text-text-muted">
                    {area.location}
                  </p>
                  {area.description && (
                    <p className="mt-1 line-clamp-2 max-w-md text-xs text-text-muted">
                      {area.description}
                    </p>
                  )}
                </div>
              </div>
            </TableCell>
            <TableCell>
              {area.latitude != null && area.longitude != null ? (
                <div className="space-y-0.5 font-mono text-xs text-text-heading">
                  <p>Lat {formatCoordinate(area.latitude)}</p>
                  <p>Lng {formatCoordinate(area.longitude)}</p>
                  <Badge variant="info" className="mt-1">
                    {(area.boundary?.length ?? 0) > 0
                      ? `${area.boundary?.length} titik batas`
                      : 'Tanpa batas'}
                  </Badge>
                </div>
              ) : (
                <Badge variant="warning">Belum dipetakan</Badge>
              )}
            </TableCell>
            <TableCell>
              <p className="text-xs font-semibold text-text-heading">
                {area.k3RepName}
              </p>
              <p className="text-xs text-text-muted">{area.k3RepNik}</p>
              <p className="text-xs text-text-muted">{area.k3RepEmail}</p>
            </TableCell>
            <TableCell>
              <Badge
                variant={area.status === 'ACTIVE' ? 'primary' : 'default'}
              >
                {area.status === 'ACTIVE' ? 'Aktif' : 'Non-Aktif'}
              </Badge>
            </TableCell>
            <TableCell className="text-right">
              <div className="inline-flex items-center gap-1.5">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => onEdit(area)}
                  aria-label={`Edit ${area.areaName}`}
                  className="h-9 w-9 p-0"
                >
                  <Edit2 className="h-3.5 w-3.5" />
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="h-9 w-9 p-0 text-red-600 hover:border-red-200 hover:bg-red-50 hover:text-red-700"
                  onClick={() => onDelete(area)}
                  aria-label={`Hapus ${area.areaName}`}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
