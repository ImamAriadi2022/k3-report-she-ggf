import { useMemo } from 'react';
import { useAppStore } from '@/stores/useAppStore';
import { incidentService } from '../services/incidentService';
import type { CreateIncidentInput, IncidentType } from '../types';

export function useIncidents() {
  const dataVersion = useAppStore((s) => s.dataVersion);
  const bumpDataVersion = useAppStore((s) => s.bumpDataVersion);
  const showToast = useAppStore((s) => s.showToast);
  const activeRole = useAppStore((s) => s.activeRole);
  const currentUser = useAppStore((s) => s.currentUser);

  const allIncidents = useMemo(() => {
    void dataVersion;
    return incidentService.getAll();
  }, [dataVersion]);

  // PELAPOR only sees their own submitted incidents
  const incidents = useMemo(() => {
    if (activeRole === 'PELAPOR') {
      return allIncidents.filter((inc) => inc.reporterId === currentUser.id);
    }
    return allIncidents;
  }, [allIncidents, activeRole, currentUser.id]);

  const getIncidentById = (id: string) => {
    void dataVersion;
    return incidentService.getById(id);
  };

  const createIncident = (input: CreateIncidentInput) => {
    const created = incidentService.create(input);
    bumpDataVersion();
    showToast(`Laporan insiden ${created.incidentCode} berhasil dikirim.`, 'success');
    return created;
  };

  const approveIncident = (
    id: string,
    payload: {
      incidentType: IncidentType;
      causeType: string;
      causeNotes: string;
      approverName: string;
    }
  ) => {
    const updated = incidentService.approve(id, payload);
    bumpDataVersion();
    showToast(`Insiden ${updated?.incidentCode ?? ''} telah di-Approve.`, 'success');
    return updated;
  };

  const updateVictimDocs = (
    id: string,
    mapsLocation: string,
    policeReportFileName?: string
  ) => {
    const updated = incidentService.updateVictimDocs(id, {
      mapsLocation,
      policeReportFileName,
    });
    bumpDataVersion();
    showToast('Dokumen kejadian & lampiran kepolisian berhasil disimpan.', 'success');
    return updated;
  };

  return {
    incidents,
    allIncidents,
    getIncidentById,
    createIncident,
    approveIncident,
    updateVictimDocs,
  };
}
