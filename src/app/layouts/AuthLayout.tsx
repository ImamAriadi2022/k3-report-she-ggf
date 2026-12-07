import React from 'react';

interface AuthLayoutProps {
  children: React.ReactNode;
}

export function AuthLayout({ children }: AuthLayoutProps) {
  return (
    <div className="min-h-screen w-full bg-bg-canvas flex flex-col lg:flex-row">
      {/* Left Panel (Branding & Value Proposition) - 52% on Desktop */}
      <div className="hidden lg:flex lg:w-[52%] relative overflow-hidden bg-bg-canvas flex-col items-center justify-center px-12 py-10">
        {/* Subtle organic abstract blobs */}
        <div className="pointer-events-none absolute -top-24 -left-24 h-96 w-96 rounded-full bg-brand-primary opacity-[0.04] blur-2xl" />
        <div className="pointer-events-none absolute -bottom-24 -right-24 h-[420px] w-[420px] rounded-full bg-[#84CC16] opacity-[0.05] blur-2xl" />

        <div className="relative z-10 max-w-lg text-center flex flex-col items-center">
          {/* Flat Vector HSE Illustration */}
          <div className="mb-8 w-full max-w-[380px]">
            <svg
              viewBox="0 0 420 280"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="w-full h-auto drop-shadow-sm"
            >
              <rect x="30" y="30" width="360" height="210" rx="24" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="2" />
              {/* Top window bar */}
              <circle cx="58" cy="54" r="5" fill="#F97316" />
              <circle cx="76" cy="54" r="5" fill="#FACC15" />
              <circle cx="94" cy="54" r="5" fill="#84CC16" />
              <line x1="30" y1="74" x2="390" y2="74" stroke="#E2E8F0" strokeWidth="1.5" />

              {/* Left Shield Badge */}
              <rect x="56" y="96" width="128" height="118" rx="16" fill="#ECFDF5" />
              <path
                d="M120 116L154 130V155C154 176.5 139.5 196.2 120 202C100.5 196.2 86 176.5 86 155V130L120 116Z"
                fill="#0D683F"
              />
              <path
                d="M107 156L116 165L134 146"
                stroke="#FFFFFF"
                strokeWidth="5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {/* Right Dashboard Bars & Accent Cards */}
              <rect x="204" y="96" width="160" height="48" rx="12" fill="#F8FAFC" stroke="#E2E8F0" />
              <circle cx="226" cy="120" r="10" fill="#F97316" />
              <rect x="246" y="112" width="84" height="7" rx="3.5" fill="#111827" opacity="0.8" />
              <rect x="246" y="124" width="56" height="6" rx="3" fill="#8A94A6" opacity="0.5" />

              <rect x="204" y="156" width="74" height="58" rx="12" fill="#FEF9C3" />
              <rect x="218" y="172" width="46" height="8" rx="4" fill="#FACC15" />
              <rect x="218" y="188" width="32" height="12" rx="4" fill="#111827" opacity="0.75" />

              <rect x="290" y="156" width="74" height="58" rx="12" fill="#F3E8FF" />
              <rect x="304" y="172" width="46" height="8" rx="4" fill="#A855F7" />
              <rect x="304" y="188" width="36" height="12" rx="4" fill="#111827" opacity="0.75" />
            </svg>
          </div>

          <h2 className="text-[30px] font-bold leading-tight text-brand-primary">
            Zero Accident, Satu Portal Terintegrasi
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-text-muted max-w-md">
            Kelola pelaporan{' '}
            <span className="font-semibold text-brand-primary">Insiden K3</span>,
            verifikasi{' '}
            <span className="font-semibold text-brand-primary">Dokumen Korban</span>,
            hingga{' '}
            <span className="font-semibold text-brand-primary">Kanban CAPA</span>{' '}
            secara transparan dalam ekosistem GGF Genesys.
          </p>
        </div>
      </div>

      {/* Right Panel (Form Card Container) - 48% on Desktop */}
      <div className="flex w-full lg:w-[48%] items-center justify-center p-4 sm:p-6 lg:p-8">
        <div className="flex min-h-[calc(100vh-3rem)] w-full flex-col justify-between rounded-[24px] bg-bg-card p-6 sm:p-10 lg:p-12 shadow-sm border border-border-input/80">
          <div className="my-auto py-4">{children}</div>

          <footer className="mt-auto pt-6 border-t border-border-input/60 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-text-muted">
            <span>&copy; 2026 PT Great Giant Pineapple • GGF Genesys</span>
            <div className="flex items-center gap-4">
              <span className="hover:text-brand-primary cursor-pointer">Kebijakan K3</span>
              <span className="hover:text-brand-primary cursor-pointer">Bantuan HSE</span>
            </div>
          </footer>
        </div>
      </div>
    </div>
  );
}
