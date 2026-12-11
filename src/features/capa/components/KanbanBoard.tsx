import React, { useEffect, useState } from 'react';
import { Check, CheckCircle2, RotateCcw, UserPlus } from 'lucide-react';
import { Badge, Button, Input, Modal } from '@/components/ui';
import { cn } from '@/lib/cn';
import { hasPermission } from '@/lib/rbac';
import { useAppStore } from '@/stores/useAppStore';
import { useCapaActors } from '../hooks/useCapaActors';
import { KANBAN_COLUMNS, useCapaKanban } from '../hooks/useCapaKanban';
import type { CapaItem } from '../types';
import { KanbanCard } from './KanbanCard';

function getInitials(name: string): string {
  return name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

const COLUMN_ACCENT_MAP: Record<string, string> = {
  OPEN: 'bg-sky-500',
  DELEGATED: 'bg-violet-500',
  IN_PROGRESS: 'bg-amber-500',
  NEED_VERIFICATION: 'bg-orange-500',
  CLOSED: 'bg-[#84B819]',
};

export function KanbanBoard() {
  const activeRole = useAppStore((s) => s.activeRole);
  const {
    groupedByStatus,
    delegateCapa,
    approveVerification,
    rejectVerification,
  } = useCapaKanban();
  const actors = useCapaActors();

  const canDelegate = hasPermission(activeRole, 'DELEGATE_CAPA');
  const canVerify = hasPermission(activeRole, 'VERIFY_CAPA');

  const [selectedCapa, setSelectedCapa] = useState<CapaItem | null>(null);
  const [selectedActorId, setSelectedActorId] = useState('');
  const [assignNotes, setAssignNotes] = useState('');
  const [verifyNotes, setVerifyNotes] = useState('');
  const [rejectMode, setRejectMode] = useState(false);

  const handleOpenCard = (capa: CapaItem) => {
    setSelectedCapa(capa);
    setSelectedActorId(capa.assigneeId || actors[0]?.id || '');
    setAssignNotes('');
    setVerifyNotes('');
    setRejectMode(false);
  };

  // Daftar eksekutor dimuat async; lengkapi pilihan default saat data tiba.
  useEffect(() => {
    if (selectedCapa && !selectedActorId && actors.length > 0) {
      setSelectedActorId(actors[0].id);
    }
  }, [selectedCapa, selectedActorId, actors]);

  const handleDelegateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCapa) return;
    const actor = actors.find((a) => a.id === selectedActorId);
    if (!actor) return;
    const updated = await delegateCapa(
      selectedCapa.id,
      actor.id,
      actor.name,
      assignNotes
    );
    if (updated) setSelectedCapa(null);
  };

  const handleApprovePhoto = async () => {
    if (!selectedCapa) return;
    const updated = await approveVerification(selectedCapa.id, verifyNotes);
    if (updated) setSelectedCapa(null);
  };

  const handleRejectPhoto = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCapa || !verifyNotes.trim()) return;
    const updated = await rejectVerification(selectedCapa.id, verifyNotes);
    if (updated) setSelectedCapa(null);
  };

  const canAssignSelected =
    selectedCapa &&
    canDelegate &&
    (selectedCapa.status === 'OPEN' || selectedCapa.status === 'DELEGATED');

  return (
    <>
      <div className="grid grid-cols-1 items-start gap-3 md:grid-cols-2 xl:grid-cols-5">
        {KANBAN_COLUMNS.map((col) => {
          const items = groupedByStatus[col.status];
          return (
            <div
              key={col.status}
              className="relative min-h-[420px] space-y-3 overflow-hidden rounded-2xl border border-emerald-900/10 bg-white/80 p-3 pt-4 shadow-[0_4px_20px_-4px_rgba(22,62,41,0.06)] backdrop-blur-md"
            >
              <span
                aria-hidden="true"
                className={`absolute inset-x-0 top-0 h-1 ${COLUMN_ACCENT_MAP[col.status] ?? 'bg-emerald-600'}`}
              />
              <div className="flex items-center justify-between px-1">
                <h3 className="text-xs font-bold tracking-wide text-text-heading">
                  {col.label}
                </h3>
                <Badge variant="default">{items.length}</Badge>
              </div>

              <div className="space-y-3">
                {items.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-border-input py-8 text-center text-xs text-text-muted">
                    Belum ada tugas
                  </div>
                ) : (
                  items.map((item) => (
                    <KanbanCard
                      key={item.id}
                      capa={item}
                      canDelegate={canDelegate}
                      canVerify={canVerify}
                      onClick={handleOpenCard}
                    />
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Contextual Action / Detail Modal */}
      <Modal
        isOpen={Boolean(selectedCapa)}
        onClose={() => setSelectedCapa(null)}
        title={selectedCapa ? `${selectedCapa.capaCode} — ${selectedCapa.status}` : ''}
        subtitle={
          selectedCapa
            ? `Insiden: ${selectedCapa.incidentCode} • Dept: ${selectedCapa.department}`
            : undefined
        }
        size="lg"
      >
        {selectedCapa && (
          <div className="space-y-5">
            <div className="rounded-xl border border-border-input bg-slate-50 p-4 space-y-2 text-sm">
              <p className="font-semibold text-text-heading">{selectedCapa.description}</p>
              <div className="flex flex-wrap gap-4 text-xs text-text-muted pt-1">
                <span>Due Date: {selectedCapa.dueDate}</span>
                <span>Dibuat oleh: {selectedCapa.createdBy}</span>
                {selectedCapa.assigneeName && (
                  <span>Eksekutor: {selectedCapa.assigneeName}</span>
                )}
              </div>
            </div>

            {/* Case 1: OPEN or DELEGATED + LEADER_DEPT / K3_SUPER => Pick Eksekutor & Tugaskan */}
            {canAssignSelected && (
              <form
                onSubmit={handleDelegateSubmit}
                className="space-y-4 border-t border-border-input pt-4"
              >
                <p className="text-sm font-bold text-text-heading flex items-center gap-2">
                  <UserPlus className="h-4 w-4 text-brand-primary" />
                  {selectedCapa.status === 'DELEGATED'
                    ? 'Ganti Eksekutor'
                    : 'Tugaskan Eksekutor'}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {actors.map((actor) => {
                    const isSelected = actor.id === selectedActorId;
                    return (
                      <button
                        key={actor.id}
                        type="button"
                        onClick={() => setSelectedActorId(actor.id)}
                        className={cn(
                          'flex items-start justify-between gap-2 rounded-xl border p-3 text-left transition-all',
                          isSelected
                            ? 'border-brand-primary bg-emerald-50/70 ring-2 ring-brand-primary/15'
                            : 'border-border-input bg-white hover:bg-slate-50'
                        )}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div
                            className={cn(
                              'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-xs font-bold',
                              isSelected
                                ? 'bg-brand-primary text-white'
                                : 'bg-slate-100 text-text-heading'
                            )}
                          >
                            {getInitials(actor.name)}
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-text-heading truncate">
                              {actor.name}
                            </p>
                            <p className="text-[11px] text-text-muted truncate">
                              {actor.department}
                            </p>
                          </div>
                        </div>
                        {isSelected && (
                          <Check className="h-4 w-4 text-brand-primary shrink-0 mt-0.5" />
                        )}
                      </button>
                    );
                  })}
                </div>

                <Input
                  label="Catatan Penugasan (Opsional)"
                  placeholder="Instruksi singkat untuk eksekutor..."
                  value={assignNotes}
                  onChange={(e) => setAssignNotes(e.target.value)}
                />

                <div className="flex justify-end gap-3">
                  <Button variant="outline" onClick={() => setSelectedCapa(null)}>
                    Batal
                  </Button>
                  <Button type="submit">
                    {selectedCapa.status === 'DELEGATED'
                      ? 'Simpan Eksekutor'
                      : 'Tugaskan'}
                  </Button>
                </div>
              </form>
            )}

            {/* Case 2: NEED_VERIFICATION + Photo Preview + K3_REP / K3_SUPER Verification */}
            {(selectedCapa.status === 'NEED_VERIFICATION' ||
              selectedCapa.status === 'CLOSED') &&
              selectedCapa.evidencePhotoUrl && (
                <div className="space-y-3 border-t border-border-input pt-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-text-muted">
                    Foto Bukti ({selectedCapa.evidenceFileName})
                  </p>
                  <div className="rounded-xl border border-border-input overflow-hidden bg-slate-100">
                    <img
                      src={selectedCapa.evidencePhotoUrl}
                      alt="Bukti tindak lanjut CAPA"
                      className="max-h-72 w-full object-contain mx-auto"
                    />
                  </div>
                  {selectedCapa.evidenceNotes && (
                    <p className="text-xs text-text-heading bg-slate-50 rounded-lg p-3 border border-border-input">
                      <strong>Catatan Eksekutor:</strong> {selectedCapa.evidenceNotes}
                    </p>
                  )}
                </div>
              )}

            {selectedCapa.status === 'NEED_VERIFICATION' && canVerify && (
              <div className="space-y-4 border-t border-border-input pt-4">
                {!rejectMode ? (
                  <>
                    <div className="space-y-1.5">
                      <label className="block text-sm font-medium text-text-heading">
                        Catatan Verifikasi (Opsional)
                      </label>
                      <textarea
                        rows={2}
                        value={verifyNotes}
                        onChange={(e) => setVerifyNotes(e.target.value)}
                        placeholder="Catatan persetujuan K3..."
                        className="w-full rounded-lg border border-border-input bg-white px-4 py-2.5 text-sm focus:border-brand-primary focus:outline-none focus:ring-[3px] focus:ring-brand-primary/10"
                      />
                    </div>
                    <div className="flex flex-wrap justify-end gap-3">
                      <Button
                        variant="danger"
                        onClick={() => {
                          setRejectMode(true);
                          setVerifyNotes('');
                        }}
                      >
                        <RotateCcw className="h-4 w-4" />
                        Revisi
                      </Button>
                      <Button onClick={handleApprovePhoto}>
                        <CheckCircle2 className="h-4 w-4" />
                        Setujui
                      </Button>
                    </div>
                  </>
                ) : (
                  <form onSubmit={handleRejectPhoto} className="space-y-3">
                    <div className="space-y-1.5">
                      <label className="block text-sm font-medium text-red-700">
                        Catatan Revisi
                      </label>
                      <textarea
                        rows={3}
                        value={verifyNotes}
                        onChange={(e) => setVerifyNotes(e.target.value)}
                        placeholder="Jelaskan bagian yang perlu diperbaiki..."
                        required
                        className="w-full rounded-lg border border-red-300 bg-white px-4 py-2.5 text-sm focus:border-red-500 focus:outline-none focus:ring-[3px] focus:ring-red-500/10"
                      />
                    </div>
                    <div className="flex justify-end gap-3">
                      <Button variant="outline" onClick={() => setRejectMode(false)}>
                        Kembali
                      </Button>
                      <Button type="submit" variant="danger">
                        Kirim Revisi
                      </Button>
                    </div>
                  </form>
                )}
              </div>
            )}
          </div>
        )}
      </Modal>
    </>
  );
}
