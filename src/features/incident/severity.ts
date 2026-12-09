import type { DamageSeverity } from './types';

export const SEVERITY_META: Record<
  DamageSeverity,
  {
    label: string;
    color: string;
    fillColor: string;
    fillOpacity: number;
    badgeClass: string;
  }
> = {
  RINGAN: {
    label: 'Ringan',
    color: '#10B981',
    fillColor: '#10B981',
    fillOpacity: 0.18,
    badgeClass: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  },
  SEDANG: {
    label: 'Sedang',
    color: '#F59E0B',
    fillColor: '#F59E0B',
    fillOpacity: 0.22,
    badgeClass: 'border-amber-200 bg-amber-50 text-amber-700',
  },
  PARAH: {
    label: 'Parah',
    color: '#DC2626',
    fillColor: '#DC2626',
    fillOpacity: 0.25,
    badgeClass: 'border-red-200 bg-red-50 text-red-700',
  },
};

export const SEVERITY_RANK: Record<DamageSeverity, number> = {
  RINGAN: 0,
  SEDANG: 1,
  PARAH: 2,
};

export function severityFromDamageLevel(
  damageLevel?: string | null
): DamageSeverity {
  if (damageLevel === 'BERAT' || damageLevel === 'PARAH') return 'PARAH';
  if (damageLevel === 'SEDANG') return 'SEDANG';
  return 'RINGAN';
}
