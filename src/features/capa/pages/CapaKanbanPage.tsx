import { Link } from 'react-router-dom';
import { BarChart3 } from 'lucide-react';
import { Button } from '@/components/ui';
import { KanbanBoard } from '../components/KanbanBoard';

export function CapaKanbanPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-text-heading">
            Kanban Verifikasi &amp; Delegasi CAPA
          </h1>
          <p className="mt-1 text-sm text-text-muted">
            Leader Dept klik kartu <strong>OPEN</strong> untuk delegasi • K3 Rep / K3 Super klik kartu <strong>NEED VERIFICATION</strong> untuk verifikasi foto bukti.
          </p>
        </div>

        <Link to="/capa">
          <Button variant="outline">
            <BarChart3 className="h-4 w-4" />
            Lihat Dashboard CAPA
          </Button>
        </Link>
      </div>

      <KanbanBoard />
    </div>
  );
}
