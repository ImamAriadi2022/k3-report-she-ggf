import { useMemo } from 'react';
import { useAppStore } from '@/stores/useAppStore';
import { capaService } from '../services/capaService';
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
  const bumpDataVersion = useAppStore((s) => s.bumpDataVersion);
  const showToast = useAppStore((s) => s.showToast);
  const activeRole = useAppStore((s) => s.activeRole);
  const currentUser = useAppStore((s) => s.currentUser);

  const capas = useMemo(() => {
    void dataVersion;
    return capaService.getAll();
  }, [dataVersion]);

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

  const delegateCapa = (
    id: string,
    assigneeId: string,
    assigneeName: string,
    notes?: string
  ) => {
    const updated = capaService.delegate(
      id,
      assigneeId,
      assigneeName,
      currentUser.name,
      activeRole,
      notes
    );
    bumpDataVersion();
    showToast(
      `CAPA ${updated?.capaCode ?? ''} ditugaskan ke ${assigneeName}.`,
      'success'
    );
  };

  const approveVerification = (id: string, notes: string) => {
    const updated = capaService.verifyApprove(
      id,
      notes,
      currentUser.name,
      activeRole
    );
    bumpDataVersion();
    showToast(`CAPA ${updated?.capaCode ?? ''} telah diverifikasi.`, 'success');
  };

  const rejectVerification = (id: string, revisionNote: string) => {
    const updated = capaService.verifyReject(
      id,
      revisionNote,
      currentUser.name,
      activeRole
    );
    bumpDataVersion();
    showToast(
      `CAPA ${updated?.capaCode ?? ''} dikembalikan untuk revisi.`,
      'warning'
    );
  };

  return {
    capas,
    groupedByStatus,
    delegateCapa,
    approveVerification,
    rejectVerification,
  };
}
