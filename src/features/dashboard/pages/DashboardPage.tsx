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
import { Badge, Button, Card, CardContent, CardHeader, CardTitle } from '@/components/ui';
import { hasPermission, ROLE_METADATA } from '@/lib/rbac';
import { useAppStore } from '@/stores/useAppStore';
import { useIncidents } from '@/features/incident';
import { useCapa } from '@/features/capa';
import { useMasterAreas } from '@/features/master-area';

export function DashboardPage() {
  const activeRole = useAppStore((s) => s.activeRole);
  const currentUser = useAppStore((s) => s.currentUser);
  const { allIncidents } = useIncidents();
  const { capas } = useCapa();
  const { activeAreas } = useMasterAreas();

  const roleMeta = ROLE_METADATA[activeRole];
  const pendingIncidents = allIncidents.filter(
    (i) => i.status === 'PENDING_APPROVAL'
  ).length;
  const activeCapas = capas.filter((c) => c.status !== 'CLOSED').length;
  const closedCapas = capas.filter((c) => c.status === 'CLOSED').length;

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
              {roleMeta.description} Gunakan <strong>Role Switcher</strong> di kanan atas untuk menguji alur end-to-end antar peran secara instan.
            </p>
          </div>
          {hasPermission(activeRole, 'CREATE_INCIDENT') && (
            <Link to="/incident/create" className="shrink-0">
              <Button className="bg-white text-brand-primary hover:bg-emerald-50">
                <AlertTriangle className="h-4 w-4" />
                Lapor Insiden K3
              </Button>
            </Link>
          )}
        </CardContent>
      </Card>

      {/* KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-text-muted">Total Insiden</p>
              <p className="text-2xl font-bold text-text-heading mt-1">
                {allIncidents.length}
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
              <p className="text-xs font-medium text-text-muted">Menunggu Approval</p>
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
              <p className="text-xs font-medium text-text-muted">CAPA Aktif</p>
              <p className="text-2xl font-bold text-purple-700 mt-1">{activeCapas}</p>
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
                CAPA Selesai ({activeAreas.length} Area)
              </p>
              <p className="text-2xl font-bold text-brand-primary mt-1">{closedCapas}</p>
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-brand-primary">
              <CheckCircle2 className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Access Modules */}
      <Card>
        <CardHeader>
          <CardTitle>Akses Cepat Sesuai Peran ({roleMeta.shortLabel})</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {hasPermission(activeRole, 'MANAGE_MASTER_AREA') && (
            <Link
              to="/master/area-k3"
              className="group rounded-xl border border-border-input p-4 transition-all hover:border-brand-primary hover:bg-emerald-50/30"
            >
              <div className="flex items-center justify-between">
                <MapPin className="h-5 w-5 text-brand-primary" />
                <ArrowRight className="h-4 w-4 text-text-muted group-hover:text-brand-primary" />
              </div>
              <p className="mt-3 text-sm font-bold text-text-heading">
                Master Area &amp; K3 Rep
              </p>
              <p className="text-xs text-text-muted mt-1">
                Kelola PIC area pabrik yang tersinkron ke form pelaporan.
              </p>
            </Link>
          )}

          {hasPermission(activeRole, 'VIEW_INCIDENTS') && (
            <Link
              to="/incident"
              className="group rounded-xl border border-border-input p-4 transition-all hover:border-brand-primary hover:bg-emerald-50/30"
            >
              <div className="flex items-center justify-between">
                <AlertTriangle className="h-5 w-5 text-amber-600" />
                <ArrowRight className="h-4 w-4 text-text-muted group-hover:text-brand-primary" />
              </div>
              <p className="mt-3 text-sm font-bold text-text-heading">
                Incident Management
              </p>
              <p className="text-xs text-text-muted mt-1">
                Lihat daftar insiden, approval K3 Rep, &amp; dokumen korban.
              </p>
            </Link>
          )}

          {hasPermission(activeRole, 'VIEW_CAPA_DASHBOARD') && (
            <Link
              to="/capa"
              className="group rounded-xl border border-border-input p-4 transition-all hover:border-brand-primary hover:bg-emerald-50/30"
            >
              <div className="flex items-center justify-between">
                <BarChart3 className="h-5 w-5 text-brand-primary" />
                <ArrowRight className="h-4 w-4 text-text-muted group-hover:text-brand-primary" />
              </div>
              <p className="mt-3 text-sm font-bold text-text-heading">
                Dashboard &amp; Log CAPA
              </p>
              <p className="text-xs text-text-muted mt-1">
                Grafik Recharts interaktif &amp; riwayat audit log CAPA.
              </p>
            </Link>
          )}

          {hasPermission(activeRole, 'VIEW_CAPA_KANBAN') && (
            <Link
              to="/capa/kanban"
              className="group rounded-xl border border-border-input p-4 transition-all hover:border-brand-primary hover:bg-emerald-50/30"
            >
              <div className="flex items-center justify-between">
                <Kanban className="h-5 w-5 text-purple-600" />
                <ArrowRight className="h-4 w-4 text-text-muted group-hover:text-brand-primary" />
              </div>
              <p className="mt-3 text-sm font-bold text-text-heading">
                Kanban Delegasi &amp; Verifikasi
              </p>
              <p className="text-xs text-text-muted mt-1">
                Alur OPEN &rarr; DELEGATED &rarr; IN_PROGRESS &rarr; CLOSED.
              </p>
            </Link>
          )}

          {hasPermission(activeRole, 'VIEW_MY_CAPA_TASKS') && (
            <Link
              to="/capa/my-tasks"
              className="group rounded-xl border border-border-input p-4 transition-all hover:border-brand-primary hover:bg-emerald-50/30"
            >
              <div className="flex items-center justify-between">
                <ListChecks className="h-5 w-5 text-orange-600" />
                <ArrowRight className="h-4 w-4 text-text-muted group-hover:text-brand-primary" />
              </div>
              <p className="mt-3 text-sm font-bold text-text-heading">
                Tugas CAPA Saya
              </p>
              <p className="text-xs text-text-muted mt-1">
                Kerjakan tugas delegasi &amp; unggah foto bukti perbaikan.
              </p>
            </Link>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
