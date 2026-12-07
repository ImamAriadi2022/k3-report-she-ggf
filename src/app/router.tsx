import React from 'react';
import { Navigate, Route, Routes, Link } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { Button, Card, CardContent } from '@/components/ui';
import { canAccessRoute, ROLE_METADATA, type RoleType } from '@/lib/rbac';
import { useAppStore } from '@/stores/useAppStore';
import { AuthLayout } from './layouts/AuthLayout';
import { DashboardLayout } from './layouts/DashboardLayout';
import { PublicLayout } from './layouts/PublicLayout';
import { LoginPage } from '@/features/auth';
import {
  DownloadAppsPage,
  GuestIncidentPage,
  LandingPage,
} from '@/features/landing';
import { DashboardPage } from '@/features/dashboard/pages/DashboardPage';
import { MasterAreaPage } from '@/features/master-area';
import { InspectionListPage } from '@/features/inspection';
import {
  IncidentCreatePage,
  IncidentDetailPage,
  IncidentListPage,
} from '@/features/incident';
import {
  CapaDashboardPage,
  CapaKanbanPage,
  MyCapaTasksPage,
} from '@/features/capa';

interface RoleGuardProps {
  allowedRoles: RoleType[];
  children: React.ReactNode;
}

function RoleGuard({ allowedRoles, children }: RoleGuardProps) {
  const isAuthenticated = useAppStore((s) => s.isAuthenticated);
  const activeRole = useAppStore((s) => s.activeRole);

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (!canAccessRoute(activeRole, allowedRoles)) {
    return (
      <DashboardLayout>
        <Card className="max-w-lg mx-auto mt-12">
          <CardContent className="p-8 text-center space-y-4">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 text-red-600">
              <ShieldAlert className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-text-heading">
                Akses Dibatasi (RBAC)
              </h2>
              <p className="mt-1 text-sm text-text-muted">
                Peran aktif Anda (<strong>{ROLE_METADATA[activeRole].label}</strong>) tidak memiliki izin untuk membuka halaman ini.
              </p>
            </div>
            <Link to={ROLE_METADATA[activeRole].defaultRoute} className="inline-block">
              <Button>Kembali ke Halaman Utama Peran</Button>
            </Link>
          </CardContent>
        </Card>
      </DashboardLayout>
    );
  }

  return <DashboardLayout>{children}</DashboardLayout>;
}

const ALL_ROLES: RoleType[] = [
  'PELAPOR',
  'K3_SUPER',
  'K3_REP',
  'LEADER_DEPT',
  'AKTOR_CAPA',
];

export function AppRouter() {
  const isAuthenticated = useAppStore((s) => s.isAuthenticated);
  const activeRole = useAppStore((s) => s.activeRole);

  return (
    <Routes>
      {/* Public Routes (Landing Page, Guest Reporting, Download Apps) */}
      <Route
        path="/"
        element={
          <PublicLayout>
            <LandingPage />
          </PublicLayout>
        }
      />

      <Route
        path="/lapor/tamu"
        element={
          <PublicLayout>
            <GuestIncidentPage />
          </PublicLayout>
        }
      />

      <Route
        path="/download"
        element={
          <PublicLayout>
            <DownloadAppsPage />
          </PublicLayout>
        }
      />

      <Route
        path="/login"
        element={
          isAuthenticated ? (
            <Navigate to={ROLE_METADATA[activeRole].defaultRoute} replace />
          ) : (
            <AuthLayout>
              <LoginPage />
            </AuthLayout>
          )
        }
      />

      <Route
        path="/dashboard"
        element={
          <RoleGuard allowedRoles={ALL_ROLES}>
            <DashboardPage />
          </RoleGuard>
        }
      />

      <Route
        path="/master/area-k3"
        element={
          <RoleGuard allowedRoles={['K3_SUPER']}>
            <MasterAreaPage />
          </RoleGuard>
        }
      />

      <Route
        path="/inspection"
        element={
          <RoleGuard
            allowedRoles={['K3_SUPER', 'K3_REP', 'LEADER_DEPT', 'PELAPOR']}
          >
            <InspectionListPage />
          </RoleGuard>
        }
      />

      <Route
        path="/incident"
        element={
          <RoleGuard
            allowedRoles={['PELAPOR', 'K3_SUPER', 'K3_REP', 'LEADER_DEPT']}
          >
            <IncidentListPage />
          </RoleGuard>
        }
      />

      <Route
        path="/incident/create"
        element={
          <RoleGuard allowedRoles={['PELAPOR', 'K3_SUPER', 'K3_REP']}>
            <IncidentCreatePage />
          </RoleGuard>
        }
      />

      <Route
        path="/incident/:id"
        element={
          <RoleGuard
            allowedRoles={['PELAPOR', 'K3_SUPER', 'K3_REP', 'LEADER_DEPT']}
          >
            <IncidentDetailPage />
          </RoleGuard>
        }
      />

      <Route
        path="/capa"
        element={
          <RoleGuard allowedRoles={['K3_SUPER', 'K3_REP', 'LEADER_DEPT']}>
            <CapaDashboardPage />
          </RoleGuard>
        }
      />

      <Route
        path="/capa/kanban"
        element={
          <RoleGuard allowedRoles={['K3_SUPER', 'K3_REP', 'LEADER_DEPT']}>
            <CapaKanbanPage />
          </RoleGuard>
        }
      />

      <Route
        path="/capa/my-tasks"
        element={
          <RoleGuard allowedRoles={['AKTOR_CAPA', 'K3_SUPER']}>
            <MyCapaTasksPage />
          </RoleGuard>
        }
      />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
