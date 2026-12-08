import { useMemo } from 'react';
import { useAppStore } from '@/stores/useAppStore';
import { masterAreaService } from '../services/masterAreaService';
import type { K3RepFormInput, MasterAreaFormInput } from '../types';

export function useMasterAreas() {
  const dataVersion = useAppStore((s) => s.dataVersion);
  const currentUser = useAppStore((s) => s.currentUser);
  const bumpDataVersion = useAppStore((s) => s.bumpDataVersion);
  const showToast = useAppStore((s) => s.showToast);

  const areas = useMemo(() => {
    void dataVersion;
    return masterAreaService.getAll();
  }, [dataVersion]);

  const k3RepGroups = useMemo(() => {
    void dataVersion;
    return masterAreaService.getGroupedByK3Rep();
  }, [dataVersion]);

  const activeAreas = useMemo(
    () => areas.filter((a) => a.status === 'ACTIVE'),
    [areas]
  );

  const myActiveAreas = useMemo(
    () => activeAreas.filter((a) => a.k3RepNik === currentUser.nik),
    [activeAreas, currentUser.nik]
  );

  const saveK3RepWithAreas = (
    previousNik: string | null,
    input: K3RepFormInput
  ) => {
    const saved = masterAreaService.saveK3RepWithAreas(previousNik, input);
    bumpDataVersion();
    showToast(
      `K3 Rep "${input.k3RepName}" (${saved.length} area) berhasil disimpan.`,
      'success'
    );
    return saved;
  };

  const deleteK3Rep = (k3RepNik: string, k3RepName: string) => {
    masterAreaService.removeByK3RepNik(k3RepNik);
    bumpDataVersion();
    showToast(
      `K3 Rep "${k3RepName}" beserta area kelolaannya dihapus.`,
      'info'
    );
  };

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
    k3RepGroups,
    activeAreas,
    myActiveAreas,
    saveK3RepWithAreas,
    deleteK3Rep,
    createArea,
    updateArea,
    deleteArea,
  };
}
