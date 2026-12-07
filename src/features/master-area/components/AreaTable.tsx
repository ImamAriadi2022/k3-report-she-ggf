import { Edit2, MapPin, Trash2, UserCheck } from 'lucide-react';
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

interface AreaTableProps {
  areas: MasterArea[];
  onEdit: (area: MasterArea) => void;
  onDelete: (area: MasterArea) => void;
}

export function AreaTable({ areas, onEdit, onDelete }: AreaTableProps) {
  if (areas.length === 0) {
    return (
      <div className="py-12 text-center text-sm text-text-muted">
        Belum ada data Master Area & K3 Rep. Klik tombol tambah untuk membuat pemetaan baru.
      </div>
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Kode Area</TableHead>
          <TableHead>Nama Area Pabrik</TableHead>
          <TableHead>K3 Rep (PIC Area)</TableHead>
          <TableHead>Kontak & NIK</TableHead>
          <TableHead>Status</TableHead>
          <TableHead className="text-right">Aksi</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {areas.map((area) => (
          <TableRow key={area.id}>
            <TableCell className="font-mono text-xs font-bold text-brand-primary">
              {area.areaCode}
            </TableCell>
            <TableCell>
              <div className="font-semibold text-text-heading">{area.areaName}</div>
              <div className="mt-0.5 flex items-center gap-1 text-xs text-text-muted">
                <MapPin className="h-3 w-3" />
                {area.location}
              </div>
            </TableCell>
            <TableCell>
              <div className="flex items-center gap-2 font-medium text-text-heading">
                <UserCheck className="h-4 w-4 text-brand-primary" />
                {area.k3RepName}
              </div>
            </TableCell>
            <TableCell>
              <div className="text-xs font-medium text-text-heading">{area.k3RepNik}</div>
              <div className="text-xs text-text-muted">{area.k3RepEmail}</div>
            </TableCell>
            <TableCell>
              <Badge variant={area.status === 'ACTIVE' ? 'primary' : 'default'}>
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
                >
                  <Edit2 className="h-3.5 w-3.5" />
                  Edit
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  className="text-red-600 hover:bg-red-50 hover:text-red-700"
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
