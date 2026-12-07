import { History } from 'lucide-react';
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
import type { CapaLog, CapaStatus } from '../types';

interface CapaLogTableProps {
  logs: CapaLog[];
}

function getStatusVariant(status: CapaStatus) {
  switch (status) {
    case 'OPEN':
      return 'info';
    case 'DELEGATED':
      return 'purple';
    case 'IN_PROGRESS':
      return 'warning';
    case 'NEED_VERIFICATION':
      return 'danger';
    case 'CLOSED':
      return 'primary';
  }
}

export function CapaLogTable({ logs }: CapaLogTableProps) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="flex items-center gap-2">
          <History className="h-5 w-5 text-brand-primary" />
          Audit Log Aktivitas CAPA (capa_logs)
        </CardTitle>
        <span className="text-xs text-text-muted">{logs.length} entri tercatat</span>
      </CardHeader>
      <CardContent className="p-0">
        {logs.length === 0 ? (
          <div className="py-10 text-center text-sm text-text-muted">
            Belum ada riwayat aktivitas CAPA.
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Waktu</TableHead>
                <TableHead>Kode CAPA</TableHead>
                <TableHead>Aktor</TableHead>
                <TableHead>Aksi</TableHead>
                <TableHead>Perubahan Status</TableHead>
                <TableHead>Catatan</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {logs.map((log) => (
                <TableRow key={log.id}>
                  <TableCell className="text-xs text-text-muted whitespace-nowrap">
                    {new Date(log.timestamp).toLocaleString('id-ID', {
                      dateStyle: 'medium',
                      timeStyle: 'short',
                    })}
                  </TableCell>
                  <TableCell className="font-mono text-xs font-bold text-brand-primary whitespace-nowrap">
                    {log.capaCode}
                  </TableCell>
                  <TableCell>
                    <div className="text-xs font-semibold text-text-heading">
                      {log.actorName}
                    </div>
                    <div className="text-[11px] text-text-muted">{log.actorRole}</div>
                  </TableCell>
                  <TableCell className="text-xs font-medium text-text-heading">
                    {log.action}
                  </TableCell>
                  <TableCell className="whitespace-nowrap">
                    <div className="flex items-center gap-1.5">
                      {log.fromStatus && (
                        <>
                          <Badge variant={getStatusVariant(log.fromStatus)}>
                            {log.fromStatus}
                          </Badge>
                          <span className="text-xs text-text-muted">&rarr;</span>
                        </>
                      )}
                      <Badge variant={getStatusVariant(log.toStatus)}>
                        {log.toStatus}
                      </Badge>
                    </div>
                  </TableCell>
                  <TableCell className="text-xs text-text-muted max-w-xs">
                    {log.notes || '-'}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
}
