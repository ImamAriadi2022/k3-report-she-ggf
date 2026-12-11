import {
  CAPA_ANALYTICS_TODAY,
  isCapaOverdue,
  type CapaAnalyticsRecord,
} from '../../mocks/capaAnalyticsData';
import type { CapaPriority, CapaStatus } from '../../types';
import type { CapaDashboardFilter } from './types';

export interface CapaNamedCount {
  name: string;
  total: number;
}

export interface CapaStatusCount {
  key: CapaStatus;
  name: string;
  total: number;
}

export interface CapaPriorityCount {
  key: CapaPriority;
  name: string;
  total: number;
}

export interface CapaAreaCompliance {
  name: string;
  total: number;
  closed: number;
  overdue: number;
  rate: number;
}

export interface CapaDashboardAnalytics {
  total: number;
  active: number;
  closed: number;
  overdue: number;
  waitingVerification: number;
  revision: number;
  highPriority: number;
  dueSoon: number;
  completionRate: number;
  averageCompletionDays: number;
  statusCounts: CapaStatusCount[];
  priorityCounts: CapaPriorityCount[];
  areaCounts: CapaNamedCount[];
  picCounts: CapaNamedCount[];
  areaCompliance: CapaAreaCompliance[];
  trend: {
    key: string;
    label: string;
    total: number;
    closed: number;
    overdue: number;
  }[];
  latest: CapaAnalyticsRecord[];
  overdueRecords: CapaAnalyticsRecord[];
  dueSoonRecords: CapaAnalyticsRecord[];
  highPriorityRecords: CapaAnalyticsRecord[];
}

export const CAPA_STATUS_LABELS: Record<CapaStatus, string> = {
  OPEN: 'Open',
  DELEGATED: 'Delegated',
  IN_PROGRESS: 'In Progress',
  NEED_VERIFICATION: 'Menunggu Verifikasi',
  CLOSED: 'Closed',
};

export const CAPA_PRIORITY_LABELS: Record<CapaPriority, string> = {
  HIGH: 'Tinggi',
  MEDIUM: 'Sedang',
  LOW: 'Rendah',
};

const STATUS_ORDER: CapaStatus[] = [
  'OPEN',
  'DELEGATED',
  'IN_PROGRESS',
  'NEED_VERIFICATION',
  'CLOSED',
];

const PRIORITY_ORDER: CapaPriority[] = ['HIGH', 'MEDIUM', 'LOW'];

const MONTHS_SHORT = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'Mei',
  'Jun',
  'Jul',
  'Agu',
  'Sep',
  'Okt',
  'Nov',
  'Des',
];

function toDateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function addDays(value: string, days: number) {
  const date = new Date(`${value}T00:00:00`);
  date.setDate(date.getDate() + days);
  return toDateKey(date);
}

function daysBetween(start: string, end: string) {
  const startTime = new Date(`${start.slice(0, 10)}T00:00:00`).getTime();
  const endTime = new Date(`${end.slice(0, 10)}T00:00:00`).getTime();
  return Math.max(0, Math.round((endTime - startTime) / 86_400_000));
}

function weekStartKey(value: string) {
  const date = new Date(`${value.slice(0, 10)}T00:00:00`);
  const offset = (date.getDay() + 6) % 7;
  date.setDate(date.getDate() - offset);
  return toDateKey(date);
}

function formatShortDate(value: string) {
  const [year, month, day] = value.split('-').map(Number);
  return `${day} ${MONTHS_SHORT[month - 1] ?? ''} ${year}`;
}

function formatTrendLabel(value: string) {
  const [, month, day] = value.split('-').map(Number);
  return `${day} ${MONTHS_SHORT[month - 1] ?? ''}`;
}

export function filterCapaRecords(
  records: CapaAnalyticsRecord[],
  filter: CapaDashboardFilter
) {
  return records.filter((record) => {
    const matchArea =
      filter.areaName === 'ALL' || record.areaName === filter.areaName;
    const matchStatus =
      filter.status === 'ALL'
        ? true
        : filter.status === 'OVERDUE'
          ? isCapaOverdue(record)
          : record.status === filter.status;
    const matchPriority =
      filter.priority === 'ALL' || record.priority === filter.priority;
    const matchFrom = !filter.dateFrom || record.dueDate >= filter.dateFrom;
    const matchTo = !filter.dateTo || record.dueDate <= filter.dateTo;

    return matchArea && matchStatus && matchPriority && matchFrom && matchTo;
  });
}

function countBy(
  records: CapaAnalyticsRecord[],
  selector: (record: CapaAnalyticsRecord) => string
): CapaNamedCount[] {
  const counts = new Map<string, number>();

  records.forEach((record) => {
    const key = selector(record);
    counts.set(key, (counts.get(key) ?? 0) + 1);
  });

  return Array.from(counts.entries())
    .map(([name, total]) => ({ name, total }))
    .sort((left, right) => right.total - left.total);
}

export function buildCapaAnalytics(
  records: CapaAnalyticsRecord[]
): CapaDashboardAnalytics {
  const total = records.length;
  const closed = records.filter((record) => record.status === 'CLOSED').length;
  const active = total - closed;
  const overdueRecords = records
    .filter((record) => isCapaOverdue(record))
    .sort((left, right) => left.dueDate.localeCompare(right.dueDate));
  const waitingVerification = records.filter(
    (record) => record.status === 'NEED_VERIFICATION'
  ).length;
  const revision = records.filter((record) => record.hasRevision).length;
  const highPriorityRecords = records
    .filter(
      (record) => record.priority === 'HIGH' && record.status !== 'CLOSED'
    )
    .sort((left, right) => left.dueDate.localeCompare(right.dueDate));

  const dueSoonLimit = addDays(CAPA_ANALYTICS_TODAY, 7);
  const dueSoonRecords = records
    .filter(
      (record) =>
        record.status !== 'CLOSED' &&
        !isCapaOverdue(record) &&
        record.dueDate >= CAPA_ANALYTICS_TODAY &&
        record.dueDate <= dueSoonLimit
    )
    .sort((left, right) => left.dueDate.localeCompare(right.dueDate));

  const completionDurations = records
    .filter((record) => record.status === 'CLOSED' && record.closedAt)
    .map((record) => daysBetween(record.createdAt, record.closedAt as string));
  const averageCompletionDays =
    completionDurations.length > 0
      ? Math.round(
          completionDurations.reduce((sum, value) => sum + value, 0) /
            completionDurations.length
        )
      : 0;

  const completionRate = total > 0 ? Math.round((closed / total) * 100) : 0;

  const statusCounts = STATUS_ORDER.map((status) => ({
    key: status,
    name: CAPA_STATUS_LABELS[status],
    total: records.filter((record) => record.status === status).length,
  }));

  const priorityCounts = PRIORITY_ORDER.map((priority) => ({
    key: priority,
    name: CAPA_PRIORITY_LABELS[priority],
    total: records.filter((record) => record.priority === priority).length,
  }));

  const areaMap = new Map<
    string,
    { total: number; closed: number; overdue: number }
  >();
  records.forEach((record) => {
    const current = areaMap.get(record.areaName) ?? {
      total: 0,
      closed: 0,
      overdue: 0,
    };
    current.total += 1;
    if (record.status === 'CLOSED') current.closed += 1;
    if (isCapaOverdue(record)) current.overdue += 1;
    areaMap.set(record.areaName, current);
  });

  const areaCompliance = Array.from(areaMap.entries())
    .map(([name, value]) => ({
      name,
      ...value,
      rate:
        value.total > 0 ? Math.round((value.closed / value.total) * 100) : 0,
    }))
    .sort((left, right) => right.total - left.total);

  const trendMap = new Map<
    string,
    { total: number; closed: number; overdue: number }
  >();
  records.forEach((record) => {
    const key = weekStartKey(record.dueDate);
    const current = trendMap.get(key) ?? { total: 0, closed: 0, overdue: 0 };
    current.total += 1;
    if (record.status === 'CLOSED') current.closed += 1;
    if (isCapaOverdue(record)) current.overdue += 1;
    trendMap.set(key, current);
  });

  const trend = Array.from(trendMap.entries())
    .sort(([left], [right]) => left.localeCompare(right))
    .map(([key, value]) => ({
      key,
      label: formatTrendLabel(key),
      ...value,
    }));

  const latest = [...records].sort((left, right) =>
    right.createdAt.localeCompare(left.createdAt)
  );

  return {
    total,
    active,
    closed,
    overdue: overdueRecords.length,
    waitingVerification,
    revision,
    highPriority: highPriorityRecords.length,
    dueSoon: dueSoonRecords.length,
    completionRate,
    averageCompletionDays,
    statusCounts,
    priorityCounts,
    areaCounts: countBy(records, (record) => record.areaName),
    picCounts: countBy(records, (record) => record.picName),
    areaCompliance,
    trend,
    latest,
    overdueRecords,
    dueSoonRecords,
    highPriorityRecords,
  };
}

export function formatCapaDate(value: string) {
  return formatShortDate(value.slice(0, 10));
}
