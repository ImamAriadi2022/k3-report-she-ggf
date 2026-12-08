import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Kanban } from 'lucide-react';
import { Button, Card, CardContent } from '@/components/ui';
import { useCapa } from '../hooks/useCapa';
import type { CapaFilter } from '../types';
import { CapaFilterBar } from '../components/CapaFilterBar';
import { CapaChartSection } from '../components/CapaChartSection';
import { CapaLogTable } from '../components/CapaLogTable';

const INITIAL_FILTER: CapaFilter = {
  dateFrom: '',
  dateTo: '',
  department: 'ALL',
  status: 'ALL',
};

export function CapaDashboardPage() {
  const { capas, logs } = useCapa();
  const [filter, setFilter] = useState<CapaFilter>(INITIAL_FILTER);

  const filteredCapas = useMemo(() => {
    return capas.filter((c) => {
      const matchFrom = !filter.dateFrom || c.dueDate >= filter.dateFrom;
      const matchTo = !filter.dateTo || c.dueDate <= filter.dateTo;
      const matchDept =
        filter.department === 'ALL' || c.department === filter.department;
      const matchStatus = filter.status === 'ALL' || c.status === filter.status;
      return matchFrom && matchTo && matchDept && matchStatus;
    });
  }, [capas, filter]);

  const filteredIds = useMemo(
    () => new Set(filteredCapas.map((c) => c.id)),
    [filteredCapas]
  );

  const filteredLogs = useMemo(
    () => logs.filter((l) => filteredIds.has(l.capaId)),
    [logs, filteredIds]
  );

  const openCount = filteredCapas.filter((c) => c.status !== 'CLOSED').length;
  const closedCount = filteredCapas.filter((c) => c.status === 'CLOSED').length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-text-heading">Dashboard CAPA</h1>
          <p className="mt-1 text-sm text-text-muted">
            Ringkasan status dan riwayat tindak lanjut CAPA.
          </p>
        </div>

        <Link to="/capa/kanban">
          <Button>
            <Kanban className="h-4 w-4" />
            Board CAPA
          </Button>
        </Link>
      </div>

      <CapaFilterBar
        filter={filter}
        onChange={setFilter}
        onReset={() => setFilter(INITIAL_FILTER)}
      />

      {/* KPI Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 tabular-nums">
        <Card>
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-text-muted">Total CAPA</p>
              <p className="text-2xl font-bold text-text-heading mt-1">
                {filteredCapas.length}
              </p>
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
              <Kanban className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-text-muted">CAPA Aktif</p>
              <p className="text-2xl font-bold text-amber-600 mt-1">{openCount}</p>
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
              <Kanban className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-text-muted">CAPA Selesai</p>
              <p className="text-2xl font-bold text-brand-primary mt-1">{closedCount}</p>
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-brand-primary">
              <Kanban className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recharts Section */}
      <CapaChartSection capas={filteredCapas} />

      {/* Audit Log Table */}
      <CapaLogTable logs={filteredLogs} />
    </div>
  );
}
