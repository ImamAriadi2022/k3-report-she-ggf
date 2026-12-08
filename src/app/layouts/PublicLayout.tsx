import React, { useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  Home,
  LogIn,
  Menu,
  X,
} from 'lucide-react';
import { Button } from '@/components/ui';
import { cn } from '@/lib/cn';
import { ROLE_METADATA } from '@/lib/rbac';
import { useAppStore } from '@/stores/useAppStore';

interface PublicLayoutProps {
  children: React.ReactNode;
}

export function PublicLayout({ children }: PublicLayoutProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const isLandingPage = useLocation().pathname === '/';
  const isAuthenticated = useAppStore((s) => s.isAuthenticated);
  const activeRole = useAppStore((s) => s.activeRole);
  const toast = useAppStore((s) => s.toast);

  const navLinks = [
    { label: 'Beranda', to: '/', icon: Home, end: true },
    { label: 'Lapor Tamu', to: '/lapor/tamu', icon: AlertTriangle, end: false },
    { label: 'Unduh Aplikasi', to: '/download', icon: Download, end: false },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-bg-canvas">
      {/* Top Public Navbar */}
      <header
        className={cn(
          'sticky top-0 border-b backdrop-blur-md',
          isLandingPage
            ? 'z-50 border-slate-200/60 bg-white/80'
            : 'z-40 border-border-input bg-white/95'
        )}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link to="/" className="flex items-center gap-2.5">
            <img
              src="/images/logo-ggf.webp"
              alt="Logo GGF"
              className="h-9 w-9 shrink-0 rounded-xl object-contain"
            />
            <div>
              <p className="text-sm font-bold text-text-heading leading-none">
                GGF Genesys
              </p>
              <p className="text-[11px] font-semibold text-brand-primary mt-0.5">
                HSE Integrated Portal
              </p>
            </div>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-6">
            {navLinks.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  cn(
                    'text-sm font-medium transition-colors focus:outline-none',
                    isLandingPage &&
                      'rounded-md focus-visible:ring-2 focus-visible:ring-emerald-700/30 focus-visible:ring-offset-4',
                    isActive
                      ? 'text-brand-primary font-semibold'
                      : 'text-slate-600 hover:text-text-heading'
                  )
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* Right CTA */}
          <div className="hidden md:flex items-center gap-3">
            {isAuthenticated ? (
              <Link to={ROLE_METADATA[activeRole].defaultRoute}>
                <Button size="sm">Masuk Dashboard</Button>
              </Link>
            ) : (
              <Link to="/login">
                <Button size="sm">
                  <LogIn className="h-4 w-4" />
                  Masuk
                </Button>
              </Link>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="rounded-lg border border-border-input p-2 text-text-heading hover:bg-slate-50 md:hidden"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {/* Mobile Nav Drawer */}
        {mobileMenuOpen && (
          <div className="border-t border-border-input bg-white px-4 py-3 space-y-2 md:hidden">
            {navLinks.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) =>
                    cn(
                      'flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium',
                      isLandingPage &&
                        'focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700/30 focus-visible:ring-offset-2',
                      isActive
                        ? 'bg-emerald-50 text-brand-primary font-semibold'
                        : 'text-slate-600 hover:bg-slate-50'
                    )
                  }
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </NavLink>
              );
            })}
            <div className="pt-2 border-t border-border-input">
              {isAuthenticated ? (
                <Link
                  to={ROLE_METADATA[activeRole].defaultRoute}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <Button className="w-full">Masuk Dashboard</Button>
                </Link>
              ) : (
                <Link to="/login" onClick={() => setMobileMenuOpen(false)}>
                  <Button className="w-full">
                    <LogIn className="h-4 w-4" />
                    Masuk
                  </Button>
                </Link>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Page Content */}
      <main className="flex-1">{children}</main>

      {/* Footer */}
      <footer className="border-t border-border-input bg-white py-6">
        <div className="mx-auto flex max-w-7xl flex-col sm:flex-row items-center justify-between gap-3 px-4 sm:px-6 lg:px-8 text-xs text-text-muted">
          <p>&copy; 2026 PT Great Giant Foods — HSE Management System</p>
          <div className="flex items-center gap-5">
            <Link to="/lapor/tamu" className="hover:text-brand-primary">
              Lapor Tamu
            </Link>
            <Link to="/download" className="hover:text-brand-primary">
              Unduh Aplikasi
            </Link>
            <Link to="/login" className="hover:text-brand-primary">
              Masuk
            </Link>
          </div>
        </div>
      </footer>

      {/* Floating Toast */}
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
