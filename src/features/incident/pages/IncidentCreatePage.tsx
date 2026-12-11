import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { DynamicIncidentForm } from '../components/DynamicIncidentForm';

export function IncidentCreatePage() {
  return (
    <div className="app-workspace theme-luxe relative isolate -m-4 min-h-[calc(100vh-4rem)] space-y-4 p-4 sm:-m-6 sm:p-6 lg:-m-8 lg:p-8">
      <div>
        <Link
          to="/incident"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-primary hover:text-brand-hover mb-2"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Kembali ke Daftar Insiden
        </Link>
        <h1 className="text-2xl font-bold tracking-tight text-text-heading">
          Buat Laporan Insiden
        </h1>
        <p className="mt-1 text-xs text-text-muted">
          Lengkapi data kejadian sesuai kondisi di lapangan.
        </p>
      </div>

      <DynamicIncidentForm />
    </div>
  );
}
