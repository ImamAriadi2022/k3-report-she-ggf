import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeftRight, Check, ChevronDown, UserCheck } from 'lucide-react';
import { ROLE_METADATA, type RoleType } from '@/lib/rbac';
import { DEMO_USERS } from '@/mocks/seedData';
import { cn } from '@/lib/cn';
import { useAuth } from '../hooks/useAuth';

const ROLES: RoleType[] = [
  'K3_SUPER',
  'K3_REP',
  'PELAPOR',
  'LEADER_DEPT',
  'AKTOR_CAPA',
];

export function RoleSwitcher() {
  const navigate = useNavigate();
  const { activeRole, currentUser, switchRole, showToast } = useAuth();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelectRole = (role: RoleType) => {
    if (role === activeRole) {
      setOpen(false);
      return;
    }
    switchRole(role);
    setOpen(false);
    showToast(
      `Role dialihkan ke ${ROLE_METADATA[role].label} (${DEMO_USERS[role].name})`,
      'info'
    );
    navigate(ROLE_METADATA[role].defaultRoute);
  };

  const activeMeta = ROLE_METADATA[activeRole];

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="flex items-center gap-2.5 rounded-xl border border-border-input bg-white px-3 py-2 text-left shadow-sm transition-all hover:border-brand-primary/60"
      >
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-primary/10 text-xs font-bold text-brand-primary">
          {currentUser.avatarInitials}
        </div>
        <div className="hidden sm:block">
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-bold text-text-heading">
              {currentUser.name}
            </span>
            <span
              className={cn(
                'rounded-full border px-2 py-0.5 text-[10px] font-semibold',
                activeMeta.badgeColor
              )}
            >
              {activeMeta.shortLabel}
            </span>
          </div>
          <p className="text-[11px] text-text-muted flex items-center gap-1">
            <ArrowLeftRight className="h-3 w-3 text-brand-primary" />
            Simulasi Role Switcher
          </p>
        </div>
        <ChevronDown className="h-4 w-4 text-text-muted" />
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-80 rounded-2xl border border-border-input bg-white p-2 shadow-xl z-40">
          <div className="px-3 py-2 border-b border-border-input mb-1">
            <p className="text-xs font-bold text-text-heading flex items-center gap-1.5">
              <UserCheck className="h-3.5 w-3.5 text-brand-primary" />
              Ganti Peran Demo (Tanpa Logout)
            </p>
            <p className="text-[11px] text-text-muted mt-0.5">
              Menu, route, dan tombol aksi langsung menyesuaikan RBAC.
            </p>
          </div>
          <div className="space-y-1">
            {ROLES.map((role) => {
              const meta = ROLE_METADATA[role];
              const demoUser = DEMO_USERS[role];
              const isSelected = role === activeRole;

              return (
                <button
                  key={role}
                  type="button"
                  onClick={() => handleSelectRole(role)}
                  className={cn(
                    'flex w-full items-start justify-between gap-2 rounded-xl px-3 py-2.5 text-left transition-colors',
                    isSelected
                      ? 'bg-emerald-50/70 border border-brand-primary/30'
                      : 'hover:bg-slate-50 border border-transparent'
                  )}
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-text-heading">
                        {meta.label}
                      </span>
                    </div>
                    <p className="text-[11px] font-medium text-brand-primary mt-0.5">
                      {demoUser.name} • {demoUser.nik}
                    </p>
                    <p className="text-[11px] text-text-muted mt-0.5 leading-snug">
                      {meta.description}
                    </p>
                  </div>
                  {isSelected && (
                    <Check className="h-4 w-4 shrink-0 text-brand-primary mt-0.5" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
