import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { DynamicIncidentForm } from '../components/DynamicIncidentForm';

export function IncidentCreatePage() {
  return (
    <div className="space-y-6">
      <div>
        <Link
          to="/incident"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-primary hover:text-brand-hover mb-2"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Kembali ke Daftar Insiden
        </Link>
        <h1 className="text-2xl font-bold text-text-heading">
          Form Pelaporan Insiden K3
        </h1>
        <p className="mt-1 text-sm text-text-muted">
          Single-page dynamic form: sub-form Korban dan/atau Unit otomatis tampil sesuai tipe insiden yang dipilih.
        </p>
      </div>

      <DynamicIncidentForm />
    </div>
  );
}
