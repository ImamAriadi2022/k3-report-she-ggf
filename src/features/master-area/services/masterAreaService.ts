import { api } from '@/lib/api';
import type {
  K3RepFormInput,
  K3RepGroup,
  MasterArea,
  MasterAreaBoundaryPoint,
  MasterAreaFormInput,
} from '../types';

export const masterAreaService = {
  getAll(publicOnly = false): Promise<MasterArea[]> {
    return api.get<MasterArea[]>(
      publicOnly ? '/public/master-areas' : '/master-areas',
      { auth: !publicOnly }
    );
  },

  getGroupedByK3Rep(): Promise<K3RepGroup[]> {
    return api.get<K3RepGroup[]>('/master-areas/grouped-by-k3-rep');
  },

  saveK3RepWithAreas(
    previousNik: string | null,
    input: K3RepFormInput
  ): Promise<MasterArea[]> {
    return api.post<MasterArea[]>('/master-areas/k3-reps', {
      previousNik,
      ...input,
    });
  },

  removeByK3RepNik(k3RepNik: string): Promise<{ message: string }> {
    return api.delete<{ message: string }>(
      `/master-areas/k3-reps/${encodeURIComponent(k3RepNik)}`
    );
  },

  create(input: MasterAreaFormInput): Promise<MasterArea> {
    return api.post<MasterArea>('/master-areas', input);
  },

  update(id: string, input: MasterAreaFormInput): Promise<MasterArea> {
    return api.put<MasterArea>(`/master-areas/${id}`, input);
  },

  updateBoundary(
    id: string,
    boundary: MasterAreaBoundaryPoint[]
  ): Promise<MasterArea> {
    return api.patch<MasterArea>(`/master-areas/${id}/boundary`, { boundary });
  },

  remove(id: string): Promise<{ message: string }> {
    return api.delete<{ message: string }>(`/master-areas/${id}`);
  },
};
