import React from 'react';
import { ShieldCheck } from 'lucide-react';

interface AuthLayoutProps {
  children: React.ReactNode;
}

export function AuthLayout({ children }: AuthLayoutProps) {
  return (
    <div className="h-screen w-screen overflow-hidden bg-bg-canvas flex flex-col lg:flex-row">
      {/* Left Panel (Branding & Value Proposition) - 52% on Desktop */}
      <div className="hidden lg:flex lg:w-[52%] h-full relative overflow-hidden bg-bg-canvas flex-col justify-between px-10 py-7">
        {/* Subtle organic abstract blobs */}
        <div className="pointer-events-none absolute -top-24 -left-24 h-96 w-96 rounded-full bg-brand-primary opacity-[0.05] blur-2xl" />
        <div className="pointer-events-none absolute -bottom-24 -right-24 h-[420px] w-[420px] rounded-full bg-[#84CC16] opacity-[0.06] blur-2xl" />

        {/* Top-left company badge */}
        <div className="relative z-10 flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-primary text-white shadow-sm">
            <ShieldCheck className="h-4 w-4" />
          </div>
          <span className="text-sm font-bold text-text-heading">
            PT Great Giant Pineapple
          </span>
        </div>

        <div className="relative z-10 max-w-lg mx-auto text-center flex flex-col items-center">
          <img
            src="/images/login-illustration.png"
            alt="GGF Genesys HSE"
            className="mb-6 max-h-[220px] w-full max-w-[360px] rounded-2xl object-contain shadow-sm"
          />

          <h2 className="text-[28px] font-bold leading-tight text-brand-primary">
            Zero Accident dalam Satu Portal
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-text-muted max-w-md">
            Pantau pelaporan{' '}
            <span className="font-semibold text-brand-primary">insiden</span>,
            inspeksi area pabrik, dan penyelesaian{' '}
            <span className="font-semibold text-brand-primary">CAPA</span>{' '}
            secara terintegrasi di seluruh unit kerja.
          </p>
        </div>

        <p className="relative z-10 text-xs text-text-muted">
          GGF Genesys Integrated Safety Platform
        </p>
      </div>

      {/* Right Panel (Form Card Container) - 48% on Desktop */}
      <div className="flex h-full w-full lg:w-[48%] items-center justify-center p-4 sm:p-6 lg:p-8 overflow-hidden">
        <div className="flex h-full w-full max-w-[460px] flex-col justify-between rounded-[24px] bg-bg-card p-6 sm:p-8 shadow-sm border border-border-input/80 overflow-hidden">
          <div className="my-auto">{children}</div>

          <footer className="pt-4 border-t border-border-input/60 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-text-muted shrink-0">
            <span>&copy; 2026 PT Great Giant Pineapple</span>
            <div className="flex items-center gap-4">
              <span className="hover:text-brand-primary cursor-pointer">Kebijakan K3</span>
              <span className="hover:text-brand-primary cursor-pointer">Bantuan</span>
            </div>
          </footer>
        </div>
      </div>
    </div>
  );
}
