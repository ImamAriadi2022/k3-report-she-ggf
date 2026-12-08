import React, { useEffect, useState } from 'react';
import { Button, Input, Modal, Select } from '@/components/ui';
import { cn } from '@/lib/cn';
import { useMasterAreas } from '@/features/master-area';
import { useAppStore } from '@/stores/useAppStore';
import {
  INSPECTION_CATEGORY_META,
  type ChecklistAnswer,
  type CreateInspectionInput,
  type InspectionCategory,
  type InspectionCheckItem,
} from '../types';

interface InspectionFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: CreateInspectionInput) => Promise<unknown> | void;
}

function buildItemsForCategory(category: InspectionCategory): InspectionCheckItem[] {
  return INSPECTION_CATEGORY_META[category].defaultQuestions.map((q, idx) => ({
    id: `chk-${Date.now()}-${idx}`,
    question: q,
    answer: 'AMAN',
    notes: '',
  }));
}

export function InspectionFormModal({
  isOpen,
  onClose,
  onSubmit,
}: InspectionFormModalProps) {
  const activeRole = useAppStore((s) => s.activeRole);
  const currentUser = useAppStore((s) => s.currentUser);
  const { activeAreas, myActiveAreas } = useMasterAreas();

  const selectableAreas = activeRole === 'K3_REP' ? myActiveAreas : activeAreas;
  const todayStr = new Date().toISOString().slice(0, 10);

  const [inspectionDate, setInspectionDate] = useState(todayStr);
  const [category, setCategory] = useState<InspectionCategory>('SAFETY_PATROL');
  const [areaId, setAreaId] = useState(selectableAreas[0]?.id ?? '');
  const [items, setItems] = useState<InspectionCheckItem[]>(() =>
    buildItemsForCategory('SAFETY_PATROL')
  );
  const [summaryNotes, setSummaryNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setInspectionDate(todayStr);
      setCategory('SAFETY_PATROL');
      setAreaId(selectableAreas[0]?.id ?? '');
      setItems(buildItemsForCategory('SAFETY_PATROL'));
      setSummaryNotes('');
    }
  }, [isOpen, todayStr]);

  // Area dimuat async dari API; lengkapi pilihan begitu data tersedia.
  useEffect(() => {
    if (isOpen && !areaId && selectableAreas.length > 0) {
      setAreaId(selectableAreas[0].id);
    }
  }, [isOpen, areaId, selectableAreas]);

  const handleCategoryChange = (nextCategory: InspectionCategory) => {
    setCategory(nextCategory);
    setItems(buildItemsForCategory(nextCategory));
  };

  const handleAnswerChange = (index: number, answer: ChecklistAnswer) => {
    setItems((prev) =>
      prev.map((item, i) => (i === index ? { ...item, answer } : item))
    );
  };

  const handleNoteChange = (index: number, notes: string) => {
    setItems((prev) =>
      prev.map((item, i) => (i === index ? { ...item, notes } : item))
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    const selectedArea = selectableAreas.find((a) => a.id === areaId);
    if (!selectedArea) return;

    setIsSubmitting(true);

    try {
      const result = await onSubmit({
        inspectionDate,
        category,
        areaId: selectedArea.id,
        areaName: selectedArea.areaName,
        inspectorName: currentUser.name,
        inspectorNik: currentUser.nik,
        items,
        summaryNotes,
      });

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
      title="Buat Laporan Inspeksi"
      subtitle="Isi checklist kondisi lapangan."
      size="xl"
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Input
            label="Tanggal Inspeksi"
            type="date"
            value={inspectionDate}
            onChange={(e) => setInspectionDate(e.target.value)}
            required
          />
          <Select
            label="Kategori Checklist"
            value={category}
            onChange={(e) =>
              handleCategoryChange(e.target.value as InspectionCategory)
            }
            options={Object.entries(INSPECTION_CATEGORY_META).map(([key, meta]) => ({
              value: key,
              label: meta.label,
            }))}
          />
          <Select
            label="Area Pabrik"
            value={areaId}
            onChange={(e) => setAreaId(e.target.value)}
            placeholder="Pilih Area"
            options={selectableAreas.map((a) => ({
              value: a.id,
              label: `${a.areaName} (${a.areaCode})`,
            }))}
            required
          />
        </div>

        {/* Checklist Items */}
        <div className="space-y-3 border-t border-border-input pt-4">
          <p className="text-xs font-bold uppercase tracking-wider text-brand-primary">
            Daftar Pengecekan ({items.length} Poin)
          </p>

          <div className="space-y-3">
            {items.map((item, idx) => (
              <div
                key={item.id}
                className="rounded-xl border border-border-input bg-slate-50/70 p-4 space-y-3"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <p className="text-sm font-medium text-text-heading">
                    {idx + 1}. {item.question}
                  </p>
                  <div className="inline-flex rounded-lg border border-border-input bg-white p-1 shrink-0">
                    {(
                      [
                        { value: 'AMAN', label: 'Aman' },
                        { value: 'TIDAK_AMAN', label: 'Tidak Aman' },
                        { value: 'NA', label: 'N/A' },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => handleAnswerChange(idx, opt.value)}
                        className={cn(
                          'rounded-md px-3 py-1 text-xs font-semibold transition-colors',
                          item.answer === opt.value
                            ? opt.value === 'AMAN'
                              ? 'bg-brand-primary text-white'
                              : opt.value === 'TIDAK_AMAN'
                              ? 'bg-red-600 text-white'
                              : 'bg-slate-600 text-white'
                            : 'text-text-muted hover:text-text-heading'
                        )}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                {item.answer === 'TIDAK_AMAN' && (
                  <Input
                    placeholder="Jelaskan temuan tidak aman di lapangan..."
                    value={item.notes || ''}
                    onChange={(e) => handleNoteChange(idx, e.target.value)}
                    required
                  />
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="block text-sm font-medium text-text-heading">
            Catatan Tambahan
          </label>
          <textarea
            rows={2}
            value={summaryNotes}
            onChange={(e) => setSummaryNotes(e.target.value)}
            placeholder="Ringkasan hasil inspeksi..."
            className="w-full rounded-lg border border-border-input bg-white px-4 py-2.5 text-sm text-text-heading placeholder:text-text-muted focus:border-brand-primary focus:outline-none focus:ring-[3px] focus:ring-brand-primary/10"
          />
        </div>

        <div className="flex justify-end gap-3 pt-4 border-t border-border-input">
          <Button variant="outline" onClick={onClose}>
            Batal
          </Button>
          <Button
            type="submit"
            disabled={selectableAreas.length === 0 || isSubmitting}
          >
            {isSubmitting ? 'Menyimpan...' : 'Simpan Inspeksi'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
