import { useMemo } from 'react';
import { getApiErrorMessage } from '@/lib/api';
import { isSelfOnlyIncidentRole } from '@/lib/rbac';
import { useApiQuery } from '@/lib/useApiQuery';
import { useAppStore } from '@/stores/useAppStore';
import { useMasterAreas } from '@/features/master-area';
import { incidentService } from '../services/incidentService';
import type {
  CreateIncidentInput,
  Incident,
  IncidentDocumentation,
  IncidentType,
} from '../types';

export function useIncidents() {
  const dataVersion = useAppStore((s) => s.dataVersion);
  const isAuthenticated = useAppStore((s) => s.isAuthenticated);
  const bumpDataVersion = useAppStore((s) => s.bumpDataVersion);
  const showToast = useAppStore((s) => s.showToast);
  const activeRole = useAppStore((s) => s.activeRole);
  const currentUser = useAppStore((s) => s.currentUser);
  const { myActiveAreas } = useMasterAreas();

  const { data: cachedIncidents, isLoading } = useApiQuery<Incident[]>(
    '/incidents',
    {
      enabled: isAuthenticated,
      refreshKey: dataVersion,
      onError: (error) => showToast(getApiErrorMessage(error), 'error'),
    }
  );
  const allIncidents = cachedIncidents ?? [];

  // Role tanpa hak monitoring hanya melihat laporan miliknya sendiri.
  const incidents = useMemo(() => {
    if (isSelfOnlyIncidentRole(activeRole)) {
      return allIncidents.filter(
        (inc) =>
          inc.reporterId === currentUser.id ||
          inc.reporterNik === currentUser.nik
      );
    }

    if (activeRole === 'K3_REP') {
      const myAreaIds = new Set(myActiveAreas.map((area) => area.id));
      return allIncidents.filter(
        (inc) => inc.picNik === currentUser.nik || myAreaIds.has(inc.areaId)
      );
    }

    return allIncidents;
  }, [allIncidents, activeRole, currentUser.id, currentUser.nik, myActiveAreas]);

  const createIncident = async (
    input: CreateIncidentInput,
    guest = false
  ): Promise<Incident | null> => {
    try {
      const created = await incidentService.create(input, guest);
      bumpDataVersion();
      showToast(
        `Laporan insiden ${created.incidentCode} berhasil dikirim.`,
        'success'
      );
      return created;
    } catch (error) {
      showToast(getApiErrorMessage(error), 'error');
      return null;
    }
  };

  const approveIncident = async (
    id: string,
    payload: {
      incidentType: IncidentType;
      causeType: string;
      causeNotes: string;
      approverName: string;
    }
  ): Promise<Incident | null> => {
    try {
      const updated = await incidentService.approve(id, payload);
      bumpDataVersion();
      showToast(`Insiden ${updated.incidentCode} telah di-Approve.`, 'success');
      return updated;
    } catch (error) {
      showToast(getApiErrorMessage(error), 'error');
      return null;
    }
  };

  const updateVictimDocs = async (
    id: string,
    mapsLocation: string,
    policeReportFileName?: string
  ): Promise<Incident | null> => {
    try {
      const updated = await incidentService.updateVictimDocs(id, {
        mapsLocation,
        policeReportFileName,
      });
      bumpDataVersion();
      showToast(
        'Dokumen kejadian & lampiran kepolisian berhasil disimpan.',
        'success'
      );
      return updated;
    } catch (error) {
      showToast(getApiErrorMessage(error), 'error');
      return null;
    }
  };

  const uploadIncidentDocuments = async (
    id: string,
    files: File[]
  ): Promise<IncidentDocumentation[] | null> => {
    try {
      const documents = await incidentService.uploadDocuments(id, files);
      bumpDataVersion();
      showToast(
        `${documents.length} foto dokumentasi berhasil diunggah.`,
        'success'
      );
      return documents;
    } catch (error) {
      showToast(getApiErrorMessage(error), 'error');
      return null;
    }
  };

  return {
    incidents,
    allIncidents,
    isLoading,
    createIncident,
    approveIncident,
    updateVictimDocs,
    uploadIncidentDocuments,
  };
}

export function useIncidentDetail(id?: string) {
  const dataVersion = useAppStore((s) => s.dataVersion);
  const showToast = useAppStore((s) => s.showToast);
  const { data: incident, isLoading } = useApiQuery<Incident>(
    id ? `/incidents/${id}` : '/incidents',
    {
      enabled: Boolean(id),
      refreshKey: dataVersion,
      onError: (error) => showToast(getApiErrorMessage(error), 'error'),
    }
  );

  return { incident: incident ?? null, isLoading };
}
