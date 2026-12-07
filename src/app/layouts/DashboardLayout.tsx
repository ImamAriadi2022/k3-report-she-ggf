import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  ClipboardCheck,
  Kanban,
  LayoutDashboard,
  ListChecks,
  LogOut,
  MapPin,
  Menu,
  RotateCcw,
  ShieldCheck,
  X,
} from 'lucide-react';
import { hasPermission, type Permission } from '@/lib/rbac';
import { cn } from '@/lib/cn';
import { useAppStore } from '@/stores/useAppStore';
import { RoleSwitcher } from '@/features/auth';

interface NavItem {
  label: string;
  to: string;
  icon: React.ComponentType<{ className?: string }>;
  permission: Permission;
  end?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  {
    label: 'Dashboard HSE',
    to: '/dashboard',
    icon: LayoutDashboard,
    permission: 'VIEW_DASHBOARD',
  },
  {
    label: 'Master Area & K3 Rep',
    to: '/master/area-k3',
    icon: MapPin,
    permission: 'MANAGE_MASTER_AREA',
  },
  {
    label: 'Inspection Report',
    to: '/inspection',
    icon: ClipboardCheck,
    permission: 'VIEW_INSPECTION',
  },
  {
    label: 'Incident Management',
    to: '/incident',
    icon: AlertTriangle,
    permission: 'VIEW_INCIDENTS',
  },
  {
    label: 'Dashboard CAPA',
    to: '/capa',
    icon: BarChart3,
    permission: 'VIEW_CAPA_DASHBOARD',
    end: true,
  },
  {
    label: 'Kanban CAPA',
    to: '/capa/kanban',
    icon: Kanban,
    permission: 'VIEW_CAPA_KANBAN',
  },
  {
    label: 'Tugas CAPA Saya',
    to: '/capa/my-tasks',
    icon: ListChecks,
    permission: 'VIEW_MY_CAPA_TASKS',
  },
];

export function DashboardLayout({ children }: { children: React.ReactNode }) {
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const activeRole = useAppStore((s) => s.activeRole);
  const logout = useAppStore((s) => s.logout);
  const resetDemoData = useAppStore((s) => s.resetDemoData);
  const toast = useAppStore((s) => s.toast);
  const showToast = useAppStore((s) => s.showToast);

  const visibleNavItems = NAV_ITEMS.filter((item) =>
    hasPermission(activeRole, item.permission)
  );

  const handleResetDemo = () => {
    resetDemoData();
    showToast('Seluruh data demo berhasil di-reset ke kondisi awal.', 'success');
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-white border-r border-border-input">
      <div>
        {/* Brand Header */}
        <div className="flex h-16 items-center justify-between border-b border-border-input px-5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-primary text-white shadow-sm">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-text-heading leading-none">
                GGF Genesys
              </p>
              <p className="text-[11px] font-semibold text-brand-primary mt-0.5">
                HSE Integrated
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-1.5 text-text-muted hover:bg-slate-100 lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="p-3 space-y-1">
          <p className="px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-text-muted">
            Menu Utama
          </p>
          {visibleNavItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all',
                    isActive
                      ? 'bg-brand-primary text-white shadow-sm'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-text-heading'
                  )
                }
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* Sidebar Footer: Reset Demo Data & Logout */}
      <div className="border-t border-border-input p-3 space-y-2">
        <button
          type="button"
          onClick={handleResetDemo}
          className="flex w-full items-center gap-2.5 rounded-xl border border-border-input bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-600 transition-colors hover:border-amber-300 hover:bg-amber-50 hover:text-amber-800"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset Demo Data
        </button>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2 text-xs font-semibold text-red-600 transition-colors hover:bg-red-50"
        >
          <LogOut className="h-3.5 w-3.5" />
          Keluar ke Login
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-bg-canvas flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block lg:w-64 lg:shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Sidebar Drawer */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-[1px] lg:hidden"
          onClick={() => setSidebarOpen(false)}
        >
          <div
            className="h-full w-64 bg-white shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            {sidebarContent}
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex flex-1 flex-col min-w-0">
        {/* Top Header */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border-input bg-white/95 px-4 sm:px-6 backdrop-blur">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg border border-border-input p-2 text-text-heading hover:bg-slate-50 lg:hidden"
              aria-label="Buka menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="hidden md:block">
              <span className="text-xs font-semibold text-text-muted">
                Portal HSE Terintegrasi • Preview Mode (LocalStorage)
              </span>
            </div>
          </div>

          <RoleSwitcher />
        </header>

        {/* Main Body */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Floating Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 rounded-xl border border-border-input bg-white px-4 py-3 shadow-lg">
          <CheckCircle2
            className={cn(
              'h-5 w-5 shrink-0',
              toast.type === 'error'
                ? 'text-red-600'
                : toast.type === 'warning'
                ? 'text-amber-600'
                : toast.type === 'info'
                ? 'text-sky-600'
                : 'text-brand-primary'
            )}
          />
          <p className="text-sm font-medium text-text-heading">{toast.message}</p>
        </div>
      )}
    </div>
  );
}
