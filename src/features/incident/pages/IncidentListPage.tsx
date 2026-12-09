import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Search } from 'lucide-react';
import { Button, Card, CardContent, Input, Select } from '@/components/ui';
import { hasPermission, isSelfOnlyIncidentRole } from '@/lib/rbac';
import { useAppStore } from '@/stores/useAppStore';
import { useIncidents } from '../hooks/useIncidents';
import { IncidentListTable } from '../components/IncidentListTable';

export function IncidentListPage() {
  const activeRole = useAppStore((s) => s.activeRole);
  const { incidents, isLoading } = useIncidents();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [typeFilter, setTypeFilter] = useState('ALL');

  const canCreate = hasPermission(activeRole, 'CREATE_INCIDENT');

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
      return matchesSearch && matchesStatus && matchesType;
    });
  }, [incidents, search, statusFilter, typeFilter]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-text-heading">
            Daftar Insiden
          </h1>
          <p className="mt-1 text-sm text-text-muted">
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

      {/* Filters */}
      <Card>
        <CardContent className="p-4 grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
            <Input
              placeholder="Cari kode, area, atau pelapor..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10"
            />
          </div>
          <Select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            options={[
              { value: 'ALL', label: 'Semua Status' },
              { value: 'PENDING_APPROVAL', label: 'Menunggu Approval' },
              { value: 'APPROVED', label: 'Approved' },
            ]}
          />
          <Select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            options={[
              { value: 'ALL', label: 'Semua Tipe' },
              { value: 'KORBAN', label: 'Korban' },
              { value: 'UNIT', label: 'Kerusakan Unit' },
              { value: 'KORBAN_DAN_UNIT', label: 'Korban & Unit' },
            ]}
          />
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
