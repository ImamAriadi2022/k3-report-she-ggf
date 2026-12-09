import { api, resolveFileUrl } from '@/lib/api';
import type { CapaItem, CapaLog, CreateCapaInput } from '../types';

function normalizeCapa(capa: CapaItem): CapaItem {
  return {
    ...capa,
    evidencePhotoUrl: resolveFileUrl(capa.evidencePhotoUrl),
  };
}

export function normalizeCapas(capas: CapaItem[]): CapaItem[] {
  return capas.map(normalizeCapa);
}

export const capaService = {
  async getAll(): Promise<CapaItem[]> {
    return normalizeCapas(await api.get<CapaItem[]>('/capas'));
  },

  async getLogs(): Promise<CapaLog[]> {
    const capas = await this.getAll();
    return capas
      .flatMap((capa) => capa.logs ?? [])
      .sort(
        (a, b) =>
          new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
      );
  },

  async getByIncidentId(incidentId: string): Promise<CapaItem[]> {
    const capas = await this.getAll();
    return capas.filter((capa) => capa.incidentId === incidentId);
  },

  async create(input: CreateCapaInput): Promise<CapaItem> {
    return normalizeCapa(await api.post<CapaItem>('/capas', input));
  },

  async createFromInspection(
    inspectionId: string,
    payload: {
      description: string;
      dueDate: string;
      department: string;
      priority?: 'HIGH' | 'MEDIUM' | 'LOW';
      createdBy?: string;
      actorRole?: string;
    }
  ): Promise<CapaItem> {
    return normalizeCapa(
      await api.post<CapaItem>(`/inspections/${inspectionId}/capa`, payload)
    );
  },

  async delegate(
    id: string,
    assigneeId: string,
    assigneeName: string,
    actorName: string,
    actorRole: string,
    notes?: string
  ): Promise<CapaItem> {
    return normalizeCapa(
      await api.post<CapaItem>(`/capas/${id}/delegate`, {
        assigneeId,
        assigneeName,
        actorName,
        actorRole,
        notes,
      })
    );
  },

  async startWork(
    id: string,
    actorName: string,
    actorRole: string
  ): Promise<CapaItem> {
    return normalizeCapa(
      await api.post<CapaItem>(`/capas/${id}/start`, {
        actorName,
        actorRole,
      })
    );
  },

  async submitEvidence(
    id: string,
    photoDataUrl: string,
    photoFileName: string,
    notes: string,
    actorName: string,
    actorRole: string
  ): Promise<CapaItem> {
    return normalizeCapa(
      await api.post<CapaItem>(`/capas/${id}/submit`, {
        evidencePhotoUrl: photoDataUrl,
        evidenceFileName: photoFileName,
        evidenceNotes: notes,
        actorName,
        actorRole,
      })
    );
  },

  async verifyApprove(
    id: string,
    notes: string,
    actorName: string,
    actorRole: string
  ): Promise<CapaItem> {
    return normalizeCapa(
      await api.post<CapaItem>(`/capas/${id}/verify`, {
        notes,
        actorName,
        actorRole,
      })
    );
  },

  async verifyReject(
    id: string,
    revisionNote: string,
    actorName: string,
    actorRole: string
  ): Promise<CapaItem> {
    return normalizeCapa(
      await api.post<CapaItem>(`/capas/${id}/reject`, {
        revisionNote,
        actorName,
        actorRole,
      })
    );
  },
};
