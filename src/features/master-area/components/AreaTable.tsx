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
import type { K3RepGroup } from '../types';

interface AreaTableProps {
  groups: K3RepGroup[];
  onEdit: (group: K3RepGroup) => void;
  onDelete: (group: K3RepGroup) => void;
}

export function AreaTable({ groups, onEdit, onDelete }: AreaTableProps) {
  if (groups.length === 0) {
    return (
      <div className="py-12 text-center text-sm text-text-muted">
        Belum ada data Master Area &amp; K3 Rep. Klik tombol tambah untuk membuat pemetaan baru.
      </div>
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>K3 Rep (PIC Area)</TableHead>
          <TableHead>Kontak &amp; NIK</TableHead>
          <TableHead>Area Pabrik yang Dikelola (Min. 1)</TableHead>
          <TableHead>Status</TableHead>
          <TableHead className="text-right">Aksi</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {groups.map((group) => (
          <TableRow key={group.k3RepNik}>
            <TableCell>
              <div className="flex items-center gap-2 font-semibold text-text-heading">
                <UserCheck className="h-4 w-4 text-brand-primary shrink-0" />
                <span>{group.k3RepName}</span>
              </div>
              <div className="mt-1">
                <Badge variant={group.areas.length > 1 ? 'info' : 'default'}>
                  {group.areas.length} Area
                </Badge>
              </div>
            </TableCell>
            <TableCell>
              <div className="text-xs font-semibold text-text-heading">
                {group.k3RepNik}
              </div>
              <div className="text-xs text-text-muted">{group.k3RepEmail}</div>
            </TableCell>
            <TableCell>
              <div className="space-y-2">
                {group.areas.map((area) => (
                  <div
                    key={area.id}
                    className="flex flex-col sm:flex-row sm:items-center gap-1.5 rounded-lg border border-border-input bg-slate-50/70 px-3 py-1.5"
                  >
                    <span className="font-mono text-[11px] font-bold text-brand-primary shrink-0">
                      {area.areaCode}
                    </span>
                    <span className="text-xs font-semibold text-text-heading">
                      {area.areaName}
                    </span>
                    <span className="text-[11px] text-text-muted flex items-center gap-1">
                      <MapPin className="h-3 w-3 shrink-0" />
                      {area.location}
                    </span>
                  </div>
                ))}
              </div>
            </TableCell>
            <TableCell>
              <Badge variant={group.status === 'ACTIVE' ? 'primary' : 'default'}>
                {group.status === 'ACTIVE' ? 'Aktif' : 'Non-Aktif'}
              </Badge>
            </TableCell>
            <TableCell className="text-right">
              <div className="inline-flex items-center gap-1.5">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => onEdit(group)}
                  aria-label={`Edit ${group.k3RepName}`}
                >
                  <Edit2 className="h-3.5 w-3.5" />
                  Edit / Kelola Area
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  className="text-red-600 hover:bg-red-50 hover:text-red-700"
                  onClick={() => onDelete(group)}
                  aria-label={`Hapus ${group.k3RepName}`}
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
