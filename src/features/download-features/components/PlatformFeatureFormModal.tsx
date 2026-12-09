import React, { useEffect, useState } from 'react';
import { Button, Input, Modal, Select } from '@/components/ui';
import type {
  PlatformFeature,
  PlatformFeatureInput,
  PlatformType,
} from '../types';

interface PlatformFeatureFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialData: PlatformFeature | null;
  defaultPlatform?: PlatformType;
  onSubmit: (data: PlatformFeatureInput) => Promise<unknown>;
}

export function PlatformFeatureFormModal({
  isOpen,
  onClose,
  initialData,
  defaultPlatform = 'WEB',
  onSubmit,
}: PlatformFeatureFormModalProps) {
  const [platform, setPlatform] = useState<PlatformType>(defaultPlatform);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Umum');
  const [description, setDescription] = useState('');
  const [sortOrder, setSortOrder] = useState(1);
  const [isActive, setIsActive] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (initialData) {
      setPlatform(initialData.platform);
      setTitle(initialData.title);
      setCategory(initialData.category || 'Umum');
      setDescription(initialData.description);
      setSortOrder(initialData.sortOrder);
      setIsActive(initialData.isActive);
    } else {
      setPlatform(defaultPlatform);
      setTitle('');
      setCategory('Umum');
      setDescription('');
      setSortOrder(1);
      setIsActive(true);
    }
  }, [initialData, defaultPlatform, isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    try {
      await onSubmit({
        platform,
        title,
        category,
        description,
        sortOrder: Number(sortOrder) || 0,
        isActive,
      });
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={initialData ? 'Edit Fitur Platform' : 'Tambah Fitur Platform'}
      subtitle="Fitur aktif tampil di halaman Unduh Aplikasi."
      size="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Select
            label="Platform"
            value={platform}
            onChange={(e) => setPlatform(e.target.value as PlatformType)}
            options={[
              { value: 'WEB', label: 'Website (Bilah Kiri)' },
              { value: 'MOBILE', label: 'Mobile (Bilah Kanan)' },
            ]}
          />
          <Input
            label="Kategori"
            placeholder="cth: Insiden, CAPA, Inspeksi"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          />
        </div>

        <Input
          label="Judul Fitur"
          placeholder="cth: Monitoring Board CAPA 5 Tahap"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />

        <div className="space-y-1.5">
          <label className="block text-sm font-medium text-text-heading">
            Deskripsi Fitur
          </label>
          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Jelaskan manfaat fitur secara singkat..."
            required
            className="w-full rounded-lg border border-border-input bg-white px-4 py-2.5 text-sm text-text-heading placeholder:text-text-muted focus:border-brand-primary focus:outline-none focus:ring-[3px] focus:ring-brand-primary/10"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
          <Input
            label="Urutan Tampil"
            type="number"
            min={0}
            value={sortOrder}
            onChange={(e) => setSortOrder(Number(e.target.value))}
          />

          <label className="flex items-center gap-2.5 rounded-xl border border-border-input bg-slate-50 px-4 py-3 cursor-pointer mt-5">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="h-4 w-4 rounded border-border-input text-brand-primary focus:ring-brand-primary"
            />
            <span className="text-xs font-semibold text-text-heading">
              Tampilkan di halaman Unduh Aplikasi
            </span>
          </label>
        </div>

        <div className="flex justify-end gap-3 pt-4 border-t border-border-input">
          <Button variant="outline" onClick={onClose}>
            Batal
          </Button>
          <Button type="submit" loading={submitting}>
            Simpan
          </Button>
        </div>
      </form>
    </Modal>
  );
}
