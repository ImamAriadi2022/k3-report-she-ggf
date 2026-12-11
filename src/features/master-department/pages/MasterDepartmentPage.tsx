import { useMemo, useState } from 'react';
import {
  Building2,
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
  Input,
  Select,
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
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold text-text-heading">
              Master Departemen
            </h1>
            <Badge variant="primary">Master Data</Badge>
          </div>
          <p className="mt-1 text-sm text-text-muted">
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
          <CardContent className="flex items-center gap-3 p-4">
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
          <CardContent className="flex items-center gap-3 p-4">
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
          <CardContent className="flex items-center gap-3 p-4">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
              <Users className="h-5 w-5" />
            </span>
            <div>
              <p className="text-xs text-text-muted">Bisnis Unit</p>
              <p className="text-xl font-bold text-text-heading">{unitCount}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Search className="h-4 w-4 text-brand-primary" />
            Filter Departemen
          </CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 p-4 sm:grid-cols-2 lg:grid-cols-[minmax(240px,1fr)_220px_220px]">
          <Input
            label="Cari departemen"
            placeholder="Nama, kode, atau bisnis unit"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          <Select
            label="Status"
            value={statusFilter}
            onChange={(event) =>
              setStatusFilter(event.target.value as StatusFilter)
            }
            options={[
              { value: 'ALL', label: 'Semua status' },
              { value: 'ACTIVE', label: 'Aktif' },
              { value: 'INACTIVE', label: 'Nonaktif' },
            ]}
          />
          <Select
            label="Bisnis unit"
            value={unitFilter}
            onChange={(event) => setUnitFilter(event.target.value)}
            options={[
              { value: 'ALL', label: 'Semua bisnis unit' },
              ...businessUnits.map((unit) => ({ value: unit, label: unit })),
            ]}
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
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
