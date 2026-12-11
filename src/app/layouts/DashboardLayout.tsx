import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  BarChart3,
  Building2,
  Check,
  CheckCircle2,
  ChevronDown,
  ClipboardCheck,
  Database,
  Kanban,
  Layers,
  LayoutDashboard,
  ListChecks,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  Users,
  X,
} from 'lucide-react';
import { hasPermission, type Permission, type RoleType } from '@/lib/rbac';
import { cn } from '@/lib/cn';
import { type SidebarMode, useAppStore } from '@/stores/useAppStore';
import { UserMenu } from '@/features/auth';
import { SuperK3NavbarWidgets } from '../components/SuperK3NavbarWidgets';
import { SidebarPineappleIllustration } from '@/components/ornaments/PineappleOrnaments.jsx';

interface NavItem {
  label: string;
  to: string;
  icon: React.ComponentType<{ className?: string }>;
  permission: Permission;
  mode: SidebarMode | 'BOTH';
  end?: boolean;
  allowedRoles?: RoleType[];
}

const NAV_ITEMS: NavItem[] = [
  {
    label: 'Dashboard',
    to: '/dashboard',
    icon: LayoutDashboard,
    permission: 'VIEW_DASHBOARD',
    mode: 'BOTH',
  },
  {
    label: 'Master User',
    to: '/admin/users',
    icon: Users,
    permission: 'MANAGE_USERS',
    mode: 'BOTH',
    allowedRoles: ['K3_SUPER'],
  },
  {
    label: 'Master Departemen',
    to: '/admin/departments',
    icon: Building2,
    permission: 'MANAGE_USERS',
    mode: 'BOTH',
    allowedRoles: ['K3_SUPER'],
  },
  {
    label: 'Dashboard Inspeksi',
    to: '/inspection/dashboard',
    icon: BarChart3,
    permission: 'VIEW_INSPECTION',
    mode: 'INCIDENT',
    end: true,
  },
  {
    label: 'Daftar Inspeksi',
    to: '/inspection',
    icon: ClipboardCheck,
    permission: 'VIEW_INSPECTION',
    mode: 'INCIDENT',
  },
  {
    label: 'Insiden',
    to: '/incident',
    icon: AlertTriangle,
    permission: 'VIEW_INCIDENTS',
    mode: 'INCIDENT',
  },
  {
    label: 'Dashboard Insiden',
    to: '/incident/dashboard',
    icon: BarChart3,
    permission: 'VIEW_INCIDENTS',
    mode: 'INCIDENT',
    end: true,
    allowedRoles: ['K3_SUPER', 'K3_REP'],
  },
  {
    label: 'Dashboard CAPA',
    to: '/capa',
    icon: BarChart3,
    permission: 'VIEW_CAPA_DASHBOARD',
    mode: 'CAPA',
    end: true,
  },
  {
    label: 'Board CAPA',
    to: '/capa/kanban',
    icon: Kanban,
    permission: 'VIEW_CAPA_KANBAN',
    mode: 'CAPA',
  },
  {
    label: 'Tugas Saya',
    to: '/capa/my-tasks',
    icon: ListChecks,
    permission: 'VIEW_MY_CAPA_TASKS',
    mode: 'CAPA',
  },
  {
    label: 'Fitur Download',
    to: '/developer/download-features',
    icon: Layers,
    permission: 'MANAGE_DOWNLOAD_FEATURES',
    mode: 'BOTH',
  },
];

const MODE_OPTIONS: {
  mode: SidebarMode;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { mode: 'INCIDENT', label: 'Mode Insiden', icon: AlertTriangle },
  { mode: 'CAPA', label: 'Mode CAPA', icon: Kanban },
];

export function DashboardLayout({ children }: { children: React.ReactNode }) {
  const navigate = useNavigate();
  const location = useLocation();
  const isAnalyticsDashboard = location.pathname === '/incident/dashboard' || location.pathname === '/capa' || location.pathname === '/inspection/dashboard';
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [modeMenuOpen, setModeMenuOpen] = useState(false);
  const [closedGroups, setClosedGroups] = useState<Record<string, boolean>>({});
  const modeDropdownRef = useRef<HTMLDivElement>(null);

  const activeRole = useAppStore((s) => s.activeRole);
  const sidebarMode = useAppStore((s) => s.sidebarMode);
  const setSidebarMode = useAppStore((s) => s.setSidebarMode);
  const logout = useAppStore((s) => s.logout);
  const toast = useAppStore((s) => s.toast);

  // Sync mode automatically when navigating directly to a module route.
  // K3_SUPER memakai menu sidebar bertingkat sehingga tidak membutuhkan mode.
  useEffect(() => {
    if (activeRole === 'K3_SUPER') {
      return;
    }
    if (activeRole === 'AKTOR_CAPA') {
      setSidebarMode('CAPA');
      return;
    }
    if (activeRole === 'DEVELOPER') {
      return;
    }
    if (location.pathname.startsWith('/capa')) {
      setSidebarMode('CAPA');
    } else if (
      location.pathname.startsWith('/incident') ||
      location.pathname.startsWith('/master') ||
      location.pathname.startsWith('/inspection')
    ) {
      setSidebarMode('INCIDENT');
    }
  }, [location.pathname, activeRole, setSidebarMode]);

  // Close mode dropdown on outside click
  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (
        modeDropdownRef.current &&
        !modeDropdownRef.current.contains(e.target as Node)
      ) {
        setModeMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const permittedItems = NAV_ITEMS.filter(
    (item) =>
      hasPermission(activeRole, item.permission) &&
      (!item.allowedRoles || item.allowedRoles.includes(activeRole))
  );

  // K3_SUPER memakai sidebar bertingkat: Insiden dan CAPA menjadi grup menu.
  const isSuperAdmin = activeRole === 'K3_SUPER';

  const navByPath = (path: string) => permittedItems.find((item) => item.to === path);

  const isItemActive = (item: NavItem) => {
    if (item.end) {
      return location.pathname === item.to;
    }

    // Dashboard Insiden punya halaman sendiri; jangan sampai menu Insiden ikut aktif.
    if (item.to === '/incident') {
      return (
        location.pathname.startsWith('/incident') &&
        !location.pathname.startsWith('/incident/dashboard')
      );
    }

    // Daftar Inspeksi dan Dashboard Inspeksi memiliki rute terpisah.
    if (item.to === '/inspection') {
      return (
        location.pathname.startsWith('/inspection') &&
        !location.pathname.startsWith('/inspection/dashboard')
      );
    }

    return (
      location.pathname === item.to ||
      location.pathname.startsWith(`${item.to}/`)
    );
  };

  const superAdminGroups: {
    key: string;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    items: NavItem[];
  }[] = [
    {
      key: 'inspeksi',
      label: 'Inspeksi',
      icon: ClipboardCheck,
      items: ['/inspection/dashboard', '/inspection']
        .map(navByPath)
        .filter((item): item is NavItem => Boolean(item)),
    },
    {
      key: 'insiden',
      label: 'Insiden',
      icon: AlertTriangle,
      items: ['/incident/dashboard', '/incident']
        .map(navByPath)
        .filter((item): item is NavItem => Boolean(item)),
    },
    {
      key: 'capa',
      label: 'CAPA',
      icon: Kanban,
      items: ['/capa', '/capa/kanban', '/capa/my-tasks']
        .map(navByPath)
        .filter((item): item is NavItem => Boolean(item)),
    },
    {
      key: 'master',
      label: 'Master Data',
      icon: Database,
      items: ['/admin/users', '/admin/departments']
        .map(navByPath)
        .filter((item): item is NavItem => Boolean(item)),
    },
  ].filter((group) => group.items.length > 0);

  const incidentNavGroup = superAdminGroups.find((group) => group.key === 'insiden');
  const inspectionNavGroup = superAdminGroups.find((group) => group.key === 'inspeksi');
  const capaNavGroup = superAdminGroups.find((group) => group.key === 'capa');
  const masterNavGroup = superAdminGroups.find((group) => group.key === 'master');

  const availableModes = MODE_OPTIONS.filter((opt) =>
    permittedItems.some((item) => item.mode === opt.mode)
  );

  const showModeSwitcher =
    !isSuperAdmin &&
    activeRole !== 'AKTOR_CAPA' &&
    activeRole !== 'DEVELOPER' &&
    availableModes.length > 1;

  const effectiveMode: SidebarMode = availableModes.some(
    (m) => m.mode === sidebarMode
  )
    ? sidebarMode
    : availableModes[0]?.mode ?? 'INCIDENT';

  const modeNavItems =
    activeRole === 'AKTOR_CAPA' || activeRole === 'DEVELOPER'
      ? permittedItems
      : permittedItems.filter(
          (item) => item.mode === 'BOTH' || item.mode === effectiveMode
        );

  // Di mode CAPA cukup tampilkan Dashboard CAPA, bukan Dashboard umum.
  const visibleNavItems = isSuperAdmin
    ? permittedItems
    : effectiveMode === 'CAPA'
    ? modeNavItems.filter((item) => item.to !== '/dashboard')
    : modeNavItems;

  const handleSelectMode = (nextMode: SidebarMode) => {
    setSidebarMode(nextMode);
    setModeMenuOpen(false);
    const firstRoute = permittedItems.find((item) => item.mode === nextMode)?.to;
    if (firstRoute && !location.pathname.startsWith(firstRoute)) {
      navigate(firstRoute);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/', { replace: true });
  };

  const activeModeMeta =
    MODE_OPTIONS.find((m) => m.mode === effectiveMode) ?? MODE_OPTIONS[0];
  const ActiveModeIcon = activeModeMeta.icon;

  const renderNavItem = (item: NavItem, isCollapsed: boolean) => {
    const Icon = item.icon;
    return (
      <NavLink
        key={item.to}
        to={item.to}
        end={item.end}
        title={isCollapsed ? item.label : undefined}
        onClick={() => setSidebarOpen(false)}
        className={cn(
          'flex items-center py-2.5 text-sm font-medium transition-all',
          isCollapsed
            ? 'justify-center rounded-xl px-2'
            : 'gap-3 rounded-full px-4',
          isItemActive(item)
            ? 'bg-white/15 text-white shadow-sm ring-1 ring-white/15'
            : 'text-emerald-50/85 hover:bg-white/10 hover:text-white'
        )}
      >
        <Icon className="h-4 w-4 shrink-0" />
        {!isCollapsed && <span>{item.label}</span>}
      </NavLink>
    );
  };

  const renderSuperAdminGroup = (group: (typeof superAdminGroups)[number]) => {
    const GroupIcon = group.icon;
    const isOpen = !closedGroups[group.key];
    const isGroupActive = group.items.some(
      (item) =>
        location.pathname === item.to ||
        location.pathname.startsWith(`${item.to}/`)
    );

    return (
      <div key={group.key} className="space-y-1">
        <button
          type="button"
          onClick={() =>
            setClosedGroups((prev) => ({
              ...prev,
              [group.key]: !prev[group.key],
            }))
          }
          aria-expanded={isOpen}
          className={cn(
            'flex w-full items-center gap-3 rounded-full px-4 py-2.5 text-sm font-medium transition-all',
            isGroupActive
              ? 'text-lime-200'
              : 'text-emerald-50/85 hover:bg-white/10 hover:text-white'
          )}
        >
          <GroupIcon className="h-4 w-4 shrink-0" />
          <span className="flex-1 text-left">{group.label}</span>
          <ChevronDown
            className={cn(
              'h-3.5 w-3.5 shrink-0 transition-transform duration-150',
              !isOpen && '-rotate-90'
            )}
          />
        </button>

        {isOpen && (
          <div className="ml-6 space-y-0.5 border-l border-white/20 pl-3">
            {group.items.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => setSidebarOpen(false)}
                  className={cn(
                    'flex items-center gap-2.5 rounded-full px-3 py-2 text-[13px] font-medium transition-all',
                    isItemActive(item)
                      ? 'bg-white/15 text-white shadow-sm ring-1 ring-white/15'
                      : 'text-emerald-50/85 hover:bg-white/10 hover:text-white'
                  )}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </div>
        )}
      </div>
    );
  };

  const renderSidebarContent = (isCollapsed: boolean) => (
    <div className="relative isolate flex h-full flex-col justify-between overflow-hidden border-r border-emerald-950/30 bg-[linear-gradient(180deg,#163E29_0%,#1E5236_65%,#143624_100%)]">
      <SidebarPineappleIllustration className="pointer-events-none absolute -bottom-5 -left-8 z-0 opacity-30" />
      <div className="relative z-10">
        {/* Brand Header */}
        <div
          className={cn(
            'flex h-16 items-center border-b border-white/15',
            isCollapsed ? 'justify-center px-2' : 'justify-between px-5'
          )}
        >
          {isCollapsed ? (
            <div className="rounded-2xl border border-white/30 bg-white/95 p-2.5 shadow-sm">
              <img src="/images/logo-she-mark.png" alt="Logo SHEnergy" className="h-8 w-8 shrink-0 object-contain" />
            </div>
          ) : (
            <div className="rounded-2xl border border-white/30 bg-white/95 px-3.5 py-2.5 shadow-sm">
              <img src="/images/logo-web.png" alt="Logo SHEnergy" className="h-9 w-28 shrink-0 object-contain" />
            </div>
          )}
          {!isCollapsed && (
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="rounded-lg p-1.5 text-emerald-50 hover:bg-white/10 lg:hidden"
              aria-label="Tutup menu"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>

        {/* Mode Switcher Dropdown above MENU UTAMA */}
        {showModeSwitcher && (
          <div
            ref={!isCollapsed ? modeDropdownRef : undefined}
            className={cn('px-3 pt-3', isCollapsed && 'flex justify-center')}
          >
            {isCollapsed ? (
              <button
                type="button"
                title={`${activeModeMeta.label} — Ganti Mode`}
                onClick={() => {
                  const next =
                    availableModes.find((m) => m.mode !== effectiveMode)?.mode ??
                    effectiveMode;
                  handleSelectMode(next);
                }}
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/20 bg-white/10 text-white transition-colors hover:border-white/40 hover:bg-white/15"
              >
                <ActiveModeIcon className="h-4 w-4" />
              </button>
            ) : (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setModeMenuOpen((prev) => !prev)}
                  className="flex w-full items-center justify-between rounded-xl border border-white/20 bg-white/10 px-3.5 py-2.5 text-left transition-colors hover:border-white/40 hover:bg-white/15"
                >
                  <span className="flex items-center gap-2.5">
                    <ActiveModeIcon className="h-4 w-4 text-lime-200" />
                    <span className="text-xs font-semibold text-white">
                      {activeModeMeta.label}
                    </span>
                  </span>
                  <ChevronDown
                    className={cn(
                      'h-4 w-4 text-emerald-100/75 transition-transform duration-150',
                      modeMenuOpen && 'rotate-180'
                    )}
                  />
                </button>

                {modeMenuOpen && (
                  <div className="absolute left-0 right-0 z-30 mt-1.5 space-y-1 rounded-xl border border-white/15 bg-[#163E29]/95 p-1.5 shadow-lg backdrop-blur-md">
                    {availableModes.map((opt) => {
                      const OptIcon = opt.icon;
                      const selected = opt.mode === effectiveMode;
                      return (
                        <button
                          key={opt.mode}
                          type="button"
                          onClick={() => handleSelectMode(opt.mode)}
                          className={cn(
                            'flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-xs font-semibold transition-colors',
                            selected
                              ? 'bg-white/15 text-white'
                              : 'text-emerald-50/85 hover:bg-white/10 hover:text-white'
                          )}
                        >
                          <span className="flex items-center gap-2">
                            <OptIcon className="h-4 w-4" />
                            {opt.label}
                          </span>
                          {selected && <Check className="h-3.5 w-3.5" />}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Navigation */}
        <nav className="p-3 space-y-1">
          {!isCollapsed && (
            <p className="px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-emerald-100/65">
              Menu Utama
            </p>
          )}
          {isSuperAdmin && !isCollapsed ? (
            <>
              {navByPath('/dashboard') &&
                renderNavItem(navByPath('/dashboard')!, false)}
              {inspectionNavGroup && renderSuperAdminGroup(inspectionNavGroup)}
              {incidentNavGroup && renderSuperAdminGroup(incidentNavGroup)}
              {capaNavGroup && renderSuperAdminGroup(capaNavGroup)}
              {masterNavGroup && renderSuperAdminGroup(masterNavGroup)}
            </>
          ) : (
            visibleNavItems.map((item) => renderNavItem(item, isCollapsed))
          )}
        </nav>
      </div>

      {/* Sidebar Footer: Keluar */}
      <div className="relative z-10 space-y-1.5 border-t border-white/15 p-3">
        <button
          type="button"
          onClick={handleLogout}
          title={isCollapsed ? 'Keluar' : undefined}
          className={cn(
            'flex w-full items-center rounded-xl py-2 text-xs font-semibold text-rose-100 transition-colors hover:bg-white/10 hover:text-white',
            isCollapsed ? 'justify-center px-2' : 'gap-2.5 px-3.5'
          )}
        >
          <LogOut className="h-3.5 w-3.5 shrink-0" />
          {!isCollapsed && <span>Keluar</span>}
        </button>
      </div>
    </div>
  );

  return (
    <div className="app-operational min-h-screen flex">
      {/* Desktop Sidebar (Collapsible) */}
      <aside
        className={cn(
          'hidden lg:block lg:shrink-0 sticky top-0 h-screen transition-all duration-200',
          sidebarCollapsed ? 'lg:w-[76px]' : 'lg:w-64'
        )}
      >
        {renderSidebarContent(sidebarCollapsed)}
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
            {renderSidebarContent(false)}
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className={cn(isAnalyticsDashboard ? 'app-workspace' : 'app-operational', 'flex min-w-0 flex-1 flex-col')}>
        {/* Top Header */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-emerald-900/10 bg-white/80 px-4 backdrop-blur-md sm:px-6">
          <div className="flex items-center gap-3">
            {/* Mobile Drawer Toggle */}
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg border border-border-input p-2 text-text-heading hover:bg-slate-50 lg:hidden"
              aria-label="Buka menu"
            >
              <Menu className="h-5 w-5" />
            </button>

            {/* Desktop Collapse/Expand Toggle */}
            <button
              type="button"
              onClick={() => setSidebarCollapsed((prev) => !prev)}
              className="hidden lg:flex rounded-lg border border-border-input p-2 text-text-muted transition-colors hover:bg-slate-50 hover:text-text-heading"
              aria-label={sidebarCollapsed ? 'Buka sidebar' : 'Tutup sidebar'}
              title={sidebarCollapsed ? 'Buka sidebar' : 'Tutup sidebar'}
            >
              {sidebarCollapsed ? (
                <PanelLeftOpen className="h-4 w-4" />
              ) : (
                <PanelLeftClose className="h-4 w-4" />
              )}
            </button>

            <div className="hidden md:block">
              <span className="text-sm font-bold text-text-heading">
                HSE Management System
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {activeRole === 'K3_SUPER' && <SuperK3NavbarWidgets />}
            {activeRole !== 'K3_SUPER' &&
              hasPermission(activeRole, 'CREATE_INCIDENT') && (
              <Link
                to="/incident/create"
                aria-label="Lapor Insiden"
                title="Lapor Insiden"
                className="inline-flex items-center gap-1.5 rounded-lg bg-brand-primary px-3 py-2 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-brand-hover"
              >
                <Plus className="h-4 w-4" />
                <span className="hidden sm:inline">Lapor Insiden</span>
              </Link>
            )}
            <UserMenu />
          </div>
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
