import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  Building2,
  ChevronDown,
  Filter,
  MapPin,
  Plus,
  Search,
} from 'lucide-react';
import { Button, Card, CardContent } from '@/components/ui';
import { hasPermission, isSelfOnlyIncidentRole } from '@/lib/rbac';
import { useAppStore } from '@/stores/useAppStore';
import { useMasterAreas } from '@/features/master-area';
import { useIncidents } from '../hooks/useIncidents';
import { IncidentListTable } from '../components/IncidentListTable';

export function IncidentListPage() {
  const activeRole = useAppStore((s) => s.activeRole);
  const { incidents, isLoading } = useIncidents();
  const { activeAreas, myActiveAreas } = useMasterAreas();
  const [searchParams] = useSearchParams();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [typeFilter, setTypeFilter] = useState('ALL');
  const [areaFilter, setAreaFilter] = useState(
    searchParams.get('areaId') ?? 'ALL'
  );

  const canCreate = hasPermission(activeRole, 'CREATE_INCIDENT');
  const areaSource = activeRole === 'K3_REP' ? myActiveAreas : activeAreas;

  const filtered = useMemo(() => {
    return incidents.filter((inc) => {
      const q = search.trim().toLowerCase();
      const matchesSearch =
        !q ||
        inc.incidentCode.toLowerCase().includes(q) ||
        inc.areaName.toLowerCase().includes(q) ||
        inc.reporterName.toLowerCase().includes(q) ||
        inc.picName.toLowerCase().includes(q);
      const matchesStatus = statusFilter === 'ALL' || inc.status === statusFilter;
      const matchesType = typeFilter === 'ALL' || inc.incidentType === typeFilter;
      const matchesArea = areaFilter === 'ALL' || inc.areaId === areaFilter;
      return matchesSearch && matchesStatus && matchesType && matchesArea;
    });
  }, [incidents, search, statusFilter, typeFilter, areaFilter]);

  return (
    <div className="app-workspace theme-luxe relative isolate -m-4 min-h-[calc(100vh-4rem)] space-y-4 p-4 sm:-m-6 sm:p-6 lg:-m-8 lg:p-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-text-heading">
            Daftar Insiden
          </h1>
          <p className="mt-1 text-xs text-text-muted">
            {isSelfOnlyIncidentRole(activeRole)
              ? 'Riwayat laporan insiden yang Anda kirimkan.'
              : activeRole === 'K3_REP'
              ? 'Insiden di area kelolaan Anda.'
              : 'Kelola laporan insiden dan persetujuan K3.'}
          </p>
        </div>

        {canCreate && (
          <Link to="/incident/create">
            <Button>
              <Plus className="h-4 w-4" />
              Lapor Insiden
            </Button>
          </Link>
        )}
      </div>

      <Card className="rounded-2xl border border-emerald-900/10 bg-white/80 shadow-[0_4px_20px_-4px_rgba(22,62,41,0.06)] backdrop-blur-md">
        <CardContent className="grid grid-cols-[auto_minmax(0,1.35fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,0.9fr)] items-center gap-2 p-2.5 sm:px-3">
          <span className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full bg-emerald-50/80 px-2.5 text-[11px] font-bold text-emerald-900">
            <Filter className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
            Filter
          </span>
          <label className="inline-flex h-8 min-w-0 items-center gap-1.5 rounded-full border border-emerald-900/10 bg-white/80 px-3 shadow-sm transition-colors hover:border-emerald-700/20 hover:bg-emerald-50/70 focus-within:ring-2 focus-within:ring-emerald-700/25">
            <Search className="h-3.5 w-3.5 shrink-0 text-emerald-700" aria-hidden="true" />
            <input
              type="search"
              aria-label="Cari kode, area, atau pelapor"
              placeholder="Cari kode, area, pelapor"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="min-w-0 flex-1 bg-transparent text-[11px] font-semibold text-text-heading outline-none placeholder:font-normal placeholder:text-text-muted"
            />
          </label>
          <label className="inline-flex h-8 min-w-0 items-center gap-1.5 rounded-full border border-emerald-900/10 bg-white/80 px-3 shadow-sm transition-colors hover:border-emerald-700/20 hover:bg-emerald-50/70 focus-within:ring-2 focus-within:ring-emerald-700/25">
            <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-emerald-700" aria-hidden="true" />
            <select
              aria-label="Status insiden"
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              className="min-w-0 flex-1 appearance-none bg-transparent text-[11px] font-semibold text-text-heading outline-none"
            >
              <option value="ALL">Semua Status</option>
              <option value="PENDING_APPROVAL">Menunggu Approval</option>
              <option value="APPROVED">Approved</option>
            </select>
            <ChevronDown className="h-3.5 w-3.5 shrink-0 text-text-muted" aria-hidden="true" />
          </label>
          <label className="inline-flex h-8 min-w-0 items-center gap-1.5 rounded-full border border-emerald-900/10 bg-white/80 px-3 shadow-sm transition-colors hover:border-emerald-700/20 hover:bg-emerald-50/70 focus-within:ring-2 focus-within:ring-emerald-700/25">
            <Building2 className="h-3.5 w-3.5 shrink-0 text-emerald-700" aria-hidden="true" />
            <select
              aria-label="Tipe insiden"
              value={typeFilter}
              onChange={(event) => setTypeFilter(event.target.value)}
              className="min-w-0 flex-1 appearance-none bg-transparent text-[11px] font-semibold text-text-heading outline-none"
            >
              <option value="ALL">Semua Tipe</option>
              <option value="KORBAN">Korban</option>
              <option value="UNIT">Kerusakan Unit</option>
              <option value="KORBAN_DAN_UNIT">Korban &amp; Unit</option>
            </select>
            <ChevronDown className="h-3.5 w-3.5 shrink-0 text-text-muted" aria-hidden="true" />
          </label>
          <label className="inline-flex h-8 min-w-0 items-center gap-1.5 rounded-full border border-emerald-900/10 bg-white/80 px-3 shadow-sm transition-colors hover:border-emerald-700/20 hover:bg-emerald-50/70 focus-within:ring-2 focus-within:ring-emerald-700/25">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-emerald-700" aria-hidden="true" />
            <select
              aria-label="Area insiden"
              value={areaFilter}
              onChange={(event) => setAreaFilter(event.target.value)}
              className="min-w-0 flex-1 appearance-none bg-transparent text-[11px] font-semibold text-text-heading outline-none"
            >
              <option value="ALL">Semua Area</option>
              {areaSource.map((area) => (
                <option key={area.id} value={area.id}>
                  {area.areaName}
                </option>
              ))}
            </select>
            <ChevronDown className="h-3.5 w-3.5 shrink-0 text-text-muted" aria-hidden="true" />
          </label>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="py-12 text-center text-sm text-text-muted">
              Memuat data insiden...
            </div>
          ) : (
            <IncidentListTable incidents={filtered} />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
