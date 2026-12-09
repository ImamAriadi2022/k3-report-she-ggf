import { useEffect, useMemo, useState } from 'react';
import { getApiErrorMessage } from '@/lib/api';
import { isSelfOnlyIncidentRole } from '@/lib/rbac';
import { useAppStore } from '@/stores/useAppStore';
import { useMasterAreas } from '@/features/master-area';
import { incidentService } from '../services/incidentService';
import type { CreateIncidentInput, Incident, IncidentType } from '../types';

export function useIncidents() {
  const dataVersion = useAppStore((s) => s.dataVersion);
  const isAuthenticated = useAppStore((s) => s.isAuthenticated);
  const bumpDataVersion = useAppStore((s) => s.bumpDataVersion);
  const showToast = useAppStore((s) => s.showToast);
  const activeRole = useAppStore((s) => s.activeRole);
  const currentUser = useAppStore((s) => s.currentUser);
  const { myActiveAreas } = useMasterAreas();

  const [allIncidents, setAllIncidents] = useState<Incident[]>([]);
  const [isLoading, setIsLoading] = useState(isAuthenticated);

  useEffect(() => {
    if (!isAuthenticated) {
      setAllIncidents([]);
      setIsLoading(false);
      return;
    }

    let cancelled = false;
    setIsLoading(true);

    incidentService
      .getAll()
      .then((data) => {
        if (!cancelled) setAllIncidents(data);
      })
      .catch((error) => {
        if (!cancelled) showToast(getApiErrorMessage(error), 'error');
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [dataVersion, isAuthenticated, showToast]);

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

  return {
    incidents,
    allIncidents,
    isLoading,
    createIncident,
    approveIncident,
    updateVictimDocs,
  };
}

export function useIncidentDetail(id?: string) {
  const dataVersion = useAppStore((s) => s.dataVersion);
  const showToast = useAppStore((s) => s.showToast);

  const [incident, setIncident] = useState<Incident | null>(null);
  const [isLoading, setIsLoading] = useState(Boolean(id));

  useEffect(() => {
    if (!id) {
      setIncident(null);
      setIsLoading(false);
      return;
    }

    let cancelled = false;
    setIsLoading(true);

    incidentService
      .getById(id)
      .then((data) => {
        if (!cancelled) setIncident(data);
      })
      .catch((error) => {
        if (!cancelled) {
          setIncident(null);
          showToast(getApiErrorMessage(error), 'error');
        }
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [id, dataVersion, showToast]);

  return { incident, isLoading };
}
