import { getStorageItem, setStorageItem, STORAGE_KEYS } from '@/lib/storage';
import type { MasterArea, MasterAreaFormInput } from '../types';

export const masterAreaService = {
  getAll(): MasterArea[] {
    return getStorageItem<MasterArea[]>(STORAGE_KEYS.MASTER_AREAS, []);
  },

  getActive(): MasterArea[] {
    return this.getAll().filter((area) => area.status === 'ACTIVE');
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
