import { Link } from 'react-router-dom';
import { ArrowUpRight, ShieldAlert } from 'lucide-react';
import {
  Badge,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui';
import {
  isCapaOverdue,
  type CapaAnalyticsRecord,
} from '../../mocks/capaAnalyticsData';

interface CapaOverdueTableProps {
  records: CapaAnalyticsRecord[];
}

function formatDate(value: string) {
  return new Date(`${value}T00:00:00`).toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function CapaOverdueTable({ records }: CapaOverdueTableProps) {
  const priorityRecords = records
    .filter((record) => isCapaOverdue(record) || record.hasRevision)
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate));

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>Tabel Prioritas / Overdue</CardTitle>
          <p className="mt-1 text-xs text-text-muted">
            CAPA yang melewati tenggat atau memerlukan revisi.
          </p>
        </div>
        <Badge variant={priorityRecords.length > 0 ? 'danger' : 'success'}>
          {priorityRecords.length} item
        </Badge>
      </CardHeader>
      <CardContent className="p-0">
        {priorityRecords.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-2 p-10 text-center">
            <ShieldAlert className="h-6 w-6 text-brand-primary" />
            <p className="text-sm font-semibold text-text-heading">
              Tidak ada CAPA overdue
            </p>
            <p className="text-xs text-text-muted">
              Semua CAPA pada filter ini masih dalam tenggat.
            </p>
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID CAPA</TableHead>
                <TableHead>Area</TableHead>
                <TableHead>PIC</TableHead>
                <TableHead>Tenggat</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {priorityRecords.map((record) => {
                const overdue = isCapaOverdue(record);
                return (
                  <TableRow key={record.id}>
                    <TableCell className="font-semibold">
                      {record.capaCode}
                    </TableCell>
                    <TableCell className="max-w-[220px]">
                      <p className="truncate">{record.areaName}</p>
                      <p className="text-xs text-text-muted">
                        {record.department}
                      </p>
                    </TableCell>
                    <TableCell>{record.picName}</TableCell>
                    <TableCell
                      className={
                        overdue
                          ? 'font-semibold text-red-600'
                          : 'text-text-heading'
                      }
                    >
                      {formatDate(record.dueDate)}
                    </TableCell>
                    <TableCell>
                      {overdue ? (
                        <Badge variant="danger">Overdue</Badge>
                      ) : (
                        <Badge variant="purple">Revisi</Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      <Link
                        to="/capa/kanban"
                        className="inline-flex items-center gap-1 text-xs font-semibold text-brand-primary hover:underline"
                      >
                        Board CAPA
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </Link>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
}
