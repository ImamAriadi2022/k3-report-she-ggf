import { useEffect, useMemo, useState } from 'react';
import { getApiErrorMessage } from '@/lib/api';
import { useAppStore } from '@/stores/useAppStore';
import { useMasterAreas } from '@/features/master-area';
import { inspectionService } from '../services/inspectionService';
import type { CreateInspectionInput, InspectionReport } from '../types';

export function useInspections() {
  const dataVersion = useAppStore((s) => s.dataVersion);
  const isAuthenticated = useAppStore((s) => s.isAuthenticated);
  const bumpDataVersion = useAppStore((s) => s.bumpDataVersion);
  const showToast = useAppStore((s) => s.showToast);
  const activeRole = useAppStore((s) => s.activeRole);
  const { myActiveAreas } = useMasterAreas();

  const [allInspections, setAllInspections] = useState<InspectionReport[]>([]);
  const [isLoading, setIsLoading] = useState(isAuthenticated);

  useEffect(() => {
    if (!isAuthenticated) {
      setAllInspections([]);
      setIsLoading(false);
      return;
    }

    let cancelled = false;
    setIsLoading(true);

    inspectionService
      .getAll()
      .then((data) => {
        if (!cancelled) setAllInspections(data);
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

  const inspections = useMemo(() => {
    if (activeRole === 'K3_REP') {
      const myAreaIds = new Set(myActiveAreas.map((area) => area.id));
      return allInspections.filter((item) => myAreaIds.has(item.areaId));
    }

    return allInspections;
  }, [allInspections, activeRole, myActiveAreas]);

  const createInspection = async (
    input: CreateInspectionInput
  ): Promise<InspectionReport | null> => {
    try {
      const created = await inspectionService.create(input);
      bumpDataVersion();
      showToast(
        `Inspeksi ${created.inspectionCode} berhasil disimpan.`,
        'success'
      );
      return created;
    } catch (error) {
      showToast(getApiErrorMessage(error), 'error');
      return null;
    }
  };

  const deleteInspection = async (id: string, code: string) => {
    try {
      await inspectionService.remove(id);
      bumpDataVersion();
      showToast(`Inspeksi ${code} dihapus.`, 'info');
    } catch (error) {
      showToast(getApiErrorMessage(error), 'error');
    }
  };

  return {
    inspections,
    isLoading,
    createInspection,
    deleteInspection,
  };
}
