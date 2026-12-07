import { generateIncidentNumber } from '@/lib/number-generator';
import { getStorageItem, setStorageItem, STORAGE_KEYS } from '@/lib/storage';
import { createMockVictimDocs } from '@/mocks/seedData';
import type {
  CreateIncidentInput,
  Incident,
  IncidentType,
  VictimDocuments,
} from '../types';

export const incidentService = {
  getAll(): Incident[] {
    return getStorageItem<Incident[]>(STORAGE_KEYS.INCIDENTS, []);
  },

  getById(id: string): Incident | undefined {
    return this.getAll().find((item) => item.id === id);
  },

  create(input: CreateIncidentInput): Incident {
    const existing = this.getAll();
    const incidentCode = generateIncidentNumber(
      existing.map((i) => i.incidentCode),
      input.incidentDate
    );

    const involvesVictim =
      input.incidentType === 'KORBAN' || input.incidentType === 'KORBAN_DAN_UNIT';

    const newIncident: Incident = {
      id: `inc-${Date.now()}`,
      incidentCode,
      incidentDate: input.incidentDate,
      reportedTo: input.reportedTo,
      areaId: input.areaId,
      areaName: input.areaName,
      picName: input.picName,
      picNik: input.picNik,
      incidentType: input.incidentType,
      victimInfo: involvesVictim ? input.victimInfo : undefined,
      unitInfo:
        input.incidentType === 'UNIT' || input.incidentType === 'KORBAN_DAN_UNIT'
          ? input.unitInfo
          : undefined,
      status: 'PENDING_APPROVAL',
      reporterId: input.reporterId,
      reporterName: input.reporterName,
      reporterNik: input.reporterNik,
      victimDocs: involvesVictim
        ? createMockVictimDocs(
            input.victimInfo?.victimName || input.reporterName,
            input.victimInfo?.victimNik || input.reporterNik
          )
        : undefined,
      createdAt: new Date().toISOString(),
    };

    setStorageItem(STORAGE_KEYS.INCIDENTS, [newIncident, ...existing]);
    return newIncident;
  },

  approve(
    id: string,
    payload: {
      incidentType: IncidentType;
      causeType: string;
      causeNotes: string;
      approverName: string;
    }
  ): Incident | null {
    const existing = this.getAll();
    let updated: Incident | null = null;

    const next = existing.map((inc) => {
      if (inc.id !== id) return inc;
      const involvesVictim =
        payload.incidentType === 'KORBAN' ||
        payload.incidentType === 'KORBAN_DAN_UNIT';

      updated = {
        ...inc,
        incidentType: payload.incidentType,
        causeType: payload.causeType,
        causeNotes: payload.causeNotes,
        status: 'APPROVED',
        approvedBy: payload.approverName,
        approvedAt: new Date().toISOString(),
        victimDocs:
          involvesVictim && !inc.victimDocs
            ? createMockVictimDocs(
                inc.victimInfo?.victimName || inc.reporterName,
                inc.victimInfo?.victimNik || inc.reporterNik
              )
            : inc.victimDocs,
      };
      return updated;
    });

    setStorageItem(STORAGE_KEYS.INCIDENTS, next);
    return updated;
  },

  updateVictimDocs(
    id: string,
    updates: Pick<VictimDocuments, 'mapsLocation' | 'policeReportFileName'>
  ): Incident | null {
    const existing = this.getAll();
    let updated: Incident | null = null;

    const next = existing.map((inc) => {
      if (inc.id !== id || !inc.victimDocs) return inc;
      updated = {
        ...inc,
        victimDocs: {
          ...inc.victimDocs,
          mapsLocation: updates.mapsLocation,
          policeReportFileName: updates.policeReportFileName,
          policeReportUploadedAt: updates.policeReportFileName
            ? new Date().toISOString()
            : inc.victimDocs.policeReportUploadedAt,
        },
      };
      return updated;
    });

    setStorageItem(STORAGE_KEYS.INCIDENTS, next);
    return updated;
  },
};
