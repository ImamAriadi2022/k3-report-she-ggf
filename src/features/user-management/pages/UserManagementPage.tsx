import { useCallback, useMemo, useState } from 'react';
import {
  Building2,
  ChevronDown,
  Filter,
  Pencil,
  RefreshCw,
  Search,
  ShieldCheck,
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
import { useApiQuery } from '@/lib/useApiQuery';
import { getApiErrorMessage } from '@/lib/api';
import { ROLE_METADATA, type RoleType } from '@/lib/rbac';
import { useAppStore } from '@/stores/useAppStore';
import type { User } from '@/features/auth/types';
import { useMasterDepartments } from '@/features/master-department';
import { UserEditModal } from '../components/UserEditModal';
import {
  userManagementService,
  type UserUpdateInput,
} from '../services/userManagementService';

type StatusFilter = 'ALL' | 'ACTIVE' | 'INACTIVE';

const USER_ROLES: RoleType[] = [
  'EMPLOYEE',
  'K3_SUPER',
  'K3_REP',
  'LEADER_DEPT',
  'AKTOR_CAPA',
];

const ROLE_OPTIONS = USER_ROLES.map((role) => ({
  value: role,
  label: ROLE_METADATA[role].label,
}));

const FILTER_ROLE_OPTIONS = [
  { value: 'ALL', label: 'Semua role' },
  ...ROLE_OPTIONS,
];

const FILTER_STATUS_OPTIONS = [
  { value: 'ALL', label: 'Semua status' },
  { value: 'ACTIVE', label: 'Aktif' },
  { value: 'INACTIVE', label: 'Nonaktif' },
];

export function UserManagementPage() {
  const currentUser = useAppStore((state) => state.currentUser);
  const showToast = useAppStore((state) => state.showToast);
  const { departments } = useMasterDepartments();
  const [searchText, setSearchText] = useState('');
  const [roleFilter, setRoleFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('ALL');
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [loadError, setLoadError] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);

  const handleLoadError = useCallback(
    (error: unknown) => {
      const message = getApiErrorMessage(error);
      setLoadError(message);
      showToast(message, 'error');
    },
    [showToast]
  );

  const { data: users, isLoading } = useApiQuery<User[]>('/admin/users', {
    refreshKey,
    onError: handleLoadError,
  });

  const filteredUsers = useMemo(() => {
    const normalizedSearch = searchText.trim().toLocaleLowerCase('id-ID');

    return (users ?? []).filter((user) => {
      const matchesSearch =
        !normalizedSearch ||
        [
          user.name,
          user.nik ?? '',
          user.email,
          user.department ?? '',
          user.businessUnit ?? '',
        ].some((value) =>
          value.toLocaleLowerCase('id-ID').includes(normalizedSearch)
        );
      const matchesRole = roleFilter === 'ALL' || user.role === roleFilter;
      const matchesStatus =
        statusFilter === 'ALL' ||
        (statusFilter === 'ACTIVE' ? user.isActive : !user.isActive);

      return matchesSearch && matchesRole && matchesStatus;
    });
  }, [users, searchText, roleFilter, statusFilter]);

  const retryLoading = () => {
    setLoadError('');
    setRefreshKey((key) => key + 1);
  };

  const activeCount = (users ?? []).filter((user) => user.isActive).length;

  const handleUpdateUser = async (input: UserUpdateInput) => {
    if (!editingUser) return null;

    try {
      const updated = await userManagementService.update(editingUser.id, input);
      setRefreshKey((key) => key + 1);
      showToast(`Data ${updated.name} berhasil diperbarui.`, 'success');
      return updated;
    } catch (error) {
      showToast(getApiErrorMessage(error), 'error');
      return null;
    }
  };

  return (
    <div className="app-workspace theme-luxe relative isolate -m-4 min-h-[calc(100vh-4rem)] space-y-4 p-4 sm:-m-6 sm:p-6 lg:-m-8 lg:p-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-text-heading">Master User</h1>
            <Badge variant="primary">Admin HSE</Badge>
          </div>
          <p className="mt-1 text-xs text-text-muted">
            Kelola profil, role, bisnis unit, departemen, dan status akun
            pengguna.
          </p>
        </div>
        <div className="flex items-center gap-2 self-start rounded-xl border border-emerald-100 bg-emerald-50 px-3 py-2 text-xs font-medium text-brand-primary sm:self-auto">
          <Users className="h-4 w-4" />
          <span>
            {(users ?? []).length} akun · {activeCount} aktif
          </span>
        </div>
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
              aria-label="Cari pengguna"
              placeholder="Nama, NIK, email, departemen, atau unit"
              value={searchText}
              onChange={(event) => setSearchText(event.target.value)}
              className="min-w-0 flex-1 bg-transparent text-[11px] font-semibold text-text-heading outline-none placeholder:font-normal placeholder:text-text-muted"
            />
          </label>
          <label className="inline-flex h-8 min-w-0 items-center gap-1.5 rounded-full border border-emerald-900/10 bg-white/80 px-3 shadow-sm transition-colors hover:border-emerald-700/20 hover:bg-emerald-50/70 focus-within:ring-2 focus-within:ring-emerald-700/25">
            <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-emerald-700" aria-hidden="true" />
            <select
              aria-label="Role / hak akses"
              value={roleFilter}
              onChange={(event) => setRoleFilter(event.target.value)}
              className="min-w-0 flex-1 appearance-none bg-transparent text-[11px] font-semibold text-text-heading outline-none"
            >
              {FILTER_ROLE_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <ChevronDown className="h-3.5 w-3.5 shrink-0 text-text-muted" aria-hidden="true" />
          </label>
          <label className="inline-flex h-8 min-w-0 items-center gap-1.5 rounded-full border border-emerald-900/10 bg-white/80 px-3 shadow-sm transition-colors hover:border-emerald-700/20 hover:bg-emerald-50/70 focus-within:ring-2 focus-within:ring-emerald-700/25">
            <Users className="h-3.5 w-3.5 shrink-0 text-emerald-700" aria-hidden="true" />
            <select
              aria-label="Status akun"
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(event.target.value as StatusFilter)
              }
              className="min-w-0 flex-1 appearance-none bg-transparent text-[11px] font-semibold text-text-heading outline-none"
            >
              {FILTER_STATUS_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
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
            <CardTitle>Daftar Akun</CardTitle>
            <p className="mt-1 text-xs text-text-muted">
              Gunakan tombol Edit untuk memperbarui nama, email/username, role,
              bisnis unit, departemen, dan status.
            </p>
          </div>
          <Badge variant="info">{filteredUsers.length} ditampilkan</Badge>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading && !users ? (
            <div className="py-12 text-center text-sm text-text-muted">
              Memuat daftar akun...
            </div>
          ) : loadError && !users ? (
            <div className="flex flex-col items-center gap-3 px-4 py-10 text-center">
              <p role="alert" className="text-sm text-red-700">
                {loadError}
              </p>
              <Button variant="outline" size="sm" onClick={retryLoading}>
                <RefreshCw className="h-4 w-4" />
                Coba lagi
              </Button>
            </div>
          ) : users && filteredUsers.length === 0 ? (
            <div className="py-12 text-center text-sm text-text-muted">
              Tidak ada akun yang cocok dengan filter.
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Pengguna</TableHead>
                  <TableHead>Departemen</TableHead>
                  <TableHead>Bisnis Unit</TableHead>
                  <TableHead>Role / Hak Akses</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredUsers.map((user) => {
                  const isSelf = user.id === currentUser.id;

                  return (
                    <TableRow key={user.id}>
                      <TableCell>
                        <div className="flex min-w-[220px] items-center gap-3">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-xs font-bold text-brand-primary">
                            {user.avatarInitials ||
                              user.name.slice(0, 2).toUpperCase()}
                          </div>
                          <div className="min-w-0">
                            <p className="truncate font-semibold text-text-heading">
                              {user.name}
                            </p>
                            <p className="truncate text-xs text-text-muted">
                              {user.email}
                            </p>
                            <p className="text-[11px] text-text-muted">
                              NIK: {user.nik || '—'}
                            </p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <span className="min-w-[150px] text-xs text-text-muted">
                          {user.department || '—'}
                        </span>
                      </TableCell>
                      <TableCell>
                        <span className="inline-flex min-w-[130px] items-center gap-1.5 text-xs text-text-muted">
                          <Building2 className="h-3.5 w-3.5 text-brand-primary" />
                          {user.businessUnit || '—'}
                        </span>
                      </TableCell>
                      <TableCell>
                        <Badge variant="info">
                          {ROLE_METADATA[user.role].label}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant={user.isActive ? 'success' : 'danger'}>
                          {user.isActive ? 'Aktif' : 'Nonaktif'}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {isSelf ? (
                          <span className="inline-flex min-w-[145px] items-center gap-1 text-xs text-text-muted">
                            <ShieldCheck className="h-4 w-4 text-brand-primary" />
                            Akun Anda
                          </span>
                        ) : (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setEditingUser(user)}
                          >
                            <Pencil className="h-3.5 w-3.5" />
                            Edit
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <UserEditModal
        isOpen={Boolean(editingUser)}
        user={editingUser}
        departments={departments}
        onClose={() => setEditingUser(null)}
        onSubmit={handleUpdateUser}
      />
    </div>
  );
}
