import React, { useEffect, useState } from 'react';
import { Button, Input, Modal, Select } from '@/components/ui';
import type { MasterArea, MasterAreaFormInput } from '../types';

interface AreaFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialData: MasterArea | null;
  onSubmit: (data: MasterAreaFormInput) => void;
}

const EMPTY_FORM: MasterAreaFormInput = {
  areaCode: '',
  areaName: '',
  location: '',
  k3RepName: '',
  k3RepNik: '',
  k3RepEmail: '',
  status: 'ACTIVE',
};

export function AreaFormModal({
  isOpen,
  onClose,
  initialData,
  onSubmit,
}: AreaFormModalProps) {
  const [form, setForm] = useState<MasterAreaFormInput>(EMPTY_FORM);

  useEffect(() => {
    if (initialData) {
      setForm({
        areaCode: initialData.areaCode,
        areaName: initialData.areaName,
        location: initialData.location,
        k3RepName: initialData.k3RepName,
        k3RepNik: initialData.k3RepNik,
        k3RepEmail: initialData.k3RepEmail,
        status: initialData.status,
      });
    } else {
      setForm(EMPTY_FORM);
    }
  }, [initialData, isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(form);
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={initialData ? 'Edit Area & PIC K3 Rep' : 'Tambah Master Area & K3 Rep'}
      subtitle="Pemetaan ini otomatis memperbarui pilihan PIC / K3 Rep pada form laporan insiden."
      size="lg"
    >
      <form id="master-area-form" onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Kode Area"
            placeholder="cth: AREA-CN2"
            value={form.areaCode}
            onChange={(e) => setForm({ ...form, areaCode: e.target.value.toUpperCase() })}
            required
          />
          <Select
            label="Status Area"
            value={form.status}
            onChange={(e) =>
              setForm({ ...form, status: e.target.value as 'ACTIVE' | 'INACTIVE' })
            }
            options={[
              { value: 'ACTIVE', label: 'Aktif (Tampil di Form Insiden)' },
              { value: 'INACTIVE', label: 'Non-Aktif' },
            ]}
          />
        </div>

        <Input
          label="Nama Area Pabrik"
          placeholder="cth: Pabrik Canning 2"
          value={form.areaName}
          onChange={(e) => setForm({ ...form, areaName: e.target.value })}
          required
        />

        <Input
          label="Lokasi Detail"
          placeholder="cth: Gedung B - Lantai 2, Terbanggi Besar"
          value={form.location}
          onChange={(e) => setForm({ ...form, location: e.target.value })}
          required
        />

        <div className="border-t border-border-input pt-4">
          <p className="text-xs font-bold uppercase tracking-wider text-brand-primary mb-3">
            Penunjukan Karyawan sebagai K3 Rep (PIC)
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Nama Lengkap K3 Rep"
              placeholder="cth: Rina Kusuma"
              value={form.k3RepName}
              onChange={(e) => setForm({ ...form, k3RepName: e.target.value })}
              required
            />
            <Input
              label="NIK Karyawan"
              placeholder="cth: GGF-05891"
              value={form.k3RepNik}
              onChange={(e) => setForm({ ...form, k3RepNik: e.target.value })}
              required
            />
          </div>
          <div className="mt-4">
            <Input
              label="Email Perusahaan"
              type="email"
              placeholder="rina.kusuma@ggf.co.id"
              value={form.k3RepEmail}
              onChange={(e) => setForm({ ...form, k3RepEmail: e.target.value })}
              required
            />
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 pt-4 border-t border-border-input">
          <Button variant="outline" onClick={onClose}>
            Batal
          </Button>
          <Button type="submit">
            {initialData ? 'Simpan Perubahan' : 'Simpan Master Area'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
