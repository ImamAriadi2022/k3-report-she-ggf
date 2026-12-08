import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ChevronDown, Loader2, ShieldCheck } from 'lucide-react';
import { Button, Input } from '@/components/ui';
import { getApiErrorMessage } from '@/lib/api';
import { hasPermission, ROLE_METADATA, type RoleType } from '@/lib/rbac';
import { useAuth } from '../hooks/useAuth';

export function LoginForm() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirectTarget = searchParams.get('redirect');
  const loginMode = searchParams.get('mode');
  const isKaryawanReportMode = loginMode === 'karyawan';

  const { login, showToast } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [language, setLanguage] = useState<'id' | 'en'>('id');
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const resolveDestination = (role: RoleType) => {
    if (
      redirectTarget === '/incident/create' &&
      hasPermission(role, 'CREATE_INCIDENT')
    ) {
      return redirectTarget;
    }
    return ROLE_METADATA[role].defaultRoute;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    setIsSubmitting(true);

    try {
      const user = await login(email.trim(), password);
      showToast(`Masuk sebagai ${ROLE_METADATA[user.role].label}`, 'success');
      navigate(resolveDestination(user.role), { replace: true });
    } catch (error) {
      showToast(getApiErrorMessage(error), 'error');
    } finally {
      setIsSubmitting(false);
    }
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
          Masuk dengan akun karyawan untuk membuat laporan insiden.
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
              HSE Management
            </p>
          </div>
        </div>
        <h1 className="text-2xl font-bold text-text-heading">Sign In</h1>
        <p className="mt-1.5 text-sm text-text-muted leading-relaxed">
          {language === 'id'
            ? 'Masuk ke portal HSE GGF Genesys dengan akun perusahaan Anda.'
            : 'Sign in to the GGF Genesys HSE portal with your company account.'}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label={language === 'id' ? 'Email Karyawan' : 'Employee Email'}
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="nama@ggf.co.id"
          autoComplete="email"
          required
        />

        <Input
          label="Password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="••••••••"
          autoComplete="current-password"
          required
        />

        <div className="flex items-center justify-end">
          <button
            type="button"
            onClick={() =>
              showToast(
                'Hubungi tim HSE untuk bantuan reset password.',
                'info'
              )
            }
            className="text-[13px] font-medium text-brand-primary hover:text-brand-hover transition-colors"
          >
            {language === 'id' ? 'Lupa Password?' : 'Forgot Password?'}
          </button>
        </div>

        <Button
          type="submit"
          size="lg"
          className="w-full"
          disabled={isSubmitting}
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              {language === 'id' ? 'Memproses...' : 'Signing in...'}
            </>
          ) : (
            'Sign In'
          )}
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

      <p className="mt-6 border-t border-border-input pt-5 text-center text-[11px] text-text-muted">
        Gunakan email dan password yang terdaftar di sistem HSE.
      </p>
    </div>
  );
}
