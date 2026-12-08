import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  BarChart3,
  CheckCircle2,
  ClipboardCheck,
  Kanban,
  ListChecks,
  MapPin,
} from 'lucide-react';
import { Badge, Button, Card, CardContent } from '@/components/ui';
import { hasPermission, ROLE_METADATA } from '@/lib/rbac';
import { useAppStore } from '@/stores/useAppStore';
import { useIncidents } from '@/features/incident';
import { useCapa } from '@/features/capa';
import { useMasterAreas } from '@/features/master-area';

export function DashboardPage() {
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

  const pendingIncidents = incidents.filter(
    (i) => i.status === 'PENDING_APPROVAL'
  ).length;
  const approvedIncidents = incidents.filter(
    (i) => i.status === 'APPROVED'
  ).length;

  const capaSource = isExecutor ? myTasks : capas;
  const activeCapas = capaSource.filter((c) => c.status !== 'CLOSED').length;
  const needVerifyCapas = capaSource.filter(
    (c) => c.status === 'NEED_VERIFICATION'
  ).length;
  const closedCapas = capaSource.filter((c) => c.status === 'CLOSED').length;

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <Card className="bg-gradient-to-r from-brand-primary to-brand-hover text-white border-none">
        <CardContent className="p-6 sm:p-8 flex flex-col md:flex-row md:items-center md:justify-between gap-5">
          <div className="space-y-2">
            <Badge className="bg-white/15 text-white border-white/25">
              {roleMeta.label}
            </Badge>
            <h1 className="text-2xl sm:text-3xl font-bold">
              Selamat Datang, {currentUser.name}
            </h1>
            <p className="text-sm text-emerald-100 max-w-2xl">
              {roleMeta.description}
            </p>
          </div>
          {!isCapaMode && hasPermission(activeRole, 'CREATE_INCIDENT') && (
            <Link to="/incident/create" className="shrink-0">
              <Button className="bg-white text-brand-primary hover:bg-emerald-50">
                <AlertTriangle className="h-4 w-4" />
                Lapor Insiden
              </Button>
            </Link>
          )}
        </CardContent>
      </Card>

      {/* KPI Row — adapts cleanly to active mode */}
      {isCapaMode ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 tabular-nums">
          <Card>
            <CardContent className="p-5 flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-text-muted">
                  {isExecutor ? 'Total Tugas Saya' : 'Total CAPA'}
                </p>
                <p className="text-2xl font-bold text-text-heading mt-1">
                  {capaSource.length}
                </p>
              </div>
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
                <BarChart3 className="h-5 w-5" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-5 flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-text-muted">
                  {isExecutor ? 'Sedang Dikerjakan' : 'CAPA Aktif'}
                </p>
                <p className="text-2xl font-bold text-purple-700 mt-1">
                  {activeCapas}
                </p>
              </div>
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-purple-50 text-purple-600">
                <Kanban className="h-5 w-5" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-5 flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-text-muted">
                  Menunggu Verifikasi
                </p>
                <p className="text-2xl font-bold text-orange-600 mt-1">
                  {needVerifyCapas}
                </p>
              </div>
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-orange-50 text-orange-600">
                <ListChecks className="h-5 w-5" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-5 flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-text-muted">
                  {isExecutor ? 'Tugas Selesai' : 'CAPA Selesai'}
                </p>
                <p className="text-2xl font-bold text-brand-primary mt-1">
                  {closedCapas}
                </p>
              </div>
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-brand-primary">
                <CheckCircle2 className="h-5 w-5" />
              </div>
            </CardContent>
          </Card>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 tabular-nums">
          <Card>
            <CardContent className="p-5 flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-text-muted">Total Insiden</p>
                <p className="text-2xl font-bold text-text-heading mt-1">
                  {incidents.length}
                </p>
              </div>
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                <AlertTriangle className="h-5 w-5" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-5 flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-text-muted">
                  Menunggu Approval
                </p>
                <p className="text-2xl font-bold text-orange-600 mt-1">
                  {pendingIncidents}
                </p>
              </div>
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-orange-50 text-orange-600">
                <ClipboardCheck className="h-5 w-5" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-5 flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-text-muted">
                  Insiden Disetujui
                </p>
                <p className="text-2xl font-bold text-brand-primary mt-1">
                  {approvedIncidents}
                </p>
              </div>
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-brand-primary">
                <CheckCircle2 className="h-5 w-5" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-5 flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-text-muted">
                  {isK3Rep ? 'Area Kelolaan' : 'Area Aktif'}
                </p>
                <p className="text-2xl font-bold text-text-heading mt-1">
                  {displayedAreaCount}
                </p>
              </div>
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
                <MapPin className="h-5 w-5" />
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Quick Access Modules — standalone cards matching Stitch */}
      <div className="space-y-3">
        <h2 className="text-base font-bold text-text-heading">Akses Cepat</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {!isCapaMode && hasPermission(activeRole, 'MANAGE_MASTER_AREA') && (
            <Link
              to="/master/area-k3"
              className="group rounded-2xl border border-border-input bg-white p-5 shadow-sm transition-all hover:border-brand-primary hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-brand-primary">
                    <MapPin className="h-4 w-4" />
                  </div>
                  <p className="text-sm font-bold text-text-heading">
                    Master Area
                  </p>
                </div>
                <ArrowRight className="h-4 w-4 text-text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-brand-primary" />
              </div>
              <p className="text-xs text-text-muted mt-2.5 leading-relaxed">
                Pemetaan area pabrik dan PIC K3 Rep.
              </p>
            </Link>
          )}

          {!isCapaMode && hasPermission(activeRole, 'VIEW_INSPECTION') && (
            <Link
              to="/inspection"
              className="group rounded-2xl border border-border-input bg-white p-5 shadow-sm transition-all hover:border-brand-primary hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-50 text-sky-600">
                    <ClipboardCheck className="h-4 w-4" />
                  </div>
                  <p className="text-sm font-bold text-text-heading">
                    Laporan Inspeksi
                  </p>
                </div>
                <ArrowRight className="h-4 w-4 text-text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-brand-primary" />
              </div>
              <p className="text-xs text-text-muted mt-2.5 leading-relaxed">
                Checklist patroli K3, APAR, dan audit 5R secara berkala.
              </p>
            </Link>
          )}

          {!isCapaMode && hasPermission(activeRole, 'VIEW_INCIDENTS') && (
            <Link
              to="/incident"
              className="group rounded-2xl border border-border-input bg-white p-5 shadow-sm transition-all hover:border-brand-primary hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
                    <AlertTriangle className="h-4 w-4" />
                  </div>
                  <p className="text-sm font-bold text-text-heading">
                    Daftar Insiden
                  </p>
                </div>
                <ArrowRight className="h-4 w-4 text-text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-brand-primary" />
              </div>
              <p className="text-xs text-text-muted mt-2.5 leading-relaxed">
                Laporan insiden, persetujuan, dan dokumen korban.
              </p>
            </Link>
          )}

          {isCapaMode && hasPermission(activeRole, 'VIEW_CAPA_DASHBOARD') && (
            <Link
              to="/capa"
              className="group rounded-2xl border border-border-input bg-white p-5 shadow-sm transition-all hover:border-brand-primary hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-brand-primary">
                  <BarChart3 className="h-4 w-4" />
                </div>
                <p className="text-sm font-bold text-text-heading flex-1 ml-2.5">
                  Dashboard CAPA
                </p>
                <ArrowRight className="h-4 w-4 text-text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-brand-primary" />
              </div>
              <p className="text-xs text-text-muted mt-2.5 leading-relaxed">
                Grafik status dan riwayat aktivitas CAPA.
              </p>
            </Link>
          )}

          {isCapaMode && hasPermission(activeRole, 'VIEW_CAPA_KANBAN') && (
            <Link
              to="/capa/kanban"
              className="group rounded-2xl border border-border-input bg-white p-5 shadow-sm transition-all hover:border-brand-primary hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-purple-50 text-purple-600">
                  <Kanban className="h-4 w-4" />
                </div>
                <p className="text-sm font-bold text-text-heading flex-1 ml-2.5">
                  Board CAPA
                </p>
                <ArrowRight className="h-4 w-4 text-text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-brand-primary" />
              </div>
              <p className="text-xs text-text-muted mt-2.5 leading-relaxed">
                Delegasi tugas dan verifikasi bukti pengerjaan.
              </p>
            </Link>
          )}

          {isCapaMode && hasPermission(activeRole, 'VIEW_MY_CAPA_TASKS') && (
            <Link
              to="/capa/my-tasks"
              className="group rounded-2xl border border-border-input bg-white p-5 shadow-sm transition-all hover:border-brand-primary hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-orange-50 text-orange-600">
                  <ListChecks className="h-4 w-4" />
                </div>
                <p className="text-sm font-bold text-text-heading flex-1 ml-2.5">
                  Tugas Saya
                </p>
                <ArrowRight className="h-4 w-4 text-text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-brand-primary" />
              </div>
              <p className="text-xs text-text-muted mt-2.5 leading-relaxed">
                Daftar tindak lanjut dan unggah foto bukti.
              </p>
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
