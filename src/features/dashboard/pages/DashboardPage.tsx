import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import type { LucideIcon } from 'lucide-react';
import {
  AlertTriangle,
  ArrowRight,
  BarChart3,
  CheckCircle2,
  ClipboardCheck,
  Kanban,
  ListChecks,
  MapPin,
  Plus,
  ShieldAlert,
} from 'lucide-react';
import { Badge, Button, Card, CardContent } from '@/components/ui';
import { hasPermission, ROLE_METADATA } from '@/lib/rbac';
import { useAppStore } from '@/stores/useAppStore';
import { useIncidents } from '@/features/incident';
import { isCapaOverdue, useCapa } from '@/features/capa';
import { useMasterAreas } from '@/features/master-area';
import {
  KpiSummaryGrid,
  type KpiSummaryCard,
} from '@/components/dashboard/KpiSummaryGrid';
import { SectionFrame } from '@/components/dashboard/CommandCenterPrimitives';
import { MainWatermarkPattern } from '@/components/ornaments/PineappleOrnaments.jsx';
import { ExecutiveDashboardPage } from './ExecutiveDashboardPage';

export function DashboardPage() {
  const activeRole = useAppStore((s) => s.activeRole);

  if (activeRole === 'K3_SUPER') {
    return <ExecutiveDashboardPage />;
  }

  return <StandardDashboardPage />;
}

interface ActionItem {
  id: string;
  title: string;
  meta: string;
  badge: string;
  badgeClass: string;
  to: string;
  icon: LucideIcon;
  iconClass: string;
}

interface QuickLink {
  to: string;
  label: string;
  description: string;
  icon: LucideIcon;
  iconClass: string;
}

function percentage(value: number, total: number) {
  if (total <= 0) return 0;
  return Math.min(100, Math.round((value / total) * 100));
}

function StandardDashboardPage() {
  const activeRole = useAppStore((s) => s.activeRole);
  const currentUser = useAppStore((s) => s.currentUser);
  const sidebarMode = useAppStore((s) => s.sidebarMode);
  const { incidents } = useIncidents();
  const { capas, myTasks } = useCapa();
  const { activeAreas, myActiveAreas } = useMasterAreas();

  const roleMeta = ROLE_METADATA[activeRole];
  const isExecutor = activeRole === 'AKTOR_CAPA';
  const isCapaMode = sidebarMode === 'CAPA' || isExecutor;
  const isK3Rep = activeRole === 'K3_REP';
  const displayedAreaCount = isK3Rep ? myActiveAreas.length : activeAreas.length;

  const pendingIncidentRecords = incidents.filter(
    (incident) => incident.status === 'PENDING_APPROVAL'
  );
  const approvedIncidents = incidents.filter(
    (incident) => incident.status === 'APPROVED'
  ).length;

  const capaSource = isExecutor ? myTasks : capas;
  const activeCapas = capaSource.filter((capa) => capa.status !== 'CLOSED').length;
  const needVerifyCapas = capaSource.filter(
    (capa) => capa.status === 'NEED_VERIFICATION'
  ).length;
  const closedCapas = capaSource.filter((capa) => capa.status === 'CLOSED').length;
  const overdueCapas = capaSource.filter((capa) => isCapaOverdue(capa));

  const cards: KpiSummaryCard[] = isCapaMode
    ? [
        {
          label: isExecutor ? 'Total Tugas Saya' : 'Total CAPA',
          value: String(capaSource.length),
          hint: 'Sesuai data yang terlihat',
          info: isExecutor
            ? 'Jumlah tugas CAPA yang ditugaskan kepada Anda.'
            : 'Jumlah seluruh CAPA yang terlihat oleh peran Anda.',
          badge: 'Filter aktif',
          icon: ClipboardCheck,
          tone: 'amber',
        },
        {
          label: isExecutor ? 'Sedang Dikerjakan' : 'CAPA Aktif',
          value: String(activeCapas),
          hint: 'Belum berstatus CLOSED',
          info: 'CAPA yang masih berjalan dan belum selesai. Perlu dipantau hingga bukti perbaikan diverifikasi.',
          badge: 'Belum CLOSED',
          icon: Kanban,
          tone: 'blue',
          progress: percentage(activeCapas, capaSource.length),
        },
        {
          label: 'Menunggu Verifikasi',
          value: String(needVerifyCapas),
          hint: 'Status NEED_VERIFICATION',
          info: 'CAPA yang bukti perbaikannya menunggu pengecekan. Menunjukkan antrean verifikasi.',
          badge: 'NEED_VERIFICATION',
          icon: ClipboardCheck,
          tone: 'violet',
          progress: percentage(needVerifyCapas, capaSource.length),
        },
        {
          label: isExecutor ? 'Tugas Selesai' : 'CAPA Selesai',
          value: String(closedCapas),
          hint: 'Status CLOSED',
          info: 'CAPA yang sudah selesai dan ditutup. Menandai tindak lanjut yang telah tuntas.',
          badge: 'CLOSED',
          icon: CheckCircle2,
          tone: 'lime',
          progress: percentage(closedCapas, capaSource.length),
        },
      ]
    : [
        {
          label: 'Total Insiden',
          value: String(incidents.length),
          hint: 'Sesuai data yang terlihat',
          info: 'Jumlah seluruh laporan insiden yang terlihat oleh peran Anda.',
          badge: 'Filter aktif',
          icon: AlertTriangle,
          tone: 'amber',
        },
        {
          label: 'Menunggu Approval',
          value: String(pendingIncidentRecords.length),
          hint: 'Status PENDING_APPROVAL',
          info: 'Laporan insiden yang masih menunggu persetujuan. Menunjukkan antrean approval.',
          badge: 'PENDING_APPROVAL',
          icon: ClipboardCheck,
          tone: 'blue',
          progress: percentage(pendingIncidentRecords.length, incidents.length),
        },
        {
          label: 'Insiden Disetujui',
          value: String(approvedIncidents),
          hint: 'Status APPROVED',
          info: 'Laporan insiden yang sudah disetujui dan siap masuk proses tindak lanjut.',
          badge: 'APPROVED',
          icon: CheckCircle2,
          tone: 'lime',
          progress: percentage(approvedIncidents, incidents.length),
        },
        {
          label: isK3Rep ? 'Area Kelolaan' : 'Area Aktif',
          value: String(displayedAreaCount),
          hint: isK3Rep ? 'Area yang Anda kelola' : 'Area aktif di sistem',
          info: 'Jumlah area yang aktif dan dapat dipantau pada peran Anda.',
          badge: 'Master Area',
          icon: MapPin,
          tone: 'violet',
        },
        {
          label: 'Total CAPA',
          value: String(capas.length),
          hint: 'Seluruh tindak lanjut',
          info: 'Jumlah seluruh CAPA yang terlihat oleh peran Anda.',
          badge: 'CAPA',
          icon: Kanban,
          tone: 'blue',
        },
        {
          label: 'CAPA Aktif',
          value: String(activeCapas),
          hint: 'Belum berstatus CLOSED',
          info: 'CAPA yang masih berjalan dan belum selesai.',
          badge: 'Belum CLOSED',
          icon: ClipboardCheck,
          tone: 'amber',
          progress: percentage(activeCapas, capas.length),
        },
        {
          label: 'Menunggu Verifikasi',
          value: String(needVerifyCapas),
          hint: 'Status NEED_VERIFICATION',
          info: 'CAPA yang menunggu pengecekan sebelum dinyatakan selesai.',
          badge: 'NEED_VERIFICATION',
          icon: ShieldAlert,
          tone: 'red',
          progress: percentage(needVerifyCapas, capas.length),
        },
        {
          label: 'CAPA Selesai',
          value: String(closedCapas),
          hint: 'Status CLOSED',
          info: 'CAPA yang sudah selesai dan ditutup.',
          badge: 'CLOSED',
          icon: CheckCircle2,
          tone: 'lime',
          progress: percentage(closedCapas, capas.length),
        },
      ];

  const actionItems = useMemo<ActionItem[]>(() => {
    const pending = pendingIncidentRecords
      .slice()
      .sort((left, right) => right.incidentDate.localeCompare(left.incidentDate))
      .slice(0, 3)
      .map<ActionItem>((incident) => ({
        id: `incident-${incident.id}`,
        title: `Approval ${incident.incidentCode}`,
        meta: `${incident.areaName} • ${incident.reporterName}`,
        badge: 'Perlu Approval',
        badgeClass: 'border-amber-200 bg-amber-50 text-amber-700',
        to: `/incident/${incident.id}`,
        icon: AlertTriangle,
        iconClass: 'bg-amber-50 text-amber-600',
      }));

    const overdue = overdueCapas
      .slice()
      .sort((left, right) => left.dueDate.localeCompare(right.dueDate))
      .slice(0, 3)
      .map<ActionItem>((capa) => ({
        id: `capa-${capa.id}`,
        title: `Overdue ${capa.capaCode}`,
        meta: `${capa.department} • ${capa.assigneeName ?? capa.createdBy}`,
        badge: 'Lewat Tenggat',
        badgeClass: 'border-red-200 bg-red-50 text-red-700',
        to: '/capa/kanban',
        icon: ShieldAlert,
        iconClass: 'bg-red-50 text-red-600',
      }));

    return [...pending, ...overdue].slice(0, 5);
  }, [pendingIncidentRecords, overdueCapas]);

  const quickLinks = useMemo<QuickLink[]>(() => {
    const links: (QuickLink | null)[] = [
      hasPermission(activeRole, 'VIEW_INCIDENTS')
        ? {
            to: '/incident/dashboard',
            label: 'Dashboard Insiden',
            description: 'Analitik lokasi, tren, dan tindak lanjut insiden.',
            icon: BarChart3,
            iconClass: 'bg-amber-50 text-amber-600',
          }
        : null,
      hasPermission(activeRole, 'VIEW_INSPECTION')
        ? {
            to: '/inspection/dashboard',
            label: 'Dashboard Inspeksi',
            description: 'Kepatuhan checklist, temuan, dan sebaran area.',
            icon: ClipboardCheck,
            iconClass: 'bg-lime-50 text-[#84B819]',
          }
        : null,
      hasPermission(activeRole, 'VIEW_CAPA_DASHBOARD')
        ? {
            to: '/capa',
            label: 'Dashboard CAPA',
            description: 'Kepatuhan tenggat dan penyelesaian per area/PIC.',
            icon: Kanban,
            iconClass: 'bg-blue-50 text-blue-600',
          }
        : null,
      hasPermission(activeRole, 'VIEW_MY_CAPA_TASKS')
        ? {
            to: '/capa/my-tasks',
            label: 'Tugas Saya',
            description: 'Daftar CAPA yang perlu Anda kerjakan.',
            icon: ListChecks,
            iconClass: 'bg-violet-50 text-violet-600',
          }
        : null,
      hasPermission(activeRole, 'VIEW_CAPA_KANBAN')
        ? {
            to: '/capa/kanban',
            label: 'Board CAPA',
            description: 'Lihat dan kelola seluruh tindak lanjut.',
            icon: Kanban,
            iconClass: 'bg-orange-50 text-orange-600',
          }
        : null,
      hasPermission(activeRole, 'CREATE_INCIDENT')
        ? {
            to: '/incident/create',
            label: 'Lapor Insiden',
            description: 'Kirim laporan kejadian baru dari lapangan.',
            icon: Plus,
            iconClass: 'bg-red-50 text-red-600',
          }
        : null,
    ];

    return links.filter((link): link is QuickLink => Boolean(link));
  }, [activeRole]);

  return (
    <div className="theme-luxe dashboard-grid-bg relative isolate -m-4 min-h-[calc(100vh-4rem)] p-3 sm:-m-6 sm:p-4 lg:-m-8 lg:p-5">
      <MainWatermarkPattern className="z-0" />

      <div className="relative z-10 space-y-3">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-bold tracking-tight text-text-heading">
                HSE Command Center
              </h1>
              <Badge
                variant="success"
                className="border-lime-300/70 bg-lime-100/90 text-[11px] text-lime-800"
              >
                {roleMeta.label}
              </Badge>
            </div>
            <p className="mt-1 text-xs text-text-muted">
              Selamat datang, {currentUser.name}. Ringkasan lintas modul HSE dan
              pusat tindakan cepat untuk peran Anda.
            </p>
          </div>
          {hasPermission(activeRole, 'CREATE_INCIDENT') && (
            <Link to="/incident/create" className="shrink-0">
              <Button
                variant="outline"
                size="sm"
                className="rounded-full border-white/70 bg-white/80 px-4 shadow-sm backdrop-blur hover:bg-white"
              >
                <AlertTriangle className="h-4 w-4" />
                Lapor Insiden
              </Button>
            </Link>
          )}
        </div>

        <KpiSummaryGrid cards={cards} compact />

        <div className="grid gap-3 lg:grid-cols-2">
          <SectionFrame
            id="actions"
            title="Perlu Tindakan Segera"
            info="Daftar approval insiden dan CAPA yang melewati tenggat pada data yang terlihat oleh peran Anda."
          >
            <Card className="flex h-full flex-col">
              <CardContent className="flex-1 p-0">
                {actionItems.length ? (
                  <ul className="divide-y divide-border-input">
                    {actionItems.map((item) => {
                      const Icon = item.icon;
                      return (
                        <li key={item.id}>
                          <Link
                            to={item.to}
                            className="flex items-center gap-3 px-4 py-2.5 transition-colors hover:bg-white/45"
                          >
                            <div
                              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${item.iconClass}`}
                            >
                              <Icon className="h-4 w-4" />
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-xs font-semibold text-text-heading">
                                {item.title}
                              </p>
                              <p className="truncate text-[10px] text-text-muted">
                                {item.meta}
                              </p>
                            </div>
                            <span
                              className={`hidden rounded-full border px-2 py-0.5 text-[10px] font-semibold sm:inline-flex ${item.badgeClass}`}
                            >
                              {item.badge}
                            </span>
                            <ArrowRight className="h-3.5 w-3.5 shrink-0 text-text-muted" />
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                ) : (
                  <div className="flex flex-col items-center justify-center gap-2 p-8 text-center">
                    <CheckCircle2 className="h-6 w-6 text-brand-primary" />
                    <p className="text-sm font-semibold text-text-heading">
                      Tidak ada tindakan mendesak
                    </p>
                    <p className="text-xs text-text-muted">
                      Semua approval dan tenggat CAPA terkendali.
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </SectionFrame>

          <SectionFrame
            id="quick-links"
            title="Akses Cepat"
            info="Pintasan ke dashboard dan daftar tugas yang paling relevan dengan peran Anda."
          >
            <div className="grid gap-2 sm:grid-cols-2">
              {quickLinks.map((link) => {
                const Icon = link.icon;
                return (
                  <Link
                    key={link.to}
                    to={link.to}
                    className="group flex items-start gap-2.5 rounded-xl border border-white/80 bg-white/55 p-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.7)] backdrop-blur-sm transition-colors hover:border-[#84B819]/40 hover:bg-white/80"
                  >
                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${link.iconClass}`}
                    >
                      <Icon className="h-4 w-4" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center justify-between gap-1 text-xs font-semibold text-text-heading">
                        {link.label}
                        <ArrowRight className="h-3 w-3 shrink-0 text-text-muted transition-transform group-hover:translate-x-0.5" />
                      </span>
                      <span className="mt-0.5 block text-[10px] leading-snug text-text-muted">
                        {link.description}
                      </span>
                    </span>
                  </Link>
                );
              })}
            </div>
          </SectionFrame>
        </div>
      </div>
    </div>
  );
}
