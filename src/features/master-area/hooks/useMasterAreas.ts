import { useMemo } from 'react';
import { useAppStore } from '@/stores/useAppStore';
import { masterAreaService } from '../services/masterAreaService';
import type { MasterAreaFormInput } from '../types';

export function useMasterAreas() {
  const dataVersion = useAppStore((s) => s.dataVersion);
  const bumpDataVersion = useAppStore((s) => s.bumpDataVersion);
  const showToast = useAppStore((s) => s.showToast);

  const areas = useMemo(() => {
    void dataVersion;
    return masterAreaService.getAll();
  }, [dataVersion]);

  const activeAreas = useMemo(
    () => areas.filter((a) => a.status === 'ACTIVE'),
    [areas]
  );

  const createArea = (input: MasterAreaFormInput) => {
    const created = masterAreaService.create(input);
    bumpDataVersion();
    showToast(`Area "${created.areaName}" & K3 Rep berhasil ditambahkan.`, 'success');
    return created;
  };

  const updateArea = (id: string, input: MasterAreaFormInput) => {
    const updated = masterAreaService.update(id, input);
    bumpDataVersion();
    showToast(`Data Area "${input.areaName}" berhasil diperbarui.`, 'success');
    return updated;
  };

  const deleteArea = (id: string, areaName: string) => {
    masterAreaService.remove(id);
    bumpDataVersion();
    showToast(`Area "${areaName}" dihapus dari Master Area.`, 'info');
  };

  return {
    areas,
    activeAreas,
    createArea,
    updateArea,
    deleteArea,
  };
}
