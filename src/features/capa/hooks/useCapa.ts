import { useMemo } from 'react';
import { getApiErrorMessage } from '@/lib/api';
import { useApiQuery } from '@/lib/useApiQuery';
import { useAppStore } from '@/stores/useAppStore';
import { capaService, normalizeCapas } from '../services/capaService';
import type { CapaItem, CreateCapaInput } from '../types';

export function useCapa() {
  const dataVersion = useAppStore((s) => s.dataVersion);
  const isAuthenticated = useAppStore((s) => s.isAuthenticated);
  const bumpDataVersion = useAppStore((s) => s.bumpDataVersion);
  const showToast = useAppStore((s) => s.showToast);
  const activeRole = useAppStore((s) => s.activeRole);
  const currentUser = useAppStore((s) => s.currentUser);

  const { data: cachedCapas, isLoading } = useApiQuery<CapaItem[]>(
    '/capas',
    {
      enabled: isAuthenticated,
      refreshKey: dataVersion,
      select: (data) => normalizeCapas(data as CapaItem[]),
      onError: (error) => showToast(getApiErrorMessage(error), 'error'),
    }
  );
  const capas = cachedCapas ?? [];

  const logs = useMemo(
    () =>
      capas
        .flatMap((capa) => capa.logs ?? [])
        .sort(
          (a, b) =>
            new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
        ),
    [capas]
  );

  const getCapasByIncident = (incidentId: string) =>
    capas.filter((capa) => capa.incidentId === incidentId);

  const myTasks = useMemo(() => {
    if (activeRole === 'K3_SUPER') {
      return capas.filter((capa) => capa.assigneeId);
    }

    return capas.filter((capa) => capa.assigneeId === currentUser.id);
  }, [capas, activeRole, currentUser.id]);

  const createCapa = async (
    input: Omit<CreateCapaInput, 'createdBy' | 'actorRole'>
  ): Promise<CapaItem | null> => {
    try {
      const created = await capaService.create({
        ...input,
        createdBy: currentUser.name,
        actorRole: activeRole,
      });
      bumpDataVersion();
      showToast(`CAPA ${created.capaCode} berhasil dibuat.`, 'success');
      return created;
    } catch (error) {
      showToast(getApiErrorMessage(error), 'error');
      return null;
    }
  };

  const createCapaFromInspection = async (
    inspectionId: string,
    input: {
      description: string;
      dueDate: string;
      department: string;
      priority?: CapaItem['priority'];
    }
  ): Promise<CapaItem | null> => {
    try {
      const created = await capaService.createFromInspection(inspectionId, {
        description: input.description,
        dueDate: input.dueDate,
        department: input.department,
        priority: input.priority,
        createdBy: currentUser.name,
        actorRole: activeRole,
      });
      bumpDataVersion();
      showToast(`CAPA ${created.capaCode} berhasil dibuat.`, 'success');
      return created;
    } catch (error) {
      showToast(getApiErrorMessage(error), 'error');
      return null;
    }
  };

  const startWork = async (id: string): Promise<CapaItem | null> => {
    try {
      const updated = await capaService.startWork(
        id,
        currentUser.name,
        activeRole
      );
      bumpDataVersion();
      showToast(`Tugas ${updated.capaCode} dimulai.`, 'info');
      return updated;
    } catch (error) {
      showToast(getApiErrorMessage(error), 'error');
      return null;
    }
  };

  const submitEvidence = async (
    id: string,
    photoDataUrl: string,
    photoFileName: string,
    notes: string
  ): Promise<CapaItem | null> => {
    try {
      const updated = await capaService.submitEvidence(
        id,
        photoDataUrl,
        photoFileName,
        notes,
        currentUser.name,
        activeRole
      );
      bumpDataVersion();
      showToast(
        `Foto bukti ${updated.capaCode} dikirim untuk verifikasi.`,
        'success'
      );
      return updated;
    } catch (error) {
      showToast(getApiErrorMessage(error), 'error');
      return null;
    }
  };

  return {
    capas,
    logs,
    myTasks,
    isLoading,
    getCapasByIncident,
    createCapa,
    createCapaFromInspection,
    startWork,
    submitEvidence,
  };
}
