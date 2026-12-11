import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BarChart3, Check, UserPlus } from 'lucide-react';
import { Button, Input, Modal, Select } from '@/components/ui';
import { cn } from '@/lib/cn';
import { hasPermission } from '@/lib/rbac';
import { useAppStore } from '@/stores/useAppStore';
import { useCapaActors } from '../hooks/useCapaActors';
import { useCapaKanban } from '../hooks/useCapaKanban';
import { KanbanBoard } from '../components/KanbanBoard';

export function CapaKanbanPage() {
  const activeRole = useAppStore((s) => s.activeRole);
  const { groupedByStatus, isLoading, delegateCapa } = useCapaKanban();
  const actors = useCapaActors();
  const canDelegate = hasPermission(activeRole, 'DELEGATE_CAPA');
  const openCapas = groupedByStatus.OPEN;

  const [assignModalOpen, setAssignModalOpen] = useState(false);
  const [selectedCapaId, setSelectedCapaId] = useState('');
  const [selectedActorId, setSelectedActorId] = useState('');
  const [assignNotes, setAssignNotes] = useState('');

  const handleOpenAssignModal = () => {
    setSelectedCapaId(openCapas[0]?.id ?? '');
    setSelectedActorId(actors[0]?.id ?? '');
    setAssignNotes('');
    setAssignModalOpen(true);
  };

  // Daftar eksekutor dimuat async; pilih default begitu data tersedia.
  useEffect(() => {
    if (assignModalOpen && !selectedActorId && actors.length > 0) {
      setSelectedActorId(actors[0].id);
    }
  }, [assignModalOpen, selectedActorId, actors]);

  const handleSubmitAssign = async (e: React.FormEvent) => {
    e.preventDefault();
    const actor = actors.find((a) => a.id === selectedActorId);
    if (!selectedCapaId || !actor) return;
    const updated = await delegateCapa(
      selectedCapaId,
      actor.id,
      actor.name,
      assignNotes
    );
    if (updated) setAssignModalOpen(false);
  };

  return (
    <div className="app-workspace theme-luxe relative isolate -m-4 min-h-[calc(100vh-4rem)] space-y-4 p-4 sm:-m-6 sm:p-6 lg:-m-8 lg:p-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-text-heading">
            Monitoring CAPA
          </h1>
          <p className="mt-1 text-xs text-text-muted">
            Pantau progres delegasi, pengerjaan, dan verifikasi CAPA.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {canDelegate && openCapas.length > 0 && (
            <Button onClick={handleOpenAssignModal}>
              <UserPlus className="h-4 w-4" />
              Tugaskan ({openCapas.length})
            </Button>
          )}
          <Link to="/capa">
            <Button variant="outline">
              <BarChart3 className="h-4 w-4" />
              Dashboard CAPA
            </Button>
          </Link>
        </div>
      </div>

      {isLoading ? (
        <div className="rounded-2xl border border-emerald-900/10 bg-white/80 py-12 text-center text-sm text-text-muted shadow-[0_4px_20px_-4px_rgba(22,62,41,0.06)] backdrop-blur-md">
          Memuat data CAPA...
        </div>
      ) : (
        <KanbanBoard />
      )}

      {/* Quick Tugaskan Modal */}
      <Modal
        isOpen={assignModalOpen}
        onClose={() => setAssignModalOpen(false)}
        title="Tugaskan CAPA ke Eksekutor"
        subtitle="Pilih tugas berstatus OPEN dan tentukan eksekutornya."
        size="lg"
      >
        <form onSubmit={handleSubmitAssign} className="space-y-4">
          <Select
            label="Pilih Tugas CAPA (Status OPEN)"
            value={selectedCapaId}
            onChange={(e) => setSelectedCapaId(e.target.value)}
            options={openCapas.map((c) => ({
              value: c.id,
              label: `${c.capaCode} — ${c.department} (${c.description.slice(0, 52)}...)`,
            }))}
            required
          />

          <div className="space-y-2">
            <label className="block text-sm font-medium text-text-heading">
              Pilih Eksekutor
            </label>
            {actors.length === 0 && (
              <p className="text-xs text-text-muted">
                Memuat daftar eksekutor...
              </p>
            )}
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
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-text-heading truncate">
                        {actor.name}
                      </p>
                      <p className="text-[11px] text-text-muted truncate">
                        {actor.department}
                      </p>
                    </div>
                    {isSelected && (
                      <Check className="h-4 w-4 text-brand-primary shrink-0 mt-0.5" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <Input
            label="Catatan Penugasan (Opsional)"
            placeholder="Instruksi singkat untuk eksekutor..."
            value={assignNotes}
            onChange={(e) => setAssignNotes(e.target.value)}
          />

          <div className="flex justify-end gap-3 pt-3 border-t border-border-input">
            <Button variant="outline" onClick={() => setAssignModalOpen(false)}>
              Batal
            </Button>
            <Button type="submit" disabled={!selectedCapaId || !selectedActorId}>
              Tugaskan
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
