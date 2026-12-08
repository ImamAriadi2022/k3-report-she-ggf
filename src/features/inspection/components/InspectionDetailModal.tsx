import { ClipboardPlus } from 'lucide-react';
import {
  Badge,
  Button,
  Modal,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui';
import {
  INSPECTION_CATEGORY_META,
  type ChecklistAnswer,
  type InspectionReport,
} from '../types';

interface InspectionDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  report: InspectionReport | null;
  canCreateCapa: boolean;
  onCreateCapa: (report: InspectionReport) => void;
}

const ANSWER_BADGE: Record<
  ChecklistAnswer,
  { label: string; variant: 'primary' | 'danger' | 'default' }
> = {
  AMAN: { label: 'Aman', variant: 'primary' },
  TIDAK_AMAN: { label: 'Tidak Aman', variant: 'danger' },
  NA: { label: 'N/A', variant: 'default' },
};

export function InspectionDetailModal({
  isOpen,
  onClose,
  report,
  canCreateCapa,
  onCreateCapa,
}: InspectionDetailModalProps) {
  if (!report) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`${report.inspectionCode} — ${INSPECTION_CATEGORY_META[report.category].label}`}
      subtitle={`${report.areaName} • ${report.inspectionDate} • Inspektor: ${report.inspectorName}`}
      size="xl"
    >
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border-input bg-slate-50 p-4">
          <div className="text-sm">
            <p className="text-xs text-text-muted">Ringkasan Catatan</p>
            <p className="font-medium text-text-heading mt-0.5">
              {report.summaryNotes || '-'}
            </p>
          </div>
          <Badge
            variant={
              report.status === 'SELESAI' ? 'primary' : 'warning'
            }
          >
            {report.status === 'SELESAI' ? 'Aman' : 'Perlu Tindak Lanjut'}
          </Badge>
        </div>

        <div className="rounded-xl border border-border-input overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>No</TableHead>
                <TableHead>Poin Pengecekan</TableHead>
                <TableHead>Hasil</TableHead>
                <TableHead>Temuan / Catatan</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {report.items.map((item, idx) => {
                const badge = ANSWER_BADGE[item.answer];
                return (
                  <TableRow key={item.id}>
                    <TableCell className="text-xs text-text-muted">
                      {idx + 1}
                    </TableCell>
                    <TableCell className="text-sm text-text-heading">
                      {item.question}
                    </TableCell>
                    <TableCell>
                      <Badge variant={badge.variant}>{badge.label}</Badge>
                    </TableCell>
                    <TableCell className="text-xs text-text-muted">
                      {item.notes || '-'}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>

        <div className="flex items-center justify-end gap-3 pt-2 border-t border-border-input">
          <Button variant="outline" onClick={onClose}>
            Tutup
          </Button>
          {report.status === 'PERLU_TINDAK_LANJUT' && canCreateCapa && (
            <Button
              onClick={() => {
                onClose();
                onCreateCapa(report);
              }}
            >
              <ClipboardPlus className="h-4 w-4" />
              Buat CAPA
            </Button>
          )}
        </div>
      </div>
    </Modal>
  );
}
