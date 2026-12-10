import React, { useEffect, useState } from 'react';
import { FileDown, Plus, Trash2 } from 'lucide-react';
import { Button, Input, Modal, Select } from '@/components/ui';
import { DEPARTMENTS } from '@/mocks/seedData';
import { useAppStore } from '@/stores/useAppStore';
import type {
  DailyReport,
  DailyReportFormat,
  DailyReportInput,
  DailyReportTask,
  DailyTaskStatus,
} from '../types';

interface DailyReportFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialData: DailyReport | null;
  onSubmit: (
    data: DailyReportInput,
    autoExportPdf: boolean
  ) => Promise<unknown> | void;
}

const createEmptyTask = (): DailyReportTask => ({
  id: `task-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
  timeSlot: '08:00 - 10:00',
  activity: '',
  location: '',
  status: 'SELESAI',
});

const POINT_FIELD_TONES = {
  emerald: 'border-emerald-200 bg-emerald-50/40',
  amber: 'border-amber-200 bg-amber-50/40',
  blue: 'border-sky-200 bg-sky-50/40',
} as const;

function PointField({
  label,
  description,
  value,
  onChange,
  placeholder,
  tone,
  required = false,
}: {
  label: string;
  description: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  tone: keyof typeof POINT_FIELD_TONES;
  required?: boolean;
}) {
  return (
    <div className={`rounded-xl border p-4 space-y-2 ${POINT_FIELD_TONES[tone]}`}>
      <div>
        <label className="block text-sm font-semibold text-text-heading">
          {label}
          {required && <span className="text-red-500"> *</span>}
        </label>
        <p className="text-xs text-text-muted">{description}</p>
      </div>
      <textarea
        rows={4}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        required={required}
        className="w-full rounded-lg border border-border-input bg-white px-4 py-2.5 text-sm text-text-heading placeholder:text-text-muted focus:border-brand-primary focus:outline-none focus:ring-[3px] focus:ring-brand-primary/10"
      />
    </div>
  );
}

export function DailyReportFormModal({
  isOpen,
  onClose,
  initialData,
  onSubmit,
}: DailyReportFormModalProps) {
  const currentUser = useAppStore((s) => s.currentUser);
  const todayStr = new Date().toISOString().slice(0, 10);

  const [reportDate, setReportDate] = useState(todayStr);
  const [shift, setShift] = useState('Shift 1 (07:00 - 15:00)');
  const [authorName, setAuthorName] = useState(currentUser.name);
  const [authorNik, setAuthorNik] = useState(currentUser.nik);
  const [department, setDepartment] = useState(currentUser.department);
  const [reportFormat, setReportFormat] =
    useState<DailyReportFormat>('sections');
  const [summary, setSummary] = useState('');
  const [tasks, setTasks] = useState<DailyReportTask[]>([createEmptyTask()]);
  const [issues, setIssues] = useState('');
  const [nextDayPlan, setNextDayPlan] = useState('');
  const [autoExportPdf, setAutoExportPdf] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isSectioned = reportFormat === 'sections';

  useEffect(() => {
    if (initialData) {
      setReportDate(initialData.reportDate);
      setShift(initialData.shift);
      setAuthorName(initialData.authorName);
      setAuthorNik(initialData.authorNik);
      setDepartment(initialData.department);
      setReportFormat(initialData.reportFormat ?? 'legacy');
      setSummary(initialData.summary);
      setTasks(
        initialData.tasks.length > 0 ? initialData.tasks : [createEmptyTask()]
      );
      setIssues(initialData.issues);
      setNextDayPlan(initialData.nextDayPlan);
    } else {
      setReportDate(todayStr);
      setShift('Shift 1 (07:00 - 15:00)');
      setAuthorName(currentUser.name);
      setAuthorNik(currentUser.nik);
      setDepartment(currentUser.department);
      setReportFormat('sections');
      setSummary('');
      setTasks([createEmptyTask()]);
      setIssues('');
      setNextDayPlan('');
    }
    setAutoExportPdf(true);
  }, [initialData, isOpen, currentUser, todayStr]);

  const handleTaskChange = (
    index: number,
    field: keyof Omit<DailyReportTask, 'id'>,
    value: string
  ) => {
    setTasks((prev) =>
      prev.map((item, i) => (i === index ? { ...item, [field]: value } : item))
    );
  };

  const handleAddTask = () => {
    setTasks((prev) => [...prev, createEmptyTask()]);
  };

  const handleRemoveTask = (index: number) => {
    if (tasks.length <= 1) return;
    setTasks((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    setIsSubmitting(true);

    try {
      const result = await onSubmit(
        {
          reportDate,
          authorName,
          authorNik,
          department,
          shift,
          reportFormat,
          summary,
          tasks: isSectioned ? [] : tasks,
          issues,
          nextDayPlan,
        },
        autoExportPdf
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
      title={initialData ? 'Edit Daily Report' : 'Buat Daily Report'}
      subtitle="Laporan aktivitas harian dengan opsi ekspor PDF otomatis."
      size="xl"
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Input
            label="Tanggal"
            type="date"
            value={reportDate}
            onChange={(e) => setReportDate(e.target.value)}
            required
          />
          <Select
            label="Shift"
            value={shift}
            onChange={(e) => setShift(e.target.value)}
            options={[
              { value: 'Shift 1 (07:00 - 15:00)', label: 'Shift 1 (07:00 - 15:00)' },
              { value: 'Shift 2 (15:00 - 23:00)', label: 'Shift 2 (15:00 - 23:00)' },
              { value: 'Shift 3 (23:00 - 07:00)', label: 'Shift 3 (23:00 - 07:00)' },
              { value: 'Non-Shift (08:00 - 17:00)', label: 'Non-Shift (08:00 - 17:00)' },
            ]}
          />
          <Input
            label="Nama"
            value={authorName}
            onChange={(e) => setAuthorName(e.target.value)}
            required
          />
          <Select
            label="Departemen"
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
            options={[
              { value: 'Software Engineer', label: 'Software Engineer' },
              { value: 'Corporate HSE', label: 'Corporate HSE' },
              { value: 'HSE Area Canning', label: 'HSE Area Canning' },
              ...DEPARTMENTS.map((d) => ({ value: d, label: d })),
            ]}
          />
        </div>

        {isSectioned ? (
          <div className="space-y-3">
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 px-4 py-3 text-xs text-emerald-800">
              Format baru: ringkasan tiga bagian tanpa rincian aktivitas per jam.
            </div>

            <PointField
              label="Achievement"
              description="Sistem atau hasil yang sudah berjalan. Tulis satu poin per baris."
              value={summary}
              onChange={setSummary}
              placeholder="• Dashboard Insiden live..."
              tone="emerald"
              required
            />

            <PointField
              label="Kendala"
              description="Revisi atau hambatan yang ditemukan. Tulis satu poin per baris."
              value={issues}
              onChange={setIssues}
              placeholder="• Peta perlu dipindahkan ke atas..."
              tone="amber"
            />

            <PointField
              label="Yang dikerjakan hari ini"
              description="Pekerjaan konkret yang diselesaikan. Tulis satu poin per baris."
              value={nextDayPlan}
              onChange={setNextDayPlan}
              placeholder="• Finalisasi peta hotspot..."
              tone="blue"
            />
          </div>
        ) : (
          <>
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-text-heading">
                Ringkasan Harian
              </label>
              <textarea
                rows={2}
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                placeholder="Ringkasan fokus pekerjaan hari ini..."
                required
                className="w-full rounded-lg border border-border-input bg-white px-4 py-2.5 text-sm text-text-heading placeholder:text-text-muted focus:border-brand-primary focus:outline-none focus:ring-[3px] focus:ring-brand-primary/10"
              />
            </div>

            {/* Dynamic Daily Activities */}
            <div className="border-t border-border-input pt-4 space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold uppercase tracking-wider text-brand-primary">
                  Daftar Aktivitas ({tasks.length})
                </p>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={handleAddTask}
                >
                  <Plus className="h-3.5 w-3.5" />
                  Tambah Aktivitas
                </Button>
              </div>

              <div className="space-y-3">
                {tasks.map((task, idx) => (
                  <div
                    key={task.id}
                    className="rounded-xl border border-border-input bg-slate-50/70 p-3.5 space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-text-heading">
                        Aktivitas #{idx + 1}
                      </span>
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        disabled={tasks.length <= 1}
                        onClick={() => handleRemoveTask(idx)}
                        className="h-7 px-2 text-red-600 hover:bg-red-50 disabled:opacity-40"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                      <div className="sm:col-span-3">
                        <Input
                          label="Waktu"
                          placeholder="08:00 - 10:00"
                          value={task.timeSlot}
                          onChange={(e) =>
                            handleTaskChange(idx, 'timeSlot', e.target.value)
                          }
                          required
                        />
                      </div>
                      <div className="sm:col-span-4">
                        <Input
                          label="Aktivitas"
                          placeholder="Deskripsi pekerjaan..."
                          value={task.activity}
                          onChange={(e) =>
                            handleTaskChange(idx, 'activity', e.target.value)
                          }
                          required
                        />
                      </div>
                      <div className="sm:col-span-3">
                        <Input
                          label="Lokasi"
                          placeholder="Area / Gedung"
                          value={task.location}
                          onChange={(e) =>
                            handleTaskChange(idx, 'location', e.target.value)
                          }
                          required
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <Select
                          label="Status"
                          value={task.status}
                          onChange={(e) =>
                            handleTaskChange(
                              idx,
                              'status',
                              e.target.value as DailyTaskStatus
                            )
                          }
                          options={[
                            { value: 'SELESAI', label: 'Selesai' },
                            { value: 'PROGRES', label: 'Progres' },
                            { value: 'TERTUNDA', label: 'Tertunda' },
                          ]}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-text-heading">
                  Kendala &amp; Catatan
                </label>
                <textarea
                  rows={2}
                  value={issues}
                  onChange={(e) => setIssues(e.target.value)}
                  placeholder="Kendala di lapangan (jika ada)..."
                  className="w-full rounded-lg border border-border-input bg-white px-4 py-2.5 text-sm text-text-heading placeholder:text-text-muted focus:border-brand-primary focus:outline-none focus:ring-[3px] focus:ring-brand-primary/10"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-text-heading">
                  Rencana Hari Berikutnya
                </label>
                <textarea
                  rows={2}
                  value={nextDayPlan}
                  onChange={(e) => setNextDayPlan(e.target.value)}
                  placeholder="Target pekerjaan besok..."
                  className="w-full rounded-lg border border-border-input bg-white px-4 py-2.5 text-sm text-text-heading placeholder:text-text-muted focus:border-brand-primary focus:outline-none focus:ring-[3px] focus:ring-brand-primary/10"
                />
              </div>
            </div>
          </>
        )}

        {/* Auto-export PDF toggle */}
        <label className="flex items-center gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50/50 px-4 py-3 cursor-pointer">
          <input
            type="checkbox"
            checked={autoExportPdf}
            onChange={(e) => setAutoExportPdf(e.target.checked)}
            className="h-4 w-4 rounded border-border-input text-brand-primary focus:ring-brand-primary"
          />
          <FileDown className="h-4 w-4 text-brand-primary shrink-0" />
          <span className="text-xs font-semibold text-text-heading">
            Auto export ke PDF saat laporan disimpan
          </span>
        </label>

        <div className="flex items-center justify-end gap-3 pt-4 border-t border-border-input">
          <Button variant="outline" onClick={onClose}>
            Batal
          </Button>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting
              ? 'Menyimpan...'
              : autoExportPdf
              ? 'Simpan & Export PDF'
              : 'Simpan'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
