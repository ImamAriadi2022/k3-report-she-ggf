import { useMemo } from 'react';
import { useAppStore } from '@/stores/useAppStore';
import { useMasterAreas } from '@/features/master-area';
import { inspectionService } from '../services/inspectionService';
import type { CreateInspectionInput } from '../types';

export function useInspections() {
  const dataVersion = useAppStore((s) => s.dataVersion);
  const bumpDataVersion = useAppStore((s) => s.bumpDataVersion);
  const showToast = useAppStore((s) => s.showToast);
  const activeRole = useAppStore((s) => s.activeRole);
  const { myActiveAreas } = useMasterAreas();

  const allInspections = useMemo(() => {
    void dataVersion;
    return inspectionService.getAll();
  }, [dataVersion]);

  const inspections = useMemo(() => {
    if (activeRole === 'K3_REP') {
      const myAreaIds = new Set(myActiveAreas.map((a) => a.id));
      return allInspections.filter((item) => myAreaIds.has(item.areaId));
    }
    return allInspections;
  }, [allInspections, activeRole, myActiveAreas]);

  const createInspection = (input: CreateInspectionInput) => {
    const created = inspectionService.create(input);
    bumpDataVersion();
    showToast(`Inspeksi ${created.inspectionCode} berhasil disimpan.`, 'success');
    return created;
  };

  const deleteInspection = (id: string, code: string) => {
    inspectionService.remove(id);
    bumpDataVersion();
    showToast(`Inspeksi ${code} dihapus.`, 'info');
  };

  return {
    inspections,
    createInspection,
    deleteInspection,
  };
}
