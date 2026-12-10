import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { AlertCircle, ArrowLeft, Loader2 } from 'lucide-react';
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
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loginError, setLoginError] = useState('');

  const resolveDestination = (role: RoleType) => {
    const isInternalPath =
      Boolean(redirectTarget) &&
      redirectTarget!.startsWith('/') &&
      !redirectTarget!.startsWith('//');

    if (!isInternalPath) {
      return ROLE_METADATA[role].defaultRoute;
    }

    // Pembuatan insiden tetap membutuhkan izin khusus.
    if (
      redirectTarget!.startsWith('/incident/create') &&
      !hasPermission(role, 'CREATE_INCIDENT')
    ) {
      return ROLE_METADATA[role].defaultRoute;
    }

    return redirectTarget!;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    setLoginError('');
    setIsSubmitting(true);

    try {
      const user = await login(email.trim(), password);
      showToast(`Masuk sebagai ${ROLE_METADATA[user.role].label}`, 'success');
      navigate(resolveDestination(user.role), { replace: true });
    } catch (error) {
      setLoginError(getApiErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full max-w-[400px] mx-auto">
      <div className="mb-3">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-primary hover:text-brand-hover"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Kembali ke Beranda
        </Link>
      </div>

      {isKaryawanReportMode && (
        <div className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50/70 px-4 py-2.5 text-xs text-brand-primary">
          Masuk dengan akun karyawan untuk membuat laporan insiden.
        </div>
      )}

      <div className="text-center mb-5">
        <img
          src="/images/logo-ggf.webp"
          alt="Logo GGF"
          className="mx-auto mb-3 h-12 w-12 object-contain"
        />
        <h1 className="text-2xl font-bold text-text-heading">Sign In</h1>
        <p className="mt-1 text-sm text-text-muted leading-relaxed">
          Masuk ke portal HSE GGF Genesys.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3.5">
        <Input
          label="Email Karyawan"
          type="email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            setLoginError('');
          }}
          placeholder="nama@ggf.co.id"
          autoComplete="email"
          required
        />

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label
              htmlFor="login-password"
              className="block text-sm font-medium text-text-heading"
            >
              Password
            </label>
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
              Lupa Password?
            </button>
          </div>
          <Input
            id="login-password"
            type="password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              setLoginError('');
            }}
            placeholder="••••••••"
            autoComplete="current-password"
            required
          />
        </div>

        {loginError && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-xs leading-relaxed text-red-700"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{loginError}</span>
          </div>
        )}

        <Button
          type="submit"
          size="lg"
          className="w-full"
          disabled={isSubmitting}
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Memproses...
            </>
          ) : (
            'Sign In'
          )}
        </Button>
      </form>

      <p className="mt-5 border-t border-border-input pt-4 text-center text-[11px] text-text-muted">
        Gunakan email dan password yang terdaftar di sistem HSE.
      </p>
    </div>
  );
}
