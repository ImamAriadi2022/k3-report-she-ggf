import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ChevronDown, ShieldCheck } from 'lucide-react';
import { Button, Input } from '@/components/ui';
import { hasPermission, ROLE_METADATA, type RoleType } from '@/lib/rbac';
import { useAuth } from '../hooks/useAuth';

const ROLE_ORDER: RoleType[] = [
  'K3_SUPER',
  'K3_REP',
  'PELAPOR',
  'LEADER_DEPT',
  'AKTOR_CAPA',
];

export function LoginForm() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirectTarget = searchParams.get('redirect');
  const loginMode = searchParams.get('mode');
  const isKaryawanReportMode = loginMode === 'karyawan';

  const { login, showToast } = useAuth();
  const [email, setEmail] = useState(
    isKaryawanReportMode ? 'budi.santoso@ggf.co.id' : 'hendra.wijaya@ggf.co.id'
  );
  const [password, setPassword] = useState('GenesysHSE2026!');
  const [language, setLanguage] = useState<'id' | 'en'>('id');
  const [langMenuOpen, setLangMenuOpen] = useState(false);

  const resolveDestination = (role: RoleType) => {
    if (
      redirectTarget === '/incident/create' &&
      hasPermission(role, 'CREATE_INCIDENT')
    ) {
      return redirectTarget;
    }
    return ROLE_METADATA[role].defaultRoute;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const targetRole: RoleType = isKaryawanReportMode ? 'PELAPOR' : 'K3_SUPER';
    login(targetRole);
    showToast(`Berhasil masuk sebagai ${ROLE_METADATA[targetRole].label}`, 'success');
    navigate(resolveDestination(targetRole));
  };

  const handleQuickDemo = (role: RoleType) => {
    login(role);
    showToast(`Login demo aktif: ${ROLE_METADATA[role].label}`, 'info');
    navigate(resolveDestination(role));
  };

  return (
    <div className="w-full max-w-[400px] mx-auto">
      <div className="mb-4">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-primary hover:text-brand-hover"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Kembali ke Beranda
        </Link>
      </div>

      {isKaryawanReportMode && (
        <div className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50/70 px-4 py-3 text-xs text-brand-primary">
          <strong>Lapor by Karyawan:</strong> Silakan masuk dengan akun karyawan untuk langsung menuju Form Pelaporan Insiden.
        </div>
      )}

      <div className="text-center mb-7">
        <div className="inline-flex items-center justify-center gap-2.5 mb-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-primary text-white shadow-sm">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <div className="text-left">
            <p className="text-sm font-bold tracking-tight text-text-heading leading-none">
              GGF GENESYS
            </p>
            <p className="text-[11px] font-semibold tracking-wider text-brand-primary uppercase mt-1">
              HSE Integrated Portal
            </p>
          </div>
        </div>
        <h1 className="text-2xl font-bold text-text-heading">Sign In</h1>
        <p className="mt-1.5 text-sm text-text-muted leading-relaxed">
          {language === 'id'
            ? 'Masuk ke portal pelaporan K3, inspeksi, dan tindak lanjut CAPA terintegrasi.'
            : 'Sign in to the integrated HSE incident, inspection, and CAPA portal.'}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label={language === 'id' ? 'Email / NIK Karyawan' : 'Employee Email / NIK'}
          type="text"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="nama@ggf.co.id"
          required
        />

        <Input
          label="Password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="••••••••"
          required
        />

        <div className="flex items-center justify-end">
          <button
            type="button"
            onClick={() =>
              showToast('Silakan gunakan tombol Quick Demo Login di bawah untuk preview.', 'info')
            }
            className="text-[13px] font-medium text-brand-primary hover:text-brand-hover transition-colors"
          >
            {language === 'id' ? 'Lupa Password?' : 'Forgot Password?'}
          </button>
        </div>

        <Button type="submit" size="lg" className="w-full">
          {language === 'id' ? 'Sign In' : 'Sign In'}
        </Button>
      </form>

      {/* Language Switcher per design.md */}
      <div className="relative mt-5 flex justify-center">
        <button
          type="button"
          onClick={() => setLangMenuOpen((prev) => !prev)}
          className="inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-sm text-text-muted hover:bg-slate-100 transition-colors"
        >
          <span className="flex h-[18px] w-[18px] items-center justify-center rounded-full border border-border-input overflow-hidden text-[10px] font-bold bg-slate-50">
            {language === 'id' ? '🇮🇩' : '🇬🇧'}
          </span>
          <span>{language === 'id' ? 'Indonesia' : 'English'}</span>
          <ChevronDown className="h-3.5 w-3.5" />
        </button>

        {langMenuOpen && (
          <div className="absolute top-full mt-1 w-36 rounded-xl border border-border-input bg-white py-1 shadow-lg z-20">
            <button
              type="button"
              onClick={() => {
                setLanguage('id');
                setLangMenuOpen(false);
              }}
              className="flex w-full items-center gap-2 px-3 py-2 text-left text-xs font-medium text-text-heading hover:bg-slate-50"
            >
              <span>🇮🇩</span> Indonesia
            </button>
            <button
              type="button"
              onClick={() => {
                setLanguage('en');
                setLangMenuOpen(false);
              }}
              className="flex w-full items-center gap-2 px-3 py-2 text-left text-xs font-medium text-text-heading hover:bg-slate-50"
            >
              <span>🇬🇧</span> English
            </button>
          </div>
        )}
      </div>

      {/* Quick Demo Login for 5 RBAC Roles */}
      <div className="mt-6 border-t border-border-input pt-5">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-text-muted text-center mb-3">
          Quick Demo Login (Simulasi 5 Peran RBAC)
        </p>
        <div className="grid grid-cols-2 gap-2">
          {ROLE_ORDER.map((role) => (
            <button
              key={role}
              type="button"
              onClick={() => handleQuickDemo(role)}
              className="flex flex-col items-start rounded-lg border border-border-input bg-slate-50/70 px-3 py-2 text-left transition-all hover:border-brand-primary hover:bg-emerald-50/40"
            >
              <span className="text-xs font-bold text-text-heading">
                {ROLE_METADATA[role].shortLabel}
              </span>
              <span className="text-[10px] text-text-muted line-clamp-1">
                {role === 'K3_SUPER'
                  ? 'Full Access + Master Area'
                  : role === 'K3_REP'
                  ? 'Approval, Docs & Verifikasi'
                  : role === 'PELAPOR'
                  ? 'Lapor Insiden Karyawan'
                  : role === 'LEADER_DEPT'
                  ? 'Delegasi CAPA Dept'
                  : 'Eksekusi & Foto Bukti'}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
