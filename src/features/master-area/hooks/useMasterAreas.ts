import { useMemo } from 'react';
import { getApiErrorMessage } from '@/lib/api';
import { useApiQuery } from '@/lib/useApiQuery';
import { useAppStore } from '@/stores/useAppStore';
import { masterAreaService } from '../services/masterAreaService';
import type {
  K3RepFormInput,
  K3RepGroup,
  MasterArea,
  MasterAreaBoundaryPoint,
  MasterAreaFormInput,
} from '../types';

function groupAreasByK3Rep(areas: MasterArea[]): K3RepGroup[] {
  const map = new Map<string, K3RepGroup>();

  areas.forEach((area) => {
    const existing = map.get(area.k3RepNik);
    if (existing) {
      existing.areas.push(area);
    } else {
      map.set(area.k3RepNik, {
        k3RepNik: area.k3RepNik,
        k3RepName: area.k3RepName,
        k3RepEmail: area.k3RepEmail,
        status: area.status,
        areas: [area],
      });
    }
  });

  return Array.from(map.values());
}

export function useMasterAreas() {
  const dataVersion = useAppStore((s) => s.dataVersion);
  const isAuthenticated = useAppStore((s) => s.isAuthenticated);
  const currentUser = useAppStore((s) => s.currentUser);
  const bumpDataVersion = useAppStore((s) => s.bumpDataVersion);
  const showToast = useAppStore((s) => s.showToast);

  const areaPath = isAuthenticated ? '/master-areas' : '/public/master-areas';
  const { data: cachedAreas, isLoading: isAreasLoading } =
    useApiQuery<MasterArea[]>(areaPath, {
      auth: isAuthenticated,
      refreshKey: dataVersion,
      onError: (error) => showToast(getApiErrorMessage(error), 'error'),
    });
  const { data: cachedGroups, isLoading: isGroupsLoading } =
    useApiQuery<K3RepGroup[]>('/master-areas/grouped-by-k3-rep', {
      enabled: isAuthenticated,
      refreshKey: dataVersion,
      onError: (error) => showToast(getApiErrorMessage(error), 'error'),
    });

  const areas = cachedAreas ?? [];
  const k3RepGroups = isAuthenticated
    ? cachedGroups ?? []
    : groupAreasByK3Rep(areas);
  const isLoading = isAreasLoading || (isAuthenticated && isGroupsLoading);

  const activeAreas = useMemo(
    () => areas.filter((area) => area.status === 'ACTIVE'),
    [areas]
  );

  const myActiveAreas = useMemo(
    () => activeAreas.filter((area) => area.k3RepNik === currentUser.nik),
    [activeAreas, currentUser.nik]
  );

  const saveK3RepWithAreas = async (
    previousNik: string | null,
    input: K3RepFormInput
  ) => {
    try {
      const saved = await masterAreaService.saveK3RepWithAreas(
        previousNik,
        input
      );
      bumpDataVersion();
      showToast(
        `K3 Rep "${input.k3RepName}" (${saved.length} area) berhasil disimpan.`,
        'success'
      );
      return saved;
    } catch (error) {
      showToast(getApiErrorMessage(error), 'error');
      return null;
    }
  };

  const deleteK3Rep = async (k3RepNik: string, k3RepName: string) => {
    try {
      await masterAreaService.removeByK3RepNik(k3RepNik);
      bumpDataVersion();
      showToast(
        `K3 Rep "${k3RepName}" beserta area kelolaannya dihapus.`,
        'info'
      );
    } catch (error) {
      showToast(getApiErrorMessage(error), 'error');
    }
  };

  const createArea = async (input: MasterAreaFormInput) => {
    try {
      const created = await masterAreaService.create(input);
      bumpDataVersion();
      showToast(
        `Area "${created.areaName}" & K3 Rep berhasil ditambahkan.`,
        'success'
      );
      return created;
    } catch (error) {
      showToast(getApiErrorMessage(error), 'error');
      return null;
    }
  };

  const updateArea = async (id: string, input: MasterAreaFormInput) => {
    try {
      const updated = await masterAreaService.update(id, input);
      bumpDataVersion();
      showToast(
        `Data Area "${input.areaName}" berhasil diperbarui.`,
        'success'
      );
      return updated;
    } catch (error) {
      showToast(getApiErrorMessage(error), 'error');
      return null;
    }
  };

  const updateAreaBoundary = async (
    id: string,
    boundary: MasterAreaBoundaryPoint[]
  ) => {
    try {
      const updated = await masterAreaService.updateBoundary(id, boundary);
      bumpDataVersion();
      showToast(`Bentuk polygon "${updated.areaName}" berhasil disimpan.`, 'success');
      return updated;
    } catch (error) {
      showToast(getApiErrorMessage(error), 'error');
      return null;
    }
  };

  const deleteArea = async (id: string, areaName: string) => {
    try {
      await masterAreaService.remove(id);
      bumpDataVersion();
      showToast(`Area "${areaName}" dihapus dari Master Area.`, 'info');
    } catch (error) {
      showToast(getApiErrorMessage(error), 'error');
    }
  };

  return {
    areas,
    k3RepGroups,
    activeAreas,
    myActiveAreas,
    isLoading,
    saveK3RepWithAreas,
    deleteK3Rep,
    createArea,
    updateArea,
    updateAreaBoundary,
    deleteArea,
  };
}
