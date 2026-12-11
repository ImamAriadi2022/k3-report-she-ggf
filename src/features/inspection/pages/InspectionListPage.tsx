import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardCheck,
  ClipboardPlus,
  ChevronDown,
  Eye,
  Filter,
  Plus,
  Search,
  Tags,
} from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  CardContent,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui';
import { hasPermission } from '@/lib/rbac';
import { useAppStore } from '@/stores/useAppStore';
import { CapaCreateModal } from '@/features/capa';
import { useInspections } from '../hooks/useInspections';
import {
  INSPECTION_CATEGORY_META,
  type InspectionReport,
} from '../types';
import { InspectionFormModal } from '../components/InspectionFormModal';
import { InspectionDetailModal } from '../components/InspectionDetailModal';

export function InspectionListPage() {
  const activeRole = useAppStore((s) => s.activeRole);
  const { inspections, isLoading, createInspection } = useInspections();

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [detailReport, setDetailReport] = useState<InspectionReport | null>(null);
  const [capaTarget, setCapaTarget] = useState<InspectionReport | null>(null);

  const canCreateInspection =
    activeRole === 'K3_SUPER' ||
    activeRole === 'K3_REP' ||
    activeRole === 'LEADER_DEPT';
  const canCreateCapa = hasPermission(activeRole, 'CREATE_CAPA');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return inspections.filter((item) => {
      const matchSearch =
        !q ||
        item.inspectionCode.toLowerCase().includes(q) ||
        item.areaName.toLowerCase().includes(q) ||
        item.inspectorName.toLowerCase().includes(q);
      const matchCategory =
        categoryFilter === 'ALL' || item.category === categoryFilter;
      const matchStatus =
        statusFilter === 'ALL' || item.status === statusFilter;
      return matchSearch && matchCategory && matchStatus;
    });
  }, [inspections, search, categoryFilter, statusFilter]);

  const safeCount = inspections.filter((i) => i.status === 'SELESAI').length;
  const followUpCount = inspections.filter(
    (i) => i.status === 'PERLU_TINDAK_LANJUT'
  ).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-text-heading">
            Daftar Inspeksi
          </h1>
          <p className="mt-1 text-sm text-text-muted">
            Checklist inspeksi rutin dan temuan lapangan.
          </p>
        </div>

        {canCreateInspection && (
          <Button onClick={() => setCreateModalOpen(true)}>
            <Plus className="h-4 w-4" />
            Buat Inspeksi
          </Button>
        )}
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-text-muted">Total Inspeksi</p>
              <p className="text-2xl font-bold text-text-heading mt-1">
                {inspections.length}
              </p>
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
              <ClipboardCheck className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-text-muted">Kondisi Aman</p>
              <p className="text-2xl font-bold text-brand-primary mt-1">
                {safeCount}
              </p>
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-brand-primary">
              <CheckCircle2 className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-text-muted">
                Perlu Tindak Lanjut
              </p>
              <p className="text-2xl font-bold text-orange-600 mt-1">
                {followUpCount}
              </p>
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-orange-50 text-orange-600">
              <AlertTriangle className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="rounded-2xl border border-emerald-900/10 bg-white/80 shadow-[0_4px_20px_-4px_rgba(22,62,41,0.06)] backdrop-blur-md">
        <CardContent className="grid grid-cols-[auto_minmax(0,1.35fr)_minmax(0,1fr)_minmax(0,1fr)] items-center gap-2 p-2.5 sm:px-3">
          <span className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full bg-emerald-50/80 px-2.5 text-[11px] font-bold text-emerald-900">
            <Filter className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
            Filter
          </span>
          <label className="inline-flex h-8 min-w-0 items-center gap-1.5 rounded-full border border-emerald-900/10 bg-white/80 px-3 shadow-sm transition-colors hover:border-emerald-700/20 hover:bg-emerald-50/70 focus-within:ring-2 focus-within:ring-emerald-700/25">
            <Search className="h-3.5 w-3.5 shrink-0 text-emerald-700" aria-hidden="true" />
            <input
              type="search"
              aria-label="Cari kode, area, atau inspektor"
              placeholder="Cari kode, area, atau inspektor"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="min-w-0 flex-1 bg-transparent text-[11px] font-semibold text-text-heading outline-none placeholder:font-normal placeholder:text-text-muted"
            />
          </label>
          <label className="inline-flex h-8 min-w-0 items-center gap-1.5 rounded-full border border-emerald-900/10 bg-white/80 px-3 shadow-sm transition-colors hover:border-emerald-700/20 hover:bg-emerald-50/70 focus-within:ring-2 focus-within:ring-emerald-700/25">
            <Tags className="h-3.5 w-3.5 shrink-0 text-emerald-700" aria-hidden="true" />
            <select
              aria-label="Kategori inspeksi"
              value={categoryFilter}
              onChange={(event) => setCategoryFilter(event.target.value)}
              className="min-w-0 flex-1 truncate appearance-none bg-transparent text-[11px] font-semibold text-text-heading outline-none"
            >
              <option value="ALL">Semua Kategori</option>
              {Object.entries(INSPECTION_CATEGORY_META).map(([key, meta]) => (
                <option key={key} value={key}>
                  {meta.label}
                </option>
              ))}
            </select>
            <ChevronDown className="h-3.5 w-3.5 shrink-0 text-text-muted" aria-hidden="true" />
          </label>
          <label className="inline-flex h-8 min-w-0 items-center gap-1.5 rounded-full border border-emerald-900/10 bg-white/80 px-3 shadow-sm transition-colors hover:border-emerald-700/20 hover:bg-emerald-50/70 focus-within:ring-2 focus-within:ring-emerald-700/25">
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-700" aria-hidden="true" />
            <select
              aria-label="Status inspeksi"
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              className="min-w-0 flex-1 truncate appearance-none bg-transparent text-[11px] font-semibold text-text-heading outline-none"
            >
              <option value="ALL">Semua Status</option>
              <option value="SELESAI">Aman</option>
              <option value="PERLU_TINDAK_LANJUT">Perlu Tindak Lanjut</option>
            </select>
            <ChevronDown className="h-3.5 w-3.5 shrink-0 text-text-muted" aria-hidden="true" />
          </label>
        </CardContent>
      </Card>

      {/* Inspections Table */}
      <Card>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="py-12 text-center text-sm text-text-muted">
              Memuat data inspeksi...
            </div>
          ) : filtered.length === 0 ? (
            <div className="py-12 text-center text-sm text-text-muted">
              Tidak ada data inspeksi.
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Kode</TableHead>
                  <TableHead>Tanggal</TableHead>
                  <TableHead>Kategori</TableHead>
                  <TableHead>Area &amp; Inspektor</TableHead>
                  <TableHead>Checklist</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((item) => {
                  const amanCount = item.items.filter(
                    (chk) => chk.answer === 'AMAN'
                  ).length;
                  return (
                    <TableRow key={item.id}>
                      <TableCell className="font-mono text-xs font-bold text-brand-primary whitespace-nowrap">
                        {item.inspectionCode}
                      </TableCell>
                      <TableCell className="text-xs text-text-muted whitespace-nowrap">
                        {item.inspectionDate}
                      </TableCell>
                      <TableCell className="text-xs font-medium text-text-heading">
                        {INSPECTION_CATEGORY_META[item.category].label}
                      </TableCell>
                      <TableCell>
                        <div className="font-semibold text-text-heading">
                          {item.areaName}
                        </div>
                        <div className="text-xs text-text-muted">
                          {item.inspectorName}
                        </div>
                      </TableCell>
                      <TableCell className="text-xs font-semibold text-text-heading whitespace-nowrap">
                        {amanCount}/{item.items.length} Aman
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            item.status === 'SELESAI' ? 'primary' : 'warning'
                          }
                        >
                          {item.status === 'SELESAI'
                            ? 'Aman'
                            : 'Perlu Tindak Lanjut'}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setDetailReport(item)}
                          >
                            <Eye className="h-3.5 w-3.5" />
                            Detail
                          </Button>
                          {item.status === 'PERLU_TINDAK_LANJUT' &&
                            canCreateCapa && (
                              <Button
                                size="sm"
                                onClick={() => setCapaTarget(item)}
                              >
                                <ClipboardPlus className="h-3.5 w-3.5" />
                                Buat CAPA
                              </Button>
                            )}
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <InspectionFormModal
        isOpen={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        onSubmit={createInspection}
      />

      <InspectionDetailModal
        isOpen={Boolean(detailReport)}
        onClose={() => setDetailReport(null)}
        report={detailReport}
        canCreateCapa={canCreateCapa}
        onCreateCapa={(report) => setCapaTarget(report)}
      />

      {capaTarget && (
        <CapaCreateModal
          isOpen={Boolean(capaTarget)}
          onClose={() => setCapaTarget(null)}
          inspectionId={capaTarget.id}
          incidentCode={capaTarget.inspectionCode}
        />
      )}
    </div>
  );
}
