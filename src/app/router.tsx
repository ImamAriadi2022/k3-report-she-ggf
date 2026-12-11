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
import { InspectionDashboardPage, InspectionListPage } from '@/features/inspection';
import {
  IncidentCreatePage,
  IncidentDashboardPage,
  IncidentDetailPage,
  IncidentListPage,
} from '@/features/incident';
import {
  CapaDashboardPage,
  CapaKanbanPage,
  MyCapaTasksPage,
} from '@/features/capa';
import { DailyReportPage } from '@/features/daily-report';
import { ManageDownloadFeaturesPage } from '@/features/download-features';
import { UserManagementPage } from '@/features/user-management';
import { MasterDepartmentPage } from '@/features/master-department';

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
                Akses Terbatas
              </h2>
              <p className="mt-1 text-sm text-text-muted">
                Akun Anda ({ROLE_METADATA[activeRole].label}) tidak memiliki izin untuk membuka halaman ini.
              </p>
            </div>
            <Link to={ROLE_METADATA[activeRole].defaultRoute} className="inline-block">
              <Button>Kembali</Button>
            </Link>
          </CardContent>
        </Card>
      </DashboardLayout>
    );
  }

  return <DashboardLayout>{children}</DashboardLayout>;
}

const ALL_ROLES: RoleType[] = [
  'EMPLOYEE',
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
        path="/admin/users"
        element={
          <RoleGuard allowedRoles={['K3_SUPER']}>
            <UserManagementPage />
          </RoleGuard>
        }
      />

      <Route
        path="/admin/departments"
        element={
          <RoleGuard allowedRoles={['K3_SUPER']}>
            <MasterDepartmentPage />
          </RoleGuard>
        }
      />

      <Route
        path="/inspection/dashboard"
        element={
          <RoleGuard allowedRoles={['K3_SUPER', 'K3_REP', 'LEADER_DEPT']}>
            <InspectionDashboardPage />
          </RoleGuard>
        }
      />

      <Route
        path="/inspection"
        element={
          <RoleGuard allowedRoles={['K3_SUPER', 'K3_REP', 'LEADER_DEPT']}>
            <InspectionListPage />
          </RoleGuard>
        }
      />

      <Route
        path="/incident"
        element={
          <RoleGuard
            allowedRoles={[
              'EMPLOYEE',
              'K3_SUPER',
              'K3_REP',
              'LEADER_DEPT',
              'AKTOR_CAPA',
            ]}
          >
            <IncidentListPage />
          </RoleGuard>
        }
      />

      <Route
        path="/incident/create"
        element={
          <RoleGuard
            allowedRoles={[
              'EMPLOYEE',
              'K3_SUPER',
              'K3_REP',
              'LEADER_DEPT',
              'AKTOR_CAPA',
            ]}
          >
            <IncidentCreatePage />
          </RoleGuard>
        }
      />

      <Route
        path="/incident/dashboard"
        element={
          <RoleGuard allowedRoles={['K3_SUPER', 'K3_REP']}>
            <IncidentDashboardPage />
          </RoleGuard>
        }
      />

      <Route
        path="/incident/:id"
        element={
          <RoleGuard
            allowedRoles={[
              'EMPLOYEE',
              'K3_SUPER',
              'K3_REP',
              'LEADER_DEPT',
              'AKTOR_CAPA',
            ]}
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

      <Route
        path="/developer/download-features"
        element={
          <RoleGuard allowedRoles={['DEVELOPER']}>
            <ManageDownloadFeaturesPage />
          </RoleGuard>
        }
      />

      <Route
        path="/dailiy-report"
        element={
          <div className="min-h-screen bg-bg-canvas">
            <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
              <DailyReportPage />
            </div>
          </div>
        }
      />

      <Route
        path="/daily-report"
        element={
          <div className="min-h-screen bg-bg-canvas">
            <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
              <DailyReportPage />
            </div>
          </div>
        }
      />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
