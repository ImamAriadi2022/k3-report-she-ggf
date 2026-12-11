import { useEffect, useState } from 'react';
import { Button, Input, Modal, Select } from '@/components/ui';
import { ROLE_METADATA, type RoleType } from '@/lib/rbac';
import type { User } from '@/features/auth/types';
import type { Department } from '@/features/master-department';
import type { UserUpdateInput } from '../services/userManagementService';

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

interface UserEditModalProps {
  isOpen: boolean;
  user: User | null;
  departments: Department[];
  onClose: () => void;
  onSubmit: (input: UserUpdateInput) => Promise<unknown> | void;
}

export function UserEditModal({
  isOpen,
  user,
  departments,
  onClose,
  onSubmit,
}: UserEditModalProps) {
  const [form, setForm] = useState<UserUpdateInput>({
    name: '',
    email: '',
    role: 'EMPLOYEE',
    isActive: true,
    departmentId: null,
    businessUnit: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen || !user) return;

    setForm({
      name: user.name,
      email: user.email,
      role: user.role,
      isActive: user.isActive,
      departmentId: user.departmentId ?? null,
      businessUnit: user.businessUnit ?? '',
    });
  }, [isOpen, user]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (isSubmitting) return;

    setIsSubmitting(true);
    try {
      const result = await onSubmit({
        ...form,
        name: form.name.trim(),
        email: form.email.trim(),
        businessUnit: form.businessUnit.trim(),
      });

      if (result === null) return;
      onClose();
    } finally {
      setIsSubmitting(false);
    }
  };

  const departmentOptions = [
    { value: '', label: 'Tanpa departemen' },
    ...departments.map((department) => ({
      value: department.id,
      label: `${department.name}${department.isActive ? '' : ' (nonaktif)'}`,
    })),
  ];

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Edit Master User"
      subtitle={
        user
          ? `Perbarui profil dan hak akses ${user.name}.`
          : 'Perbarui profil dan hak akses pengguna.'
      }
      size="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Nama Lengkap"
            value={form.name}
            onChange={(event) =>
              setForm((current) => ({ ...current, name: event.target.value }))
            }
            required
          />
          <Input
            label="Email / Username"
            type="email"
            value={form.email}
            onChange={(event) =>
              setForm((current) => ({ ...current, email: event.target.value }))
            }
            required
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Select
            label="Role / Hak Akses"
            value={form.role}
            onChange={(event) =>
              setForm((current) => ({
                ...current,
                role: event.target.value as RoleType,
              }))
            }
            options={ROLE_OPTIONS}
            required
          />
          <Select
            label="Status Akun"
            value={form.isActive ? 'ACTIVE' : 'INACTIVE'}
            onChange={(event) =>
              setForm((current) => ({
                ...current,
                isActive: event.target.value === 'ACTIVE',
              }))
            }
            options={[
              { value: 'ACTIVE', label: 'Aktif' },
              { value: 'INACTIVE', label: 'Nonaktif' },
            ]}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Select
            label="Departemen"
            value={form.departmentId ?? ''}
            onChange={(event) => {
              const departmentId = event.target.value || null;
              const department = departments.find(
                (item) => item.id === departmentId
              );

              setForm((current) => ({
                ...current,
                departmentId,
                businessUnit: department?.businessUnit ?? current.businessUnit,
              }));
            }}
            options={departmentOptions}
          />
          <Input
            label="Bisnis Unit"
            placeholder="cth: Pabrik Canning"
            value={form.businessUnit}
            onChange={(event) =>
              setForm((current) => ({
                ...current,
                businessUnit: event.target.value,
              }))
            }
          />
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-border-input pt-4">
          <Button type="button" variant="outline" onClick={onClose}>
            Batal
          </Button>
          <Button type="submit" loading={isSubmitting}>
            Simpan Perubahan
          </Button>
        </div>
      </form>
    </Modal>
  );
}
