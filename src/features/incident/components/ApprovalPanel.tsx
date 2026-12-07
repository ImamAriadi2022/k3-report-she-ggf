import React, { useState } from 'react';
import { CheckCircle2, ShieldCheck } from 'lucide-react';
import { Badge, Button, Card, CardContent, CardHeader, CardTitle, Select } from '@/components/ui';
import { CAUSE_TYPES } from '@/mocks/seedData';
import type { Incident, IncidentType } from '../types';

interface ApprovalPanelProps {
  incident: Incident;
  canApprove: boolean;
  approverName: string;
  onApprove: (payload: {
    incidentType: IncidentType;
    causeType: string;
    causeNotes: string;
    approverName: string;
  }) => void;
}

export function ApprovalPanel({
  incident,
  canApprove,
  approverName,
  onApprove,
}: ApprovalPanelProps) {
  const [validatedType, setValidatedType] = useState<IncidentType>(incident.incidentType);
  const [causeType, setCauseType] = useState(incident.causeType || CAUSE_TYPES[0]);
  const [causeNotes, setCauseNotes] = useState(incident.causeNotes || '');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onApprove({
      incidentType: validatedType,
      causeType,
      causeNotes,
      approverName,
    });
  };

  if (incident.status === 'APPROVED') {
    return (
      <Card className="border-emerald-200 bg-emerald-50/30">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-brand-primary">
            <CheckCircle2 className="h-5 w-5" />
            Hasil Validasi &amp; Approval K3
          </CardTitle>
          <Badge variant="primary">APPROVED</Badge>
        </CardHeader>
        <CardContent className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
          <div>
            <p className="text-xs text-text-muted">Jenis Penyebab</p>
            <p className="font-semibold text-text-heading mt-0.5">{incident.causeType}</p>
          </div>
          <div>
            <p className="text-xs text-text-muted">Disetujui Oleh</p>
            <p className="font-semibold text-text-heading mt-0.5">{incident.approvedBy}</p>
          </div>
          <div>
            <p className="text-xs text-text-muted">Catatan Investigasi</p>
            <p className="text-text-heading mt-0.5">{incident.causeNotes || '-'}</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-amber-200">
      <CardHeader className="bg-amber-50/50 flex flex-row items-center justify-between">
        <CardTitle className="flex items-center gap-2 text-amber-900">
          <ShieldCheck className="h-5 w-5 text-amber-600" />
          Panel Approval &amp; Validasi Jenis Penyebab (K3 Rep / K3 Super)
        </CardTitle>
        <Badge variant="warning">PENDING APPROVAL</Badge>
      </CardHeader>
      <CardContent>
        {!canApprove ? (
          <p className="text-sm text-text-muted">
            Laporan ini sedang menunggu validasi dan persetujuan dari <strong>K3 Rep ({incident.picName})</strong> atau <strong>K3 Super</strong>.
          </p>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Select
                label="Validasi Tipe Insiden"
                value={validatedType}
                onChange={(e) => setValidatedType(e.target.value as IncidentType)}
                options={[
                  { value: 'KORBAN', label: 'Melibatkan Korban' },
                  { value: 'UNIT', label: 'Unit Doang' },
                  { value: 'KORBAN_DAN_UNIT', label: 'Korban & Unit' },
                ]}
              />
              <Select
                label="Jenis Penyebab Insiden"
                value={causeType}
                onChange={(e) => setCauseType(e.target.value)}
                options={CAUSE_TYPES.map((c) => ({ value: c, label: c }))}
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-text-heading">
                Catatan Analisis Penyebab
              </label>
              <textarea
                rows={3}
                value={causeNotes}
                onChange={(e) => setCauseNotes(e.target.value)}
                placeholder="Tuliskan temuan akar masalah (root cause) sebelum menyetujui laporan..."
                required
                className="w-full rounded-lg border border-border-input bg-white px-4 py-3 text-sm text-text-heading placeholder:text-text-muted focus:border-brand-primary focus:outline-none focus:ring-[3px] focus:ring-brand-primary/10"
              />
            </div>

            <div className="flex justify-end">
              <Button type="submit">
                <CheckCircle2 className="h-4 w-4" />
                Validasi &amp; Approve Insiden
              </Button>
            </div>
          </form>
        )}
      </CardContent>
    </Card>
  );
}
