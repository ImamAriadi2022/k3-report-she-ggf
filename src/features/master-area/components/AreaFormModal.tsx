import React, { useEffect, useState } from 'react';
import { MapPin, Plus, Trash2 } from 'lucide-react';
import { Button, Input, Modal, Select } from '@/components/ui';
import type { AreaEntryInput, K3RepFormInput, K3RepGroup } from '../types';

interface AreaFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialGroup: K3RepGroup | null;
  onSubmit: (
    previousNik: string | null,
    data: K3RepFormInput
  ) => Promise<unknown> | void;
}

const createEmptyArea = (): AreaEntryInput => ({
  areaCode: '',
  areaName: '',
  location: '',
});

const createEmptyForm = (): K3RepFormInput => ({
  k3RepName: '',
  k3RepNik: '',
  k3RepEmail: '',
  status: 'ACTIVE',
  areas: [createEmptyArea()],
});

export function AreaFormModal({
  isOpen,
  onClose,
  initialGroup,
  onSubmit,
}: AreaFormModalProps) {
  const [form, setForm] = useState<K3RepFormInput>(createEmptyForm);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (initialGroup) {
      setForm({
        k3RepName: initialGroup.k3RepName,
        k3RepNik: initialGroup.k3RepNik,
        k3RepEmail: initialGroup.k3RepEmail,
        status: initialGroup.status,
        areas:
          initialGroup.areas.length > 0
            ? initialGroup.areas.map((a) => ({
                id: a.id,
                areaCode: a.areaCode,
                areaName: a.areaName,
                location: a.location,
              }))
            : [createEmptyArea()],
      });
    } else {
      setForm(createEmptyForm());
    }
  }, [initialGroup, isOpen]);

  const handleAddAreaRow = () => {
    setForm((prev) => ({
      ...prev,
      areas: [...prev.areas, createEmptyArea()],
    }));
  };

  const handleRemoveAreaRow = (index: number) => {
    if (form.areas.length <= 1) return;
    setForm((prev) => ({
      ...prev,
      areas: prev.areas.filter((_, i) => i !== index),
    }));
  };

  const handleAreaFieldChange = (
    index: number,
    field: keyof Omit<AreaEntryInput, 'id'>,
    value: string
  ) => {
    setForm((prev) => ({
      ...prev,
      areas: prev.areas.map((item, i) =>
        i === index ? { ...item, [field]: value } : item
      ),
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.areas.length < 1 || isSubmitting) return;

    setIsSubmitting(true);

    try {
      const result = await onSubmit(initialGroup?.k3RepNik ?? null, form);

      if (result === null) return;

      onClose();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={
        initialGroup
          ? `Edit K3 Rep — ${initialGroup.k3RepName}`
          : 'Tambah K3 Rep'
      }
      subtitle="Minimal 1 area per K3 Rep."
      size="xl"
    >
      <form id="master-area-form" onSubmit={handleSubmit} className="space-y-6">
        {/* Section 1: K3 Rep Profile */}
        <div className="space-y-4">
          <p className="text-xs font-bold uppercase tracking-wider text-brand-primary">
            Data K3 Rep
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Nama Lengkap K3 Rep"
              placeholder="cth: Siti Rahmawati"
              value={form.k3RepName}
              onChange={(e) => setForm({ ...form, k3RepName: e.target.value })}
              required
            />
            <Input
              label="NIK Karyawan"
              placeholder="cth: GGF-04512"
              value={form.k3RepNik}
              onChange={(e) => setForm({ ...form, k3RepNik: e.target.value })}
              required
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Email Perusahaan"
              type="email"
              placeholder="siti.rahmawati@ggf.co.id"
              value={form.k3RepEmail}
              onChange={(e) => setForm({ ...form, k3RepEmail: e.target.value })}
              required
            />
            <Select
              label="Status K3 Rep & Area"
              value={form.status}
              onChange={(e) =>
                setForm({ ...form, status: e.target.value as 'ACTIVE' | 'INACTIVE' })
              }
              options={[
                { value: 'ACTIVE', label: 'Aktif' },
                { value: 'INACTIVE', label: 'Non-Aktif' },
              ]}
            />
          </div>
        </div>

        {/* Section 2: Dynamic List of Areas (Min 1) */}
        <div className="border-t border-border-input pt-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-brand-primary">
                Daftar Area ({form.areas.length})
              </p>
              <p className="text-xs text-text-muted mt-0.5">
                Minimal 1 area wajib diisi.
              </p>
            </div>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={handleAddAreaRow}
            >
              <Plus className="h-3.5 w-3.5" />
              Tambah Area
            </Button>
          </div>

          <div className="space-y-3">
            {form.areas.map((area, index) => (
              <div
                key={area.id || `new-${index}`}
                className="rounded-xl border border-border-input bg-slate-50/70 p-4 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-text-heading">
                    <MapPin className="h-3.5 w-3.5 text-brand-primary" />
                    Area #{index + 1}
                  </span>
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    disabled={form.areas.length <= 1}
                    onClick={() => handleRemoveAreaRow(index)}
                    className="h-8 px-2 text-red-600 hover:bg-red-50 hover:text-red-700 disabled:opacity-40"
                    title={
                      form.areas.length <= 1
                        ? 'Minimal 1 area harus dipertahankan'
                        : 'Hapus area ini'
                    }
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Hapus
                  </Button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <Input
                    label="Kode Area"
                    placeholder="cth: AREA-CN1"
                    value={area.areaCode}
                    onChange={(e) =>
                      handleAreaFieldChange(
                        index,
                        'areaCode',
                        e.target.value.toUpperCase()
                      )
                    }
                    required
                  />
                  <Input
                    label="Nama Area Pabrik"
                    placeholder="cth: Pabrik Canning 1"
                    value={area.areaName}
                    onChange={(e) =>
                      handleAreaFieldChange(index, 'areaName', e.target.value)
                    }
                    required
                  />
                  <Input
                    label="Lokasi Detail"
                    placeholder="cth: Gedung A - Lantai 1"
                    value={area.location}
                    onChange={(e) =>
                      handleAreaFieldChange(index, 'location', e.target.value)
                    }
                    required
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 pt-4 border-t border-border-input">
          <Button variant="outline" onClick={onClose}>
            Batal
          </Button>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Menyimpan...' : 'Simpan'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
