import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, FilePlus2, Home } from 'lucide-react';
import { Badge, Button, Card, CardContent } from '@/components/ui';
import { DynamicIncidentForm, type Incident } from '@/features/incident';

export function GuestIncidentPage() {
  const [submittedIncident, setSubmittedIncident] = useState<Incident | null>(null);

  if (submittedIncident) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
        <Card className="border-emerald-200">
          <CardContent className="p-8 text-center space-y-5">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50 text-brand-primary">
              <CheckCircle2 className="h-9 w-9" />
            </div>

            <div>
              <Badge variant="primary">Laporan Terkirim</Badge>
              <h1 className="mt-3 text-2xl font-bold text-text-heading">
                Laporan Berhasil Dikirim
              </h1>
              <p className="mt-1.5 text-sm text-text-muted">
                Laporan Anda telah diterima dan diteruskan ke PIC area terkait.
              </p>
            </div>

            <div className="rounded-xl border border-border-input bg-slate-50 p-4 text-left text-sm space-y-2">
              <div className="flex justify-between gap-2">
                <span className="text-text-muted">Nomor Registrasi</span>
                <span className="font-mono font-bold text-brand-primary">
                  {submittedIncident.incidentCode}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-text-muted">Pelapor</span>
                <span className="font-semibold text-text-heading">
                  {submittedIncident.reporterName}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-text-muted">Area &amp; PIC</span>
                <span className="font-semibold text-text-heading">
                  {submittedIncident.areaName} ({submittedIncident.picName})
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-text-muted">Status</span>
                <Badge variant="warning">Menunggu Approval</Badge>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              <Button
                variant="outline"
                onClick={() => setSubmittedIncident(null)}
                className="w-full sm:w-auto"
              >
                <FilePlus2 className="h-4 w-4" />
                Buat Laporan Baru
              </Button>
              <Link to="/" className="w-full sm:w-auto">
                <Button className="w-full">
                  <Home className="h-4 w-4" />
                  Ke Beranda
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      <div>
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-primary hover:text-brand-hover mb-2"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Kembali ke Beranda
        </Link>
        <div className="flex flex-wrap items-center gap-2.5">
          <h1 className="text-2xl font-bold text-text-heading">
            Laporan Insiden Tamu
          </h1>
          <Badge variant="warning">Tanpa Login</Badge>
        </div>
        <p className="mt-1 text-sm text-text-muted">
          Untuk tamu, vendor, dan kontraktor di area perusahaan.
        </p>
      </div>

      <DynamicIncidentForm
        mode="guest"
        onGuestSuccess={(created) => setSubmittedIncident(created)}
      />
    </div>
  );
}
