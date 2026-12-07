import { useMemo } from 'react';
import { useAppStore } from '@/stores/useAppStore';
import { capaService } from '../services/capaService';
import type { CreateCapaInput } from '../types';

export function useCapa() {
  const dataVersion = useAppStore((s) => s.dataVersion);
  const bumpDataVersion = useAppStore((s) => s.bumpDataVersion);
  const showToast = useAppStore((s) => s.showToast);
  const activeRole = useAppStore((s) => s.activeRole);
  const currentUser = useAppStore((s) => s.currentUser);

  const capas = useMemo(() => {
    void dataVersion;
    return capaService.getAll();
  }, [dataVersion]);

  const logs = useMemo(() => {
    void dataVersion;
    return capaService.getLogs();
  }, [dataVersion]);

  const getCapasByIncident = (incidentId: string) =>
    capas.filter((c) => c.incidentId === incidentId);

  const myTasks = useMemo(() => {
    if (activeRole === 'K3_SUPER') {
      return capas.filter((c) => c.assigneeId);
    }
    return capas.filter((c) => c.assigneeId === currentUser.id);
  }, [capas, activeRole, currentUser.id]);

  const createCapa = (
    input: Omit<CreateCapaInput, 'createdBy' | 'actorRole'>
  ) => {
    const created = capaService.create({
      ...input,
      createdBy: currentUser.name,
      actorRole: activeRole,
    });
    bumpDataVersion();
    showToast(`CAPA ${created.capaCode} berhasil dibuat.`, 'success');
    return created;
  };

  const startWork = (id: string) => {
    const updated = capaService.startWork(id, currentUser.name, activeRole);
    bumpDataVersion();
    showToast(`Tugas ${updated?.capaCode ?? ''} dimulai (IN_PROGRESS).`, 'info');
    return updated;
  };

  const submitEvidence = (
    id: string,
    photoDataUrl: string,
    photoFileName: string,
    notes: string
  ) => {
    const updated = capaService.submitEvidence(
      id,
      photoDataUrl,
      photoFileName,
      notes,
      currentUser.name,
      activeRole
    );
    bumpDataVersion();
    showToast(
      `Foto bukti untuk ${updated?.capaCode ?? ''} dikirim ke K3 Rep (NEED_VERIFICATION).`,
      'success'
    );
    return updated;
  };

  return {
    capas,
    logs,
    myTasks,
    getCapasByIncident,
    createCapa,
    startWork,
    submitEvidence,
  };
}
