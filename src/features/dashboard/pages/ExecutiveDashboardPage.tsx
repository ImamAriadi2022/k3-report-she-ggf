import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Kanban,
  ShieldAlert,
} from 'lucide-react';
import { Badge, Button, Card, CardContent } from '@/components/ui';
import { ROLE_METADATA } from '@/lib/rbac';
import { useAppStore } from '@/stores/useAppStore';
import {
  toIncidentAnalyticsRecord,
  useIncidents,
  type IncidentAnalyticsRecord,
} from '@/features/incident';
import {
  CAPA_ANALYTICS,
  isCapaOverdue,
  type CapaAnalyticsRecord,
} from '@/features/capa';
import { INSPECTION_MONTHLY_SUMMARY } from '../mocks/executiveMock';

interface ActionItem {
  id: string;
  title: string;
  meta: string;
  badge: string;
  badgeClass: string;
  to: string;
  icon: React.ComponentType<{ className?: string }>;
  iconClass: string;
}

function getThisMonthIncidents(records: IncidentAnalyticsRecord[]) {
  const today = new Date();
  const month = today.getMonth();
  const year = today.getFullYear();

  return records.filter((record) => {
    const [recordYear, recordMonth] = record.incidentDate
      .split('-')
      .map(Number);
    return recordYear === year && recordMonth === month + 1;
  });
}

function buildActionItems(
  incidents: IncidentAnalyticsRecord[],
  capas: CapaAnalyticsRecord[]
): ActionItem[] {
  const pendingIncidents = incidents
    .filter((record) => record.status === 'PENDING_APPROVAL')
    .sort((a, b) => b.incidentDate.localeCompare(a.incidentDate))
    .slice(0, 3)
    .map<ActionItem>((record) => ({
      id: record.id,
      title: `Approval ${record.incidentCode}`,
      meta: `${record.areaName} • ${record.reporterName}`,
      badge: 'Perlu Approval',
      badgeClass: 'border-amber-200 bg-amber-50 text-amber-700',
      to: '/incident',
      icon: AlertTriangle,
      iconClass: 'bg-amber-50 text-amber-600',
    }));

  const overdueCapas = capas
    .filter((record) => isCapaOverdue(record))
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
    .slice(0, 2)
    .map<ActionItem>((record) => ({
      id: record.id,
      title: `Overdue ${record.capaCode}`,
      meta: `${record.areaName} • ${record.picName}`,
      badge: 'Lewat Tenggat',
      badgeClass: 'border-red-200 bg-red-50 text-red-700',
      to: '/capa/kanban',
      icon: Clock,
      iconClass: 'bg-red-50 text-red-600',
    }));

  return [...pendingIncidents, ...overdueCapas].slice(0, 5);
}

export function ExecutiveDashboardPage() {
  const currentUser = useAppStore((s) => s.currentUser);
  const roleMeta = ROLE_METADATA.K3_SUPER;
  const { incidents } = useIncidents();

  const incidentRecords = useMemo(
    () => incidents.map(toIncidentAnalyticsRecord),
    [incidents]
  );

  const monthIncidents = getThisMonthIncidents(incidentRecords);
  const pendingIncidents = incidentRecords.filter(
    (record) => record.status === 'PENDING_APPROVAL'
  );
  const activeCapas = CAPA_ANALYTICS.filter(
    (record) => record.status !== 'CLOSED'
  );
  const overdueCapas = activeCapas.filter((record) => isCapaOverdue(record));
  const waitingVerification = CAPA_ANALYTICS.filter(
    (record) => record.status === 'NEED_VERIFICATION'
  );

  const waitingApprovalTotal =
    pendingIncidents.length + waitingVerification.length;

  const inspection = INSPECTION_MONTHLY_SUMMARY;
  const inspectionPct = Math.round(
    (inspection.completed / inspection.target) * 100
  );

  const actionItems = buildActionItems(incidentRecords, CAPA_ANALYTICS);

  const kpis: {
    label: string;
    value: string;
    hint: string;
    icon: React.ComponentType<{ className?: string }>;
    iconClass: string;
    valueClass: string;
    danger?: boolean;
    progress?: number;
  }[] = [
    {
      label: 'Total Insiden (Bulan Ini)',
      value: String(monthIncidents.length),
      hint: `${incidentRecords.length} total laporan tercatat`,
      icon: AlertTriangle,
      iconClass: 'bg-amber-50 text-amber-600',
      valueClass: 'text-text-heading',
    },
    {
      label: 'Menunggu Approval',
      value: String(waitingApprovalTotal),
      hint: `${pendingIncidents.length} insiden • ${waitingVerification.length} verifikasi CAPA`,
      icon: ClipboardCheck,
      iconClass: 'bg-orange-50 text-orange-600',
      valueClass: 'text-orange-600',
    },
    {
      label: 'CAPA Aktif / Overdue',
      value: String(activeCapas.length),
      hint:
        overdueCapas.length > 0
          ? `${overdueCapas.length} CAPA melewati tenggat`
          : 'Tidak ada CAPA overdue',
      icon: Kanban,
      iconClass:
        overdueCapas.length > 0
          ? 'bg-red-50 text-red-600'
          : 'bg-emerald-50 text-brand-primary',
      valueClass: 'text-text-heading',
      danger: overdueCapas.length > 0,
    },
    {
      label: 'Inspeksi Selesai',
      value: `${inspection.completed} / ${inspection.target}`,
      hint: `${inspectionPct}% target ${inspection.monthLabel}`,
      icon: CheckCircle2,
      iconClass: 'bg-sky-50 text-sky-600',
      valueClass: 'text-text-heading',
      progress: inspectionPct,
    },
  ];



  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <Card className="border-none bg-gradient-to-r from-brand-primary to-brand-hover text-white">
        <CardContent className="flex flex-col gap-5 p-6 sm:p-8 md:flex-row md:items-center md:justify-between">
          <div className="space-y-2">
            <Badge className="border-white/25 bg-white/15 text-white">
              {roleMeta.label}
            </Badge>
            <h1 className="text-2xl font-bold sm:text-3xl">
              Selamat Datang, {currentUser.name}
            </h1>
            <p className="max-w-2xl text-sm text-emerald-100">
              Ringkasan harian lintas modul HSE dan pusat aksi cepat.
            </p>
          </div>
          <Link to="/incident/create" className="shrink-0">
            <Button className="bg-white text-brand-primary hover:bg-emerald-50">
              <AlertTriangle className="h-4 w-4" />
              Lapor Insiden
            </Button>
          </Link>
        </CardContent>
      </Card>

      {/* Cross-module KPI */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 tabular-nums">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <Card key={kpi.label}>
              <CardContent className="p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-text-muted">
                      {kpi.label}
                    </p>
                    <p
                      className={`mt-1 text-2xl font-bold ${kpi.valueClass}`}
                    >
                      {kpi.value}
                    </p>
                  </div>
                  <div
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${kpi.iconClass}`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                </div>
                <p className="mt-1 text-[11px] leading-relaxed text-text-muted">
                  {kpi.hint}
                </p>
                {kpi.danger && (
                  <Badge variant="danger" className="mt-2">
                    <ShieldAlert className="h-3 w-3" />
                    {overdueCapas.length} overdue
                  </Badge>
                )}
                {typeof kpi.progress === 'number' && (
                  <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-brand-primary"
                      style={{ width: `${Math.min(100, kpi.progress)}%` }}
                    />
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Action Center */}
      <Card>
        <CardContent className="p-0">
          <div className="flex items-center justify-between border-b border-border-input px-5 py-4">
            <div>
              <h2 className="text-base font-bold text-text-heading">
                Perlu Tindakan Segera
              </h2>
              <p className="text-xs text-text-muted">
                Approval insiden dan CAPA yang mendekati/melewati tenggat.
              </p>
            </div>
            <Badge variant="warning">{actionItems.length} item</Badge>
          </div>

          {actionItems.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-2 p-10 text-center">
              <CheckCircle2 className="h-6 w-6 text-brand-primary" />
              <p className="text-sm font-semibold text-text-heading">
                Tidak ada tindakan mendesak
              </p>
              <p className="text-xs text-text-muted">
                Semua approval dan tenggat CAPA terkendali.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-border-input">
              {actionItems.map((item) => {
                const Icon = item.icon;
                return (
                  <li key={item.id}>
                    <Link
                      to={item.to}
                      className="flex items-center gap-3 px-5 py-3.5 transition-colors hover:bg-slate-50"
                    >
                      <div
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${item.iconClass}`}
                      >
                        <Icon className="h-4 w-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-text-heading">
                          {item.title}
                        </p>
                        <p className="truncate text-xs text-text-muted">
                          {item.meta}
                        </p>
                      </div>
                      <span
                        className={`hidden rounded-full border px-2.5 py-0.5 text-[11px] font-semibold sm:inline-flex ${item.badgeClass}`}
                      >
                        {item.badge}
                      </span>
                      <ArrowRight className="h-4 w-4 shrink-0 text-text-muted" />
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
