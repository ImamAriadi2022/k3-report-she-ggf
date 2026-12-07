import { getStorageItem, setStorageItem, STORAGE_KEYS } from '@/lib/storage';
import type {
  K3RepFormInput,
  K3RepGroup,
  MasterArea,
  MasterAreaFormInput,
} from '../types';

export const masterAreaService = {
  getAll(): MasterArea[] {
    return getStorageItem<MasterArea[]>(STORAGE_KEYS.MASTER_AREAS, []);
  },

  getActive(): MasterArea[] {
    return this.getAll().filter((area) => area.status === 'ACTIVE');
  },

  getGroupedByK3Rep(): K3RepGroup[] {
    const all = this.getAll();
    const map = new Map<string, K3RepGroup>();

    all.forEach((area) => {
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
  },

  saveK3RepWithAreas(
    previousNik: string | null,
    input: K3RepFormInput
  ): MasterArea[] {
    if (input.areas.length === 0) {
      throw new Error('Setiap K3 Rep wajib memiliki minimal 1 area.');
    }

    const existing = this.getAll();
    const nowIso = new Date().toISOString();
    const targetNik = previousNik || input.k3RepNik;

    const remaining = existing.filter((area) => area.k3RepNik !== targetNik);
    const nextRows: MasterArea[] = input.areas.map((entry, idx) => ({
      id: entry.id || `area-${Date.now()}-${idx}`,
      areaCode: entry.areaCode,
      areaName: entry.areaName,
      location: entry.location,
      k3RepName: input.k3RepName,
      k3RepNik: input.k3RepNik,
      k3RepEmail: input.k3RepEmail,
      status: input.status,
      updatedAt: nowIso,
    }));

    const combined = [...nextRows, ...remaining];
    setStorageItem(STORAGE_KEYS.MASTER_AREAS, combined);
    return nextRows;
  },

  removeByK3RepNik(k3RepNik: string): void {
    const existing = this.getAll();
    setStorageItem(
      STORAGE_KEYS.MASTER_AREAS,
      existing.filter((area) => area.k3RepNik !== k3RepNik)
    );
  },

  create(input: MasterAreaFormInput): MasterArea {
    const existing = this.getAll();
    const newArea: MasterArea = {
      id: `area-${Date.now()}`,
      ...input,
      updatedAt: new Date().toISOString(),
    };
    setStorageItem(STORAGE_KEYS.MASTER_AREAS, [newArea, ...existing]);
    return newArea;
  },

  update(id: string, input: MasterAreaFormInput): MasterArea | null {
    const existing = this.getAll();
    let updated: MasterArea | null = null;
    const next = existing.map((area) => {
      if (area.id === id) {
        updated = {
          ...area,
          ...input,
          updatedAt: new Date().toISOString(),
        };
        return updated;
      }
      return area;
    });
    setStorageItem(STORAGE_KEYS.MASTER_AREAS, next);
    return updated;
  },

  remove(id: string): void {
    const existing = this.getAll();
    setStorageItem(
      STORAGE_KEYS.MASTER_AREAS,
      existing.filter((area) => area.id !== id)
    );
  },
};
