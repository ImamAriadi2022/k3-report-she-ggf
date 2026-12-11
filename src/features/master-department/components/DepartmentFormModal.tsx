import { useEffect, useState } from 'react';
import { Button, Input, Modal, Select } from '@/components/ui';
import type { Department, DepartmentInput } from '../types';
import { DEFAULT_BUSINESS_UNITS } from '../types';

interface DepartmentFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  department: Department | null;
  businessUnitOptions: string[];
  onSubmit: (input: DepartmentInput) => Promise<unknown> | void;
}

const createEmptyForm = (): DepartmentInput => ({
  code: '',
  name: '',
  businessUnit: DEFAULT_BUSINESS_UNITS[0],
  isActive: true,
});

export function DepartmentFormModal({
  isOpen,
  onClose,
  department,
  businessUnitOptions,
  onSubmit,
}: DepartmentFormModalProps) {
  const [form, setForm] = useState<DepartmentInput>(createEmptyForm);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;

    setForm(
      department
        ? {
            code: department.code ?? '',
            name: department.name,
            businessUnit: department.businessUnit,
            isActive: department.isActive,
          }
        : createEmptyForm()
    );
  }, [department, isOpen]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (isSubmitting) return;

    setIsSubmitting(true);
    try {
      const result = await onSubmit({
        code: form.code?.trim() ? form.code.trim() : null,
        name: form.name.trim(),
        businessUnit: form.businessUnit,
        isActive: form.isActive,
      });

      if (result === null) return;
      onClose();
    } finally {
      setIsSubmitting(false);
    }
  };

  const unitOptions = Array.from(
    new Set([...DEFAULT_BUSINESS_UNITS, ...businessUnitOptions])
  )
    .filter(Boolean)
    .map((unit) => ({ value: unit, label: unit }));

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={department ? 'Edit Departemen' : 'Tambah Departemen'}
      subtitle="Data departemen dipakai pada Master User dan form insiden."
      size="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Kode Departemen"
            placeholder="cth: DEPT-HSE"
            value={form.code ?? ''}
            onChange={(event) =>
              setForm((current) => ({
                ...current,
                code: event.target.value.toUpperCase(),
              }))
            }
            helperText="Opsional, harus unik."
          />
          <Select
            label="Status"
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

        <Input
          label="Nama Departemen"
          placeholder="cth: Corporate HSE"
          value={form.name}
          onChange={(event) =>
            setForm((current) => ({ ...current, name: event.target.value }))
          }
          required
        />

        <Select
          label="Bisnis Unit"
          value={form.businessUnit}
          onChange={(event) =>
            setForm((current) => ({
              ...current,
              businessUnit: event.target.value,
            }))
          }
          options={unitOptions}
          required
        />

        <div className="flex items-center justify-end gap-3 border-t border-border-input pt-4">
          <Button type="button" variant="outline" onClick={onClose}>
            Batal
          </Button>
          <Button type="submit" loading={isSubmitting}>
            {department ? 'Simpan Perubahan' : 'Tambah Departemen'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
