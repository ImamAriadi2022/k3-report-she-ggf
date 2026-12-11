import { useMemo, useState } from 'react';
import {
  Building2,
  ChevronDown,
  Filter,
  Pencil,
  Plus,
  Power,
  Search,
  Trash2,
  Users,
} from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui';
import { useMasterDepartments } from '../hooks/useMasterDepartments';
import { DepartmentFormModal } from '../components/DepartmentFormModal';
import {
  DEFAULT_BUSINESS_UNITS,
  type Department,
  type DepartmentInput,
} from '../types';

type StatusFilter = 'ALL' | 'ACTIVE' | 'INACTIVE';

export function MasterDepartmentPage() {
  const {
    departments,
    isLoading,
    createDepartment,
    updateDepartment,
    deleteDepartment,
    toggleDepartmentStatus,
  } = useMasterDepartments();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('ALL');
  const [unitFilter, setUnitFilter] = useState('ALL');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Department | null>(null);

  const businessUnits = useMemo(
    () =>
      Array.from(
        new Set([
          ...DEFAULT_BUSINESS_UNITS,
          ...departments.map((department) => department.businessUnit),
        ])
      ).filter(Boolean),
    [departments]
  );

  const filtered = useMemo(() => {
    const term = search.trim().toLocaleLowerCase('id-ID');

    return departments.filter((department) => {
      const matchesSearch =
        !term ||
        [department.code ?? '', department.name, department.businessUnit]
          .some((value) => value.toLocaleLowerCase('id-ID').includes(term));
      const matchesStatus =
        statusFilter === 'ALL' ||
        (statusFilter === 'ACTIVE'
          ? department.isActive
          : !department.isActive);
      const matchesUnit =
        unitFilter === 'ALL' || department.businessUnit === unitFilter;

      return matchesSearch && matchesStatus && matchesUnit;
    });
  }, [departments, search, statusFilter, unitFilter]);

  const activeCount = departments.filter(
    (department) => department.isActive
  ).length;
  const unitCount = new Set(
    departments.map((department) => department.businessUnit)
  ).size;

  const openCreate = () => {
    setEditing(null);
    setModalOpen(true);
  };

  const openEdit = (department: Department) => {
    setEditing(department);
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditing(null);
  };

  const handleSubmit = (input: DepartmentInput) => {
    if (editing) {
      return updateDepartment(editing.id, input);
    }
    return createDepartment(input);
  };

  const handleDelete = async (department: Department) => {
    const confirmed = window.confirm(
      `Hapus departemen "${department.name}"? User dan insiden terkait akan kehilangan relasi departemen.`
    );
    if (!confirmed) return;
    await deleteDepartment(department);
  };

  return (
    <div className="app-workspace theme-luxe relative isolate -m-4 min-h-[calc(100vh-4rem)] space-y-4 p-4 sm:-m-6 sm:p-6 lg:-m-8 lg:p-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-text-heading">
              Master Departemen
            </h1>
            <Badge variant="primary">Master Data</Badge>
          </div>
          <p className="mt-1 text-xs text-text-muted">
            Kelola departemen, bisnis unit, dan status untuk kebutuhan Master
            User serta form insiden.
          </p>
        </div>
        <Button onClick={openCreate} className="self-start sm:self-auto">
          <Plus className="h-4 w-4" />
          Tambah Departemen
        </Button>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <Card>
          <CardContent className="flex items-center gap-3 p-3.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-brand-primary">
              <Building2 className="h-5 w-5" />
            </span>
            <div>
              <p className="text-xs text-text-muted">Total Departemen</p>
              <p className="text-xl font-bold text-text-heading">
                {departments.length}
              </p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-3 p-3.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-lime-50 text-[#84B819]">
              <Power className="h-5 w-5" />
            </span>
            <div>
              <p className="text-xs text-text-muted">Departemen Aktif</p>
              <p className="text-xl font-bold text-text-heading">
                {activeCount}
              </p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-3 p-3.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
              <Users className="h-5 w-5" />
            </span>
            <div>
              <p className="text-xs text-text-muted">Bisnis Unit</p>
              <p className="text-xl font-bold text-text-heading">{unitCount}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="rounded-2xl border border-emerald-900/10 bg-white/80 shadow-[0_4px_20px_-4px_rgba(22,62,41,0.06)] backdrop-blur-md">
        <CardContent className="grid grid-cols-[auto_minmax(0,1.35fr)_minmax(0,1fr)_minmax(0,0.9fr)] items-center gap-2 p-2.5 sm:px-3">
          <span className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full bg-emerald-50/80 px-2.5 text-[11px] font-bold text-emerald-900">
            <Filter className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
            Filter
          </span>
          <label className="inline-flex h-8 min-w-0 items-center gap-1.5 rounded-full border border-emerald-900/10 bg-white/80 px-3 shadow-sm transition-colors hover:border-emerald-700/20 hover:bg-emerald-50/70 focus-within:ring-2 focus-within:ring-emerald-700/25">
            <Search className="h-3.5 w-3.5 shrink-0 text-emerald-700" aria-hidden="true" />
            <input
              type="search"
              aria-label="Cari departemen"
              placeholder="Nama, kode, atau bisnis unit"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="min-w-0 flex-1 bg-transparent text-[11px] font-semibold text-text-heading outline-none placeholder:font-normal placeholder:text-text-muted"
            />
          </label>
          <label className="inline-flex h-8 min-w-0 items-center gap-1.5 rounded-full border border-emerald-900/10 bg-white/80 px-3 shadow-sm transition-colors hover:border-emerald-700/20 hover:bg-emerald-50/70 focus-within:ring-2 focus-within:ring-emerald-700/25">
            <Power className="h-3.5 w-3.5 shrink-0 text-emerald-700" aria-hidden="true" />
            <select
              aria-label="Status departemen"
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(event.target.value as StatusFilter)
              }
              className="min-w-0 flex-1 appearance-none bg-transparent text-[11px] font-semibold text-text-heading outline-none"
            >
              <option value="ALL">Semua status</option>
              <option value="ACTIVE">Aktif</option>
              <option value="INACTIVE">Nonaktif</option>
            </select>
            <ChevronDown className="h-3.5 w-3.5 shrink-0 text-text-muted" aria-hidden="true" />
          </label>
          <label className="inline-flex h-8 min-w-0 items-center gap-1.5 rounded-full border border-emerald-900/10 bg-white/80 px-3 shadow-sm transition-colors hover:border-emerald-700/20 hover:bg-emerald-50/70 focus-within:ring-2 focus-within:ring-emerald-700/25">
            <Building2 className="h-3.5 w-3.5 shrink-0 text-emerald-700" aria-hidden="true" />
            <select
              aria-label="Bisnis unit"
              value={unitFilter}
              onChange={(event) => setUnitFilter(event.target.value)}
              className="min-w-0 flex-1 appearance-none bg-transparent text-[11px] font-semibold text-text-heading outline-none"
            >
              <option value="ALL">Semua bisnis unit</option>
              {businessUnits.map((unit) => (
                <option key={unit} value={unit}>
                  {unit}
                </option>
              ))}
            </select>
            <ChevronDown className="h-3.5 w-3.5 shrink-0 text-text-muted" aria-hidden="true" />
          </label>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle>Daftar Departemen</CardTitle>
            <p className="mt-1 text-xs text-text-muted">
              Departemen nonaktif tidak muncul sebagai pilihan pada form
              insiden dan Master User.
            </p>
          </div>
          <Badge variant="info">{filtered.length} ditampilkan</Badge>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading && departments.length === 0 ? (
            <div className="py-12 text-center text-sm text-text-muted">
              Memuat data departemen...
            </div>
          ) : filtered.length === 0 ? (
            <div className="py-12 text-center text-sm text-text-muted">
              Tidak ada departemen yang cocok dengan filter.
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Kode</TableHead>
                  <TableHead>Nama Departemen</TableHead>
                  <TableHead>Bisnis Unit</TableHead>
                  <TableHead>Pengguna</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((department) => (
                  <TableRow key={department.id}>
                    <TableCell>
                      <span className="font-mono text-xs text-text-muted">
                        {department.code || '—'}
                      </span>
                    </TableCell>
                    <TableCell>
                      <span className="font-semibold text-text-heading">
                        {department.name}
                      </span>
                    </TableCell>
                    <TableCell>
                      <span className="text-xs text-text-muted">
                        {department.businessUnit}
                      </span>
                    </TableCell>
                    <TableCell>
                      <span className="text-xs text-text-muted">
                        {department.usersCount ?? 0} akun
                      </span>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={department.isActive ? 'success' : 'danger'}
                      >
                        {department.isActive ? 'Aktif' : 'Nonaktif'}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1.5">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => openEdit(department)}
                          title={`Edit ${department.name}`}
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          Edit
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => void toggleDepartmentStatus(department)}
                          title={
                            department.isActive
                              ? `Nonaktifkan ${department.name}`
                              : `Aktifkan ${department.name}`
                          }
                          className={
                            department.isActive
                              ? 'text-amber-700 hover:bg-amber-50'
                              : 'text-emerald-700 hover:bg-emerald-50'
                          }
                        >
                          <Power className="h-3.5 w-3.5" />
                          {department.isActive ? 'Nonaktifkan' : 'Aktifkan'}
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => void handleDelete(department)}
                          title={`Hapus ${department.name}`}
                          className="text-red-600 hover:bg-red-50 hover:text-red-700"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <DepartmentFormModal
        isOpen={modalOpen}
        onClose={closeModal}
        department={editing}
        businessUnitOptions={businessUnits}
        onSubmit={handleSubmit}
      />
    </div>
  );
}
