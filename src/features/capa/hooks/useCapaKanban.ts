import { useMemo } from 'react';
import { getApiErrorMessage } from '@/lib/api';
import { useApiQuery } from '@/lib/useApiQuery';
import { useAppStore } from '@/stores/useAppStore';
import { capaService, normalizeCapas } from '../services/capaService';
import type { CapaItem, CapaStatus } from '../types';

export const KANBAN_COLUMNS: {
  status: CapaStatus;
  label: string;
  accentClass: string;
}[] = [
  { status: 'OPEN', label: 'OPEN', accentClass: 'border-t-sky-500' },
  { status: 'DELEGATED', label: 'DELEGATED', accentClass: 'border-t-purple-500' },
  { status: 'IN_PROGRESS', label: 'IN PROGRESS', accentClass: 'border-t-amber-500' },
  {
    status: 'NEED_VERIFICATION',
    label: 'NEED VERIFICATION',
    accentClass: 'border-t-orange-500',
  },
  { status: 'CLOSED', label: 'CLOSED', accentClass: 'border-t-brand-primary' },
];

export function useCapaKanban() {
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

  const groupedByStatus = useMemo(() => {
    const map: Record<CapaStatus, CapaItem[]> = {
      OPEN: [],
      DELEGATED: [],
      IN_PROGRESS: [],
      NEED_VERIFICATION: [],
      CLOSED: [],
    };

    capas.forEach((item) => {
      map[item.status]?.push(item);
    });

    return map;
  }, [capas]);

  const delegateCapa = async (
    id: string,
    assigneeId: string,
    assigneeName: string,
    notes?: string
  ): Promise<CapaItem | null> => {
    try {
      const updated = await capaService.delegate(
        id,
        assigneeId,
        assigneeName,
        currentUser.name,
        activeRole,
        notes
      );
      bumpDataVersion();
      showToast(
        `CAPA ${updated.capaCode} ditugaskan ke ${assigneeName}.`,
        'success'
      );
      return updated;
    } catch (error) {
      showToast(getApiErrorMessage(error), 'error');
      return null;
    }
  };

  const approveVerification = async (
    id: string,
    notes: string
  ): Promise<CapaItem | null> => {
    try {
      const updated = await capaService.verifyApprove(
        id,
        notes,
        currentUser.name,
        activeRole
      );
      bumpDataVersion();
      showToast(`CAPA ${updated.capaCode} telah diverifikasi.`, 'success');
      return updated;
    } catch (error) {
      showToast(getApiErrorMessage(error), 'error');
      return null;
    }
  };

  const rejectVerification = async (
    id: string,
    revisionNote: string
  ): Promise<CapaItem | null> => {
    try {
      const updated = await capaService.verifyReject(
        id,
        revisionNote,
        currentUser.name,
        activeRole
      );
      bumpDataVersion();
      showToast(
        `CAPA ${updated.capaCode} dikembalikan untuk revisi.`,
        'warning'
      );
      return updated;
    } catch (error) {
      showToast(getApiErrorMessage(error), 'error');
      return null;
    }
  };

  return {
    capas,
    groupedByStatus,
    isLoading,
    delegateCapa,
    approveVerification,
    rejectVerification,
  };
}
