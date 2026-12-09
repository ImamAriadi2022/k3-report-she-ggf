import { Link } from 'react-router-dom';
import {
  AlertTriangle,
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
import { ExecutiveDashboardPage } from './ExecutiveDashboardPage';

export function DashboardPage() {
  const activeRole = useAppStore((s) => s.activeRole);

  if (activeRole === 'K3_SUPER') {
    return <ExecutiveDashboardPage />;
  }

  return <StandardDashboardPage />;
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
          {hasPermission(activeRole, 'CREATE_INCIDENT') && (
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

    </div>
  );
}
