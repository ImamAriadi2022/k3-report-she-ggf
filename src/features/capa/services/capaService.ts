import { generateCapaNumber } from '@/lib/number-generator';
import { getStorageItem, setStorageItem, STORAGE_KEYS } from '@/lib/storage';
import type { CapaItem, CapaLog, CapaStatus, CreateCapaInput } from '../types';

function appendLog(entry: Omit<CapaLog, 'id' | 'timestamp'>): void {
  const existingLogs = getStorageItem<CapaLog[]>(STORAGE_KEYS.CAPA_LOGS, []);
  const newLog: CapaLog = {
    id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    timestamp: new Date().toISOString(),
    ...entry,
  };
  setStorageItem(STORAGE_KEYS.CAPA_LOGS, [newLog, ...existingLogs]);
}

export const capaService = {
  getAll(): CapaItem[] {
    return getStorageItem<CapaItem[]>(STORAGE_KEYS.CAPAS, []);
  },

  getByIncidentId(incidentId: string): CapaItem[] {
    return this.getAll().filter((c) => c.incidentId === incidentId);
  },

  getLogs(): CapaLog[] {
    return getStorageItem<CapaLog[]>(STORAGE_KEYS.CAPA_LOGS, []);
  },

  create(input: CreateCapaInput): CapaItem {
    const existing = this.getAll();
    const nowIso = new Date().toISOString();
    const capaCode = generateCapaNumber(
      existing.map((c) => c.capaCode),
      nowIso
    );

    const newCapa: CapaItem = {
      id: `capa-${Date.now()}`,
      capaCode,
      incidentId: input.incidentId,
      incidentCode: input.incidentCode,
      description: input.description,
      dueDate: input.dueDate,
      department: input.department,
      priority: input.priority,
      status: 'OPEN',
      createdBy: input.createdBy,
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    setStorageItem(STORAGE_KEYS.CAPAS, [newCapa, ...existing]);
    appendLog({
      capaId: newCapa.id,
      capaCode: newCapa.capaCode,
      actorName: input.createdBy,
      actorRole: input.actorRole,
      action: `Membuat CAPA baru dari insiden ${input.incidentCode}`,
      toStatus: 'OPEN',
      notes: input.description,
    });

    return newCapa;
  },

  delegate(
    id: string,
    assigneeId: string,
    assigneeName: string,
    actorName: string,
    actorRole: string,
    notes?: string
  ): CapaItem | null {
    return this.transitionStatus(id, 'DELEGATED', {
      actorName,
      actorRole,
      action: `Menugaskan CAPA ke ${assigneeName}`,
      notes: notes?.trim() || `Ditugaskan oleh ${actorName}`,
      patch: {
        assigneeId,
        assigneeName,
        delegatedBy: actorName,
        delegatedAt: new Date().toISOString(),
      },
    });
  },

  startWork(id: string, actorName: string, actorRole: string): CapaItem | null {
    return this.transitionStatus(id, 'IN_PROGRESS', {
      actorName,
      actorRole,
      action: 'Memulai pengerjaan tugas CAPA',
      notes: 'Eksekutor mulai mengerjakan tindak lanjut di lapangan.',
    });
  },

  submitEvidence(
    id: string,
    photoDataUrl: string,
    photoFileName: string,
    notes: string,
    actorName: string,
    actorRole: string
  ): CapaItem | null {
    return this.transitionStatus(id, 'NEED_VERIFICATION', {
      actorName,
      actorRole,
      action: 'Mengunggah foto bukti tindak lanjut',
      notes,
      patch: {
        evidencePhotoUrl: photoDataUrl,
        evidenceFileName: photoFileName,
        evidenceNotes: notes,
        submittedAt: new Date().toISOString(),
        revisionNote: undefined,
      },
    });
  },

  verifyApprove(
    id: string,
    notes: string,
    actorName: string,
    actorRole: string
  ): CapaItem | null {
    return this.transitionStatus(id, 'CLOSED', {
      actorName,
      actorRole,
      action: 'Verifikasi foto bukti disetujui',
      notes: notes || 'Tindak lanjut dinyatakan sesuai standar K3.',
      patch: {
        verifiedBy: actorName,
        verifiedAt: new Date().toISOString(),
        revisionNote: undefined,
      },
    });
  },

  verifyReject(
    id: string,
    revisionNote: string,
    actorName: string,
    actorRole: string
  ): CapaItem | null {
    return this.transitionStatus(id, 'IN_PROGRESS', {
      actorName,
      actorRole,
      action: 'Menolak hasil & meminta revisi pengerjaan',
      notes: revisionNote,
      patch: {
        revisionNote,
      },
    });
  },

  transitionStatus(
    id: string,
    toStatus: CapaStatus,
    meta: {
      actorName: string;
      actorRole: string;
      action: string;
      notes?: string;
      patch?: Partial<CapaItem>;
    }
  ): CapaItem | null {
    const existing = this.getAll();
    let updated: CapaItem | null = null;
    let fromStatus: CapaStatus | undefined;

    const next = existing.map((item) => {
      if (item.id !== id) return item;
      fromStatus = item.status;
      updated = {
        ...item,
        ...meta.patch,
        status: toStatus,
        updatedAt: new Date().toISOString(),
      };
      return updated;
    });

    if (updated) {
      setStorageItem(STORAGE_KEYS.CAPAS, next);
      appendLog({
        capaId: id,
        capaCode: (updated as CapaItem).capaCode,
        actorName: meta.actorName,
        actorRole: meta.actorRole,
        action: meta.action,
        fromStatus,
        toStatus,
        notes: meta.notes,
      });
    }

    return updated;
  },
};
