import { useCallback, useMemo, useState } from 'react';
import {
  Building2,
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
  Input,
  Select,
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
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-text-heading">Master User</h1>
            <Badge variant="primary">Admin HSE</Badge>
          </div>
          <p className="mt-1 text-sm text-text-muted">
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

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Search className="h-4 w-4 text-brand-primary" />
            Filter Pengguna
          </CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 p-4 sm:grid-cols-2 lg:grid-cols-[minmax(240px,1fr)_220px_200px]">
          <Input
            label="Cari pengguna"
            placeholder="Nama, NIK, email, departemen, atau bisnis unit"
            value={searchText}
            onChange={(event) => setSearchText(event.target.value)}
          />
          <Select
            label="Role / hak akses"
            value={roleFilter}
            onChange={(event) => setRoleFilter(event.target.value)}
            options={FILTER_ROLE_OPTIONS}
          />
          <Select
            label="Status akun"
            value={statusFilter}
            onChange={(event) =>
              setStatusFilter(event.target.value as StatusFilter)
            }
            options={FILTER_STATUS_OPTIONS}
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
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
