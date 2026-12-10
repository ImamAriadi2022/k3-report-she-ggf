import { useCallback, useMemo, useState } from 'react';
import { RefreshCw, Save, Search, ShieldCheck, Users } from 'lucide-react';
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
import { userManagementService, type UserAccessUpdate } from '../services/userManagementService';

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

type UserDraft = UserAccessUpdate;

export function UserManagementPage() {
  const currentUser = useAppStore((state) => state.currentUser);
  const showToast = useAppStore((state) => state.showToast);
  const [searchText, setSearchText] = useState('');
  const [roleFilter, setRoleFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('ALL');
  const [drafts, setDrafts] = useState<Record<string, UserDraft>>({});
  const [savingUserId, setSavingUserId] = useState<string | null>(null);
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
        [user.name, user.nik ?? '', user.email, user.department ?? '']
          .some((value) =>
            value.toLocaleLowerCase('id-ID').includes(normalizedSearch)
          );
      const matchesRole = roleFilter === 'ALL' || user.role === roleFilter;
      const matchesStatus =
        statusFilter === 'ALL' ||
        (statusFilter === 'ACTIVE' ? user.isActive : !user.isActive);

      return matchesSearch && matchesRole && matchesStatus;
    });
  }, [users, searchText, roleFilter, statusFilter]);

  const updateDraft = (user: User, changes: Partial<UserDraft>) => {
    setDrafts((current) => ({
      ...current,
      [user.id]: {
        role: current[user.id]?.role ?? user.role,
        isActive: current[user.id]?.isActive ?? user.isActive,
        ...changes,
      },
    }));
  };

  const saveChanges = async (user: User) => {
    const draft = drafts[user.id];
    if (!draft || savingUserId) return;

    setSavingUserId(user.id);
    try {
      await userManagementService.updateAccess(user.id, draft);
      setDrafts((current) => {
        const next = { ...current };
        delete next[user.id];
        return next;
      });
      showToast(
        `Akses ${user.name} diperbarui. Pengguna perlu masuk kembali agar perubahan berlaku.`,
        'success'
      );
    } catch (error) {
      showToast(getApiErrorMessage(error), 'error');
    } finally {
      setSavingUserId(null);
    }
  };

  const retryLoading = () => {
    setLoadError('');
    setRefreshKey((key) => key + 1);
  };

  const activeCount = (users ?? []).filter((user) => user.isActive).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-text-heading">Kelola User</h1>
            <Badge variant="primary">Admin HSE</Badge>
          </div>
          <p className="mt-1 text-sm text-text-muted">
            Atur status akun dan role untuk menentukan hak akses pengguna.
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
            placeholder="Nama, NIK, email, atau departemen"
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
              Hak akses mengikuti role yang dipilih. Akun Anda sendiri tidak dapat diubah dari halaman ini.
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
              <p role="alert" className="text-sm text-red-700">{loadError}</p>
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
            <TableContent
              users={filteredUsers}
              currentUser={currentUser}
              drafts={drafts}
              savingUserId={savingUserId}
              onChange={updateDraft}
              onSave={saveChanges}
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function TableContent({
  users,
  currentUser,
  drafts,
  savingUserId,
  onChange,
  onSave,
}: {
  users: User[];
  currentUser: User;
  drafts: Record<string, UserDraft>;
  savingUserId: string | null;
  onChange: (user: User, changes: Partial<UserDraft>) => void;
  onSave: (user: User) => void;
}) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Pengguna</TableHead>
          <TableHead>Departemen</TableHead>
          <TableHead>Role / Hak Akses</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Aksi</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {users.map((user) => {
          const draft = drafts[user.id] ?? {
            role: user.role,
            isActive: user.isActive,
          };
          const isSelf = user.id === currentUser.id;
          const hasChanges =
            draft.role !== user.role || draft.isActive !== user.isActive;

          return (
            <TableRow key={user.id}>
              <TableCell>
                <div className="flex min-w-[210px] items-center gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-xs font-bold text-brand-primary">
                    {user.avatarInitials || user.name.slice(0, 2).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-text-heading">
                      {user.name}
                    </p>
                    <p className="truncate text-xs text-text-muted">{user.email}</p>
                    <p className="text-[11px] text-text-muted">
                      NIK: {user.nik || '—'}
                    </p>
                  </div>
                </div>
              </TableCell>
              <TableCell>
                <span className="min-w-[140px] text-xs text-text-muted">
                  {user.department || '—'}
                </span>
              </TableCell>
              <TableCell>
                <Select
                  aria-label={`Role pengguna ${user.name}`}
                  value={draft.role}
                  onChange={(event) =>
                    onChange(user, { role: event.target.value as RoleType })
                  }
                  options={ROLE_OPTIONS}
                  disabled={isSelf || savingUserId !== null}
                  className="h-10 min-w-[180px] px-3 text-xs"
                />
              </TableCell>
              <TableCell>
                <div className="flex min-w-[150px] flex-col items-start gap-1">
                  <Badge variant={draft.isActive ? 'success' : 'danger'}>
                    {draft.isActive ? 'Aktif' : 'Nonaktif'}
                  </Badge>
                  <Select
                    aria-label={`Status akun ${user.name}`}
                    value={draft.isActive ? 'ACTIVE' : 'INACTIVE'}
                    onChange={(event) =>
                      onChange(user, {
                        isActive: event.target.value === 'ACTIVE',
                      })
                    }
                    options={[
                      { value: 'ACTIVE', label: 'Aktif' },
                      { value: 'INACTIVE', label: 'Nonaktif' },
                    ]}
                    disabled={isSelf || savingUserId !== null}
                    className="h-9 min-w-[130px] px-3 text-xs"
                  />
                </div>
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
                    loading={savingUserId === user.id}
                    disabled={!hasChanges || savingUserId !== null}
                    onClick={() => void onSave(user)}
                  >
                    <Save className="h-3.5 w-3.5" />
                    Simpan
                  </Button>
                )}
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}
