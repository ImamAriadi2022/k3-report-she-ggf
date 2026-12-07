import { Link } from 'react-router-dom';
import { Eye } from 'lucide-react';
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
import type { Incident, IncidentType } from '../types';

interface IncidentListTableProps {
  incidents: Incident[];
}

const TYPE_LABEL: Record<IncidentType, { label: string; variant: 'warning' | 'info' | 'purple' }> = {
  KORBAN: { label: 'Korban', variant: 'warning' },
  UNIT: { label: 'Unit Doang', variant: 'info' },
  KORBAN_DAN_UNIT: { label: 'Korban & Unit', variant: 'purple' },
};

export function IncidentListTable({ incidents }: IncidentListTableProps) {
  if (incidents.length === 0) {
    return (
      <div className="py-12 text-center text-sm text-text-muted">
        Belum ada laporan insiden yang sesuai filter.
      </div>
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Kode Insiden</TableHead>
          <TableHead>Tanggal</TableHead>
          <TableHead>Tipe</TableHead>
          <TableHead>Area &amp; PIC K3 Rep</TableHead>
          <TableHead>Pelapor</TableHead>
          <TableHead>Status</TableHead>
          <TableHead className="text-right">Aksi</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {incidents.map((inc) => {
          const typeMeta = TYPE_LABEL[inc.incidentType];
          return (
            <TableRow key={inc.id}>
              <TableCell className="font-mono text-xs font-bold text-brand-primary">
                {inc.incidentCode}
              </TableCell>
              <TableCell className="text-xs text-text-muted whitespace-nowrap">
                {inc.incidentDate}
              </TableCell>
              <TableCell>
                <Badge variant={typeMeta.variant}>{typeMeta.label}</Badge>
              </TableCell>
              <TableCell>
                <div className="font-semibold text-text-heading">{inc.areaName}</div>
                <div className="text-xs text-text-muted">PIC: {inc.picName}</div>
              </TableCell>
              <TableCell>
                <div className="text-sm font-medium text-text-heading">{inc.reporterName}</div>
                <div className="text-xs text-text-muted">{inc.reporterNik}</div>
              </TableCell>
              <TableCell>
                <Badge variant={inc.status === 'APPROVED' ? 'primary' : 'warning'}>
                  {inc.status === 'APPROVED' ? 'APPROVED' : 'PENDING APPROVAL'}
                </Badge>
              </TableCell>
              <TableCell className="text-right">
                <Link to={`/incident/${inc.id}`}>
                  <Button size="sm" variant="outline">
                    <Eye className="h-3.5 w-3.5" />
                    Detail
                  </Button>
                </Link>
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}
