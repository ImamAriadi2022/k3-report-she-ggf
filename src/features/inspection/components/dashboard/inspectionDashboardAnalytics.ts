import type {
  InspectionCategory,
  InspectionReport,
  InspectionStatus,
} from '../../types';
import { INSPECTION_CATEGORY_META } from '../../types';

export interface InspectionDashboardFilter {
  areaId: string;
  category: InspectionCategory | 'ALL';
  status: InspectionStatus | 'ALL';
  dateFrom: string;
  dateTo: string;
}

export interface InspectionNamedCount {
  name: string;
  total: number;
}

export interface InspectionCategoryCompliance {
  key: InspectionCategory;
  label: string;
  inspections: number;
  total: number;
  safe: number;
  unsafe: number;
  na: number;
  rate: number;
}

export interface InspectionDashboardAnalytics {
  total: number;
  completed: number;
  followUp: number;
  uniqueInspectors: number;
  checklist: {
    total: number;
    safe: number;
    unsafe: number;
    na: number;
    rate: number;
  };
  unsafeWithoutNotes: number;
  topArea: InspectionNamedCount | null;
  topCategory: InspectionNamedCount | null;
  trend: { date: string; total: number; unsafe: number }[];
  areaCounts: InspectionNamedCount[];
  categoryCounts: { key: InspectionCategory; name: string; total: number }[];
  inspectorCounts: InspectionNamedCount[];
  statusCounts: { key: InspectionStatus; name: string; total: number }[];
  categoryCompliance: InspectionCategoryCompliance[];
  topFindings: InspectionNamedCount[];
  uninspectedAreas: number;
  latest: InspectionReport[];
}

const CATEGORY_KEYS = Object.keys(
  INSPECTION_CATEGORY_META
) as InspectionCategory[];

function rate(part: number, total: number): number {
  if (total <= 0) return 0;
  return Math.min(100, Math.round((part / total) * 100));
}

function countBy(
  inspections: InspectionReport[],
  selector: (inspection: InspectionReport) => string
): InspectionNamedCount[] {
  const counts = new Map<string, number>();
  inspections.forEach((inspection) => {
    const key = selector(inspection);
    counts.set(key, (counts.get(key) ?? 0) + 1);
  });

  return Array.from(counts.entries())
    .map(([name, total]) => ({ name, total }))
    .sort((left, right) => right.total - left.total || left.name.localeCompare(right.name));
}

export function filterInspections(
  inspections: InspectionReport[],
  filter: InspectionDashboardFilter
): InspectionReport[] {
  return inspections.filter((inspection) => {
    if (filter.areaId !== 'ALL' && inspection.areaId !== filter.areaId) {
      return false;
    }
    if (filter.category !== 'ALL' && inspection.category !== filter.category) {
      return false;
    }
    if (filter.status !== 'ALL' && inspection.status !== filter.status) {
      return false;
    }
    if (filter.dateFrom && inspection.inspectionDate < filter.dateFrom) {
      return false;
    }
    if (filter.dateTo && inspection.inspectionDate > filter.dateTo) {
      return false;
    }
    return true;
  });
}

export function buildInspectionAnalytics(
  inspections: InspectionReport[],
  areas: { id: string; areaName: string }[]
): InspectionDashboardAnalytics {
  let safe = 0;
  let unsafe = 0;
  let na = 0;
  let unsafeWithoutNotes = 0;
  const findings = new Map<string, number>();
  const trend = new Map<string, { total: number; unsafe: number }>();

  inspections.forEach((inspection) => {
    const day = trend.get(inspection.inspectionDate) ?? {
      total: 0,
      unsafe: 0,
    };
    day.total += 1;

    inspection.items.forEach((item) => {
      if (item.answer === 'AMAN') {
        safe += 1;
      } else if (item.answer === 'TIDAK_AMAN') {
        unsafe += 1;
        day.unsafe += 1;
        if (!item.notes?.trim()) unsafeWithoutNotes += 1;
        const question = item.question.trim() || 'Temuan tanpa deskripsi';
        findings.set(question, (findings.get(question) ?? 0) + 1);
      } else {
        na += 1;
      }
    });

    trend.set(inspection.inspectionDate, day);
  });

  const total = inspections.length;
  const completed = inspections.filter(
    (inspection) => inspection.status === 'SELESAI'
  ).length;
  const followUp = inspections.filter(
    (inspection) => inspection.status === 'PERLU_TINDAK_LANJUT'
  ).length;
  const inspectedAreas = new Set(
    inspections.map((inspection) => inspection.areaId)
  );
  const areaCounts = countBy(inspections, (inspection) => inspection.areaName);
  const categoryCounts = CATEGORY_KEYS.map((key) => ({
    key,
    name: INSPECTION_CATEGORY_META[key].label,
    total: inspections.filter((inspection) => inspection.category === key).length,
  })).sort((left, right) => right.total - left.total);
  const inspectorCounts = countBy(
    inspections,
    (inspection) => inspection.inspectorName || inspection.inspectorNik
  );

  const categoryCompliance = CATEGORY_KEYS.map((key) => {
    const reports = inspections.filter(
      (inspection) => inspection.category === key
    );
    let categorySafe = 0;
    let categoryUnsafe = 0;
    let categoryNa = 0;
    reports.forEach((report) => {
      report.items.forEach((item) => {
        if (item.answer === 'AMAN') categorySafe += 1;
        else if (item.answer === 'TIDAK_AMAN') categoryUnsafe += 1;
        else categoryNa += 1;
      });
    });
    const assessed = categorySafe + categoryUnsafe;
    return {
      key,
      label: INSPECTION_CATEGORY_META[key].label,
      inspections: reports.length,
      total: assessed + categoryNa,
      safe: categorySafe,
      unsafe: categoryUnsafe,
      na: categoryNa,
      rate: rate(categorySafe, assessed),
    };
  });

  const latest = [...inspections].sort((left, right) => {
    const byDate = right.inspectionDate.localeCompare(left.inspectionDate);
    if (byDate !== 0) return byDate;
    return (right.createdAt ?? '').localeCompare(left.createdAt ?? '');
  });

  return {
    total,
    completed,
    followUp,
    uniqueInspectors: new Set(
      inspections.map(
        (inspection) => inspection.inspectorNik || inspection.inspectorName
      )
    ).size,
    checklist: {
      total: safe + unsafe + na,
      safe,
      unsafe,
      na,
      rate: rate(safe, safe + unsafe),
    },
    unsafeWithoutNotes,
    topArea: areaCounts[0] ?? null,
    topCategory:
      categoryCounts.find((category) => category.total > 0) ?? null,
    trend: Array.from(trend.entries())
      .sort(([left], [right]) => left.localeCompare(right))
      .map(([date, value]) => ({ date, ...value })),
    areaCounts,
    categoryCounts,
    inspectorCounts,
    statusCounts: [
      { key: 'SELESAI' as const, name: 'Selesai', total: completed },
      {
        key: 'PERLU_TINDAK_LANJUT' as const,
        name: 'Perlu Tindak Lanjut',
        total: followUp,
      },
    ],
    categoryCompliance,
    topFindings: Array.from(findings.entries())
      .map(([name, count]) => ({ name, total: count }))
      .sort((left, right) => right.total - left.total || left.name.localeCompare(right.name))
      .slice(0, 5),
    uninspectedAreas: areas.filter((area) => !inspectedAreas.has(area.id)).length,
    latest,
  };
}
