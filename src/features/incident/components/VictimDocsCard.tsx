import React, { useState } from 'react';
import {
  Clock,
  CreditCard,
  FileCheck,
  IdCard,
  MapPin,
  Save,
  Upload,
} from 'lucide-react';
import { Badge, Button, Card, CardContent, CardHeader, CardTitle, Input } from '@/components/ui';
import type { VictimDocuments } from '../types';

interface VictimDocsCardProps {
  docs: VictimDocuments;
  canEdit: boolean;
  onSaveDocs: (
    mapsLocation: string,
    policeReportFileName?: string
  ) => Promise<unknown> | void;
}

export function VictimDocsCard({ docs, canEdit, onSaveDocs }: VictimDocsCardProps) {
  const [mapsLocation, setMapsLocation] = useState(docs.mapsLocation);
  const [policeFile, setPoliceFile] = useState(docs.policeReportFileName || '');
  const [isSaving, setIsSaving] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setPoliceFile(file.name);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSaving) return;

    setIsSaving(true);

    try {
      await onSaveDocs(mapsLocation, policeFile);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Card>
      <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <CardTitle className="flex items-center gap-2">
            <IdCard className="h-5 w-5 text-brand-primary" />
            Dokumen Korban
          </CardTitle>
          <p className="text-xs text-text-muted mt-0.5">
            Data identitas, penggajian, dan kehadiran dari sistem HR.
          </p>
        </div>
        <Badge variant="info">Data HR</Badge>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Read-Only HR Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* KTP Korban */}
          <div className="rounded-xl border border-border-input bg-slate-50/70 p-4 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-text-heading flex items-center gap-1.5">
                <IdCard className="h-4 w-4 text-brand-primary" />
                KTP Korban
              </span>
              <Badge variant="default">Read-Only</Badge>
            </div>
            <div className="text-xs space-y-1">
              <p className="font-bold text-text-heading">{docs.ktpKorban.fullName}</p>
              <p className="text-text-muted">NIK: {docs.ktpKorban.nik}</p>
              <p className="text-text-muted">No. KTP: {docs.ktpKorban.ktpNumber}</p>
              <p className="text-text-muted line-clamp-2">{docs.ktpKorban.address}</p>
            </div>
            <p className="text-[10px] font-semibold text-brand-primary pt-1">
              Sumber: {docs.ktpKorban.source}
            </p>
          </div>

          {/* KTP Saksi */}
          <div className="rounded-xl border border-border-input bg-slate-50/70 p-4 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-text-heading flex items-center gap-1.5">
                <IdCard className="h-4 w-4 text-sky-600" />
                KTP Saksi
              </span>
              <Badge variant="default">Read-Only</Badge>
            </div>
            <div className="text-xs space-y-1">
              <p className="font-bold text-text-heading">{docs.ktpSaksi.fullName}</p>
              <p className="text-text-muted">NIK: {docs.ktpSaksi.nik}</p>
              <p className="text-text-muted">No. KTP: {docs.ktpSaksi.ktpNumber}</p>
              <p className="text-text-muted">Dept: {docs.ktpSaksi.department}</p>
            </div>
            <p className="text-[10px] font-semibold text-sky-700 pt-1">
              Sumber: {docs.ktpSaksi.source}
            </p>
          </div>

          {/* Slip Gaji */}
          <div className="rounded-xl border border-border-input bg-slate-50/70 p-4 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-text-heading flex items-center gap-1.5">
                <CreditCard className="h-4 w-4 text-purple-600" />
                Slip Gaji &amp; BPJS
              </span>
              <Badge variant="default">Read-Only</Badge>
            </div>
            <div className="text-xs space-y-1">
              <p className="font-bold text-text-heading">{docs.slipGaji.employeeName}</p>
              <p className="text-text-muted">Periode: {docs.slipGaji.period}</p>
              <p className="text-text-muted">BPJS TK: {docs.slipGaji.bpjsTkNumber}</p>
              <p className="text-text-muted">{docs.slipGaji.baseSalaryLabel}</p>
            </div>
            <p className="text-[10px] font-semibold text-purple-700 pt-1">
              Sumber: {docs.slipGaji.source}
            </p>
          </div>
        </div>

        {/* Absensi 3 Hari Terakhir (Fromsys & Genesys) */}
        <div className="rounded-xl border border-border-input overflow-hidden">
          <div className="bg-slate-50 px-4 py-2.5 border-b border-border-input flex items-center justify-between">
            <span className="text-xs font-bold text-text-heading flex items-center gap-1.5">
              <Clock className="h-4 w-4 text-brand-primary" />
              Absensi 3 Hari Terakhir (Fromsys &amp; Genesys)
            </span>
          </div>
          <div className="divide-y divide-border-input">
            {docs.absensi3Hari.map((row) => (
              <div
                key={row.date}
                className="grid grid-cols-1 sm:grid-cols-4 gap-2 px-4 py-2.5 text-xs bg-white"
              >
                <span className="font-semibold text-text-heading">{row.date}</span>
                <span className="text-text-muted">Fromsys: {row.fromsysShift}</span>
                <span className="text-brand-primary font-medium">{row.fromsysStatus}</span>
                <span className="text-text-heading">
                  Genesys: {row.genesysCheckIn} – {row.genesysCheckOut}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Maps Kejadian & Upload Dummy Surat Kepolisian */}
        <form onSubmit={handleSave} className="border-t border-border-input pt-5 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Maps Kejadian (Koordinat / Titik Lokasi)"
              value={mapsLocation}
              onChange={(e) => setMapsLocation(e.target.value)}
              disabled={!canEdit}
              placeholder="-4.812451, 105.214820"
            />

            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-text-heading">
                Surat Kepolisian (Lampiran Opsional)
              </label>
              <div className="flex items-center gap-3 h-12 rounded-lg border border-border-input bg-white px-3">
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-slate-100 px-3 py-1.5 text-xs font-semibold text-text-heading hover:bg-slate-200 transition-colors">
                  <Upload className="h-3.5 w-3.5" />
                  Pilih File
                  <input
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png"
                    onChange={handleFileChange}
                    disabled={!canEdit}
                    className="hidden"
                  />
                </label>
                <span className="text-xs text-text-muted truncate flex items-center gap-1">
                  {policeFile ? (
                    <>
                      <FileCheck className="h-3.5 w-3.5 text-brand-primary shrink-0" />
                      {policeFile}
                    </>
                  ) : (
                    'Belum ada file diunggah'
                  )}
                </span>
              </div>
            </div>
          </div>

          {canEdit && (
            <div className="flex items-center justify-between">
              <p className="text-xs text-text-muted flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5 text-brand-primary" />
                Lengkapi lokasi kejadian dan surat kepolisian jika diperlukan.
              </p>
              <Button
                type="submit"
                size="sm"
                variant="outline"
                disabled={isSaving}
              >
                <Save className="h-3.5 w-3.5" />
                {isSaving ? 'Menyimpan...' : 'Simpan Dokumen'}
              </Button>
            </div>
          )}
        </form>
      </CardContent>
    </Card>
  );
}
