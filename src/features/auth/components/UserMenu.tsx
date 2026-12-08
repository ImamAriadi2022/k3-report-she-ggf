import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronDown, LogOut, Mail, UserRound } from 'lucide-react';
import { cn } from '@/lib/cn';
import { ROLE_METADATA } from '@/lib/rbac';
import { useAuth } from '../hooks/useAuth';

export function UserMenu() {
  const navigate = useNavigate();
  const { activeRole, currentUser, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = async () => {
    setOpen(false);
    await logout();
    navigate('/', { replace: true });
  };

  const roleMeta = ROLE_METADATA[activeRole];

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
            <span className="max-w-[160px] truncate text-xs font-bold text-text-heading">
              {currentUser.name}
            </span>
            <span
              className={cn(
                'rounded-full border px-2 py-0.5 text-[10px] font-semibold',
                roleMeta.badgeColor
              )}
            >
              {roleMeta.shortLabel}
            </span>
          </div>
          <p className="text-[11px] text-text-muted">{currentUser.department}</p>
        </div>
        <ChevronDown
          className={cn(
            'h-4 w-4 text-text-muted transition-transform',
            open && 'rotate-180'
          )}
        />
      </button>

      {open && (
        <div className="absolute right-0 z-40 mt-2 w-72 rounded-2xl border border-border-input bg-white p-2 shadow-xl">
          <div className="border-b border-border-input px-3 py-2.5">
            <div className="flex items-center gap-2">
              <UserRound className="h-4 w-4 text-brand-primary" />
              <span className="text-sm font-bold text-text-heading">
                {currentUser.name}
              </span>
            </div>
            <p className="mt-1 flex items-center gap-1.5 text-[11px] text-text-muted">
              <Mail className="h-3 w-3" />
              {currentUser.email}
            </p>
            <p className="mt-1 text-[11px] text-text-muted">
              NIK: {currentUser.nik} • {roleMeta.label}
            </p>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="mt-1 flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-xs font-semibold text-red-600 transition-colors hover:bg-red-50"
          >
            <LogOut className="h-4 w-4" />
            Keluar
          </button>
        </div>
      )}
    </div>
  );
}
