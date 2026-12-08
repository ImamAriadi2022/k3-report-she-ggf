import React, { useEffect, useState } from 'react';
import { Camera, Upload } from 'lucide-react';
import { Button, Modal } from '@/components/ui';
import type { CapaItem } from '../types';

interface PhotoEvidenceModalProps {
  isOpen: boolean;
  onClose: () => void;
  capa: CapaItem | null;
  onSubmit: (
    capaId: string,
    photoDataUrl: string,
    photoFileName: string,
    notes: string
  ) => Promise<unknown> | void;
}

export function PhotoEvidenceModal({
  isOpen,
  onClose,
  capa,
  onSubmit,
}: PhotoEvidenceModalProps) {
  const [previewUrl, setPreviewUrl] = useState('');
  const [persistedDataUrl, setPersistedDataUrl] = useState('');
  const [fileName, setFileName] = useState('');
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setPreviewUrl('');
      setPersistedDataUrl('');
      setFileName('');
      setNotes('');
    }
  }, [isOpen]);

  useEffect(() => {
    return () => {
      if (previewUrl.startsWith('blob:')) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const objectUrl = URL.createObjectURL(file);
    setPreviewUrl(objectUrl);
    setFileName(file.name);

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPersistedDataUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!capa || !persistedDataUrl || isSubmitting) return;

    setIsSubmitting(true);

    try {
      const result = await onSubmit(
        capa.id,
        persistedDataUrl,
        fileName,
        notes
      );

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
      title="Unggah Foto Bukti"
      subtitle={capa ? capa.capaCode : undefined}
      size="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {capa && (
          <div className="rounded-xl bg-slate-50 border border-border-input p-3.5 text-xs space-y-1">
            <p className="font-bold text-text-heading">{capa.description}</p>
            <p className="text-text-muted">
              Departemen: {capa.department} • Due Date: {capa.dueDate}
            </p>
          </div>
        )}

        <div className="space-y-2">
          <label className="block text-sm font-medium text-text-heading">
            Foto Bukti Perbaikan
          </label>
          <label className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-border-input bg-slate-50/70 p-6 cursor-pointer transition-colors hover:border-brand-primary hover:bg-emerald-50/30">
            <Camera className="h-8 w-8 text-brand-primary mb-2" />
            <span className="text-sm font-semibold text-text-heading">
              {fileName ? fileName : 'Pilih foto bukti (JPG / PNG)'}
            </span>
            <input
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
              required={!persistedDataUrl}
            />
          </label>

          {previewUrl && (
            <div className="rounded-xl border border-border-input overflow-hidden bg-slate-100">
              <img
                src={previewUrl}
                alt="Preview bukti tindak lanjut"
                className="max-h-64 w-full object-contain mx-auto"
              />
            </div>
          )}
        </div>

        <div className="space-y-1.5">
          <label className="block text-sm font-medium text-text-heading">
            Catatan Pengerjaan
          </label>
          <textarea
            rows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Jelaskan pekerjaan perbaikan yang telah diselesaikan..."
            required
            className="w-full rounded-lg border border-border-input bg-white px-4 py-3 text-sm text-text-heading placeholder:text-text-muted focus:border-brand-primary focus:outline-none focus:ring-[3px] focus:ring-brand-primary/10"
          />
        </div>

        <div className="flex justify-end gap-3 pt-4 border-t border-border-input">
          <Button variant="outline" onClick={onClose}>
            Batal
          </Button>
          <Button
            type="submit"
            disabled={!persistedDataUrl || isSubmitting}
          >
            <Upload className="h-4 w-4" />
            {isSubmitting ? 'Mengirim...' : 'Kirim Bukti'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
