const STORAGE_PREFIX = 'ggf_hse_';

export const STORAGE_KEYS = {
  MASTER_AREAS: `${STORAGE_PREFIX}master_areas`,
  INCIDENTS: `${STORAGE_PREFIX}incidents`,
  CAPAS: `${STORAGE_PREFIX}capas`,
  CAPA_LOGS: `${STORAGE_PREFIX}capa_logs`,
  INSPECTIONS: `${STORAGE_PREFIX}inspections`,
  DAILY_REPORTS: `${STORAGE_PREFIX}daily_reports_v3`,
  SEEDED: `${STORAGE_PREFIX}seeded_v2`,
  AUTH_SESSION: `${STORAGE_PREFIX}auth_session`,
} as const;

export function getStorageItem<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function setStorageItem<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.error(`Failed saving to localStorage (${key}):`, err);
  }
}

export function removeStorageItem(key: string): void {
  try {
    localStorage.removeItem(key);
  } catch (err) {
    console.error(`Failed removing from localStorage (${key}):`, err);
  }
}

export function clearHseStorage(): void {
  try {
    Object.keys(localStorage)
      .filter((k) => k.startsWith(STORAGE_PREFIX))
      .forEach((k) => localStorage.removeItem(k));
  } catch (err) {
    console.error('Failed clearing HSE localStorage:', err);
  }
}
