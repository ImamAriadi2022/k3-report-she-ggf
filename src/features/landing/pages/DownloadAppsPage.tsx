import {
  Activity,
  AlertTriangle,
  Battery,
  Camera,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  ExternalLink,
  HardHat,
  Monitor,
  Play,
  ShieldCheck,
  Signal,
  Smartphone,
  Wifi,
} from 'lucide-react';
import { Badge, Card, CardContent } from '@/components/ui';
import { usePublicPlatformFeatures } from '@/features/download-features';

const HIGHLIGHT_ITEMS = [
  'Lapor Insiden',
  'Inspeksi Rutin',
  'Monitoring CAPA',
  'Bukti Lapangan',
  'Zero Accident',
];

function HeroAppShowcase() {
  return (
    <div className="relative mx-auto mt-10 flex h-[280px] max-w-4xl items-end justify-center overflow-hidden sm:h-[320px]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 h-52 w-[90%] rounded-t-full bg-gradient-to-t from-emerald-500/10 via-amber-400/15 to-transparent"
      />
      {/* Concentric safety-radar rings */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-[-110px] h-[380px] w-[380px] rounded-full border border-dashed border-emerald-500/15 sm:h-[460px] sm:w-[460px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-[-150px] h-[480px] w-[480px] rounded-full border border-dashed border-amber-500/15 sm:h-[580px] sm:w-[580px]"
      />

      {/* Floating HSE Ornament Card - Left */}
      <div className="pointer-events-none absolute left-2 top-8 z-30 hidden items-center gap-2.5 rounded-2xl border border-emerald-100/90 bg-white/90 px-3.5 py-2.5 shadow-lg backdrop-blur lg:flex">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
          <HardHat className="h-4 w-4" />
        </span>
        <div>
          <p className="text-[11px] font-bold text-slate-900 leading-tight">
            Budaya Zero Accident
          </p>
          <p className="text-[10px] text-slate-500">Standar K3 Operasional GGF</p>
        </div>
      </div>

      {/* Floating HSE Ornament Card - Right */}
      <div className="pointer-events-none absolute right-2 top-14 z-30 hidden items-center gap-2.5 rounded-2xl border border-emerald-100/90 bg-white/90 px-3.5 py-2.5 shadow-lg backdrop-blur lg:flex">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-brand-primary">
          <ShieldCheck className="h-4 w-4" />
        </span>
        <div>
          <p className="text-[11px] font-bold text-slate-900 leading-tight">
            Monitoring Real-time
          </p>
          <p className="text-[10px] text-slate-500">Insiden, Inspeksi &amp; CAPA</p>
        </div>
      </div>

      {/* Left angled phone */}
      <div className="relative z-10 hidden w-[190px] translate-y-8 -rotate-6 rounded-[2rem] border-[5px] border-slate-900 bg-slate-950 p-1.5 shadow-2xl sm:block">
        <div className="relative h-[240px] overflow-hidden rounded-[1.5rem] bg-[#F7FAF8] px-3 pt-6">
          <div className="absolute left-1/2 top-2 h-1.5 w-10 -translate-x-1/2 rounded-full bg-slate-900" />
          <div className="flex items-center justify-between">
            <span className="text-[8px] font-bold text-slate-900">Lapor Insiden</span>
            <span className="rounded-full bg-emerald-100 px-1.5 py-0.5 text-[7px] font-semibold text-emerald-800">
              Factory Line 1
            </span>
          </div>
          <div className="mt-3 rounded-xl border border-slate-200/80 bg-white p-2.5 shadow-sm">
            <div className="flex h-16 flex-col items-center justify-center rounded-lg border border-dashed border-emerald-200 bg-emerald-50/50 text-emerald-700">
              <Camera className="h-4 w-4" />
              <span className="mt-1 text-[7px] font-medium">Foto Kondisi Area</span>
            </div>
            <div className="mt-2.5 space-y-1">
              <span className="block h-1.5 w-4/5 rounded bg-slate-200" />
              <span className="block h-1.5 w-3/5 rounded bg-slate-100" />
            </div>
          </div>
          <div className="mt-3 rounded-lg bg-brand-primary py-1.5 text-center text-[8px] font-bold text-white shadow-sm">
            Kirim Laporan
          </div>
        </div>
      </div>

      {/* Center elevated main phone */}
      <div className="relative z-20 mx-2 w-[220px] translate-y-4 rounded-[2.2rem] border-[6px] border-slate-900 bg-slate-950 p-1.5 shadow-2xl sm:mx-4 sm:w-[245px]">
        <div className="relative h-[265px] overflow-hidden rounded-[1.65rem] bg-[#F7FAF8] px-3.5 pt-7 sm:h-[295px]">
          <div className="absolute left-1/2 top-2 h-1.5 w-14 -translate-x-1/2 rounded-full bg-slate-900" />
          <div className="flex items-center justify-between">
            <span className="text-[9px] font-extrabold tracking-tight text-emerald-900">
              SHE HSE
            </span>
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
          </div>

          <div className="mt-3 rounded-xl bg-gradient-to-br from-emerald-800 to-emerald-600 p-3 text-white shadow-sm">
            <p className="text-[7px] font-semibold uppercase tracking-wider text-emerald-100">
              Zero Accident
            </p>
            <p className="mt-0.5 text-sm font-extrabold">142 Hari Aman</p>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-2">
            {[
              { label: 'Lapor', icon: AlertTriangle, tone: 'text-amber-600 bg-amber-50' },
              { label: 'Inspeksi', icon: ClipboardCheck, tone: 'text-emerald-700 bg-emerald-50' },
              { label: 'CAPA', icon: Activity, tone: 'text-sky-600 bg-sky-50' },
              { label: 'Area', icon: ShieldCheck, tone: 'text-emerald-800 bg-emerald-50' },
            ].map(({ label, icon: Icon, tone }) => (
              <div
                key={label}
                className="rounded-xl border border-slate-100 bg-white p-2.5 shadow-sm"
              >
                <span className={`inline-flex h-6 w-6 items-center justify-center rounded-lg ${tone}`}>
                  <Icon className="h-3.5 w-3.5" />
                </span>
                <p className="mt-1.5 text-[8px] font-bold text-slate-800">{label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right angled phone */}
      <div className="relative z-10 hidden w-[190px] translate-y-8 rotate-6 rounded-[2rem] border-[5px] border-slate-900 bg-slate-950 p-1.5 shadow-2xl sm:block">
        <div className="relative h-[240px] overflow-hidden rounded-[1.5rem] bg-[#F7FAF8] px-3 pt-6">
          <div className="absolute left-1/2 top-2 h-1.5 w-10 -translate-x-1/2 rounded-full bg-slate-900" />
          <div className="flex items-center justify-between">
            <span className="text-[8px] font-bold text-slate-900">Tugas CAPA</span>
            <span className="rounded-full bg-amber-100 px-1.5 py-0.5 text-[7px] font-bold text-amber-800">
              In Progress
            </span>
          </div>
          <div className="mt-3 rounded-xl border border-slate-200/80 bg-white p-2.5 shadow-sm">
            <p className="text-[8px] font-bold text-slate-800">CAPA/20261208/0001</p>
            <p className="mt-1 text-[7px] text-slate-500">
              Pasang pelindung conveyor Line 1
            </p>
            <div className="mt-2.5 h-1.5 rounded-full bg-slate-100">
              <div className="h-1.5 w-3/4 rounded-full bg-emerald-500" />
            </div>
          </div>
          <div className="mt-2.5 flex items-center gap-1.5 rounded-xl border border-emerald-100 bg-emerald-50/70 px-2.5 py-2 text-[7px] font-semibold text-emerald-800">
            <CheckCircle2 className="h-3 w-3 shrink-0" />
            Verifikasi K3 Rep
          </div>
        </div>
      </div>
    </div>
  );
}

function CenterPhoneMockup() {
  return (
    <div className="w-full max-w-[285px] rounded-[2.5rem] border-[6px] border-slate-900 bg-slate-950 p-2 shadow-[0_28px_70px_-24px_rgba(15,23,42,0.45)]">
      <div className="relative overflow-hidden rounded-[2rem] bg-[#F7FAF8] px-3.5 pt-7 pb-4">
        <div className="absolute left-1/2 top-2.5 h-1.5 w-14 -translate-x-1/2 rounded-full bg-slate-900" />

        <div className="flex items-center justify-between">
          <div>
            <p className="text-[10px] font-extrabold tracking-tight text-slate-900">
              SHE
            </p>
            <p className="text-[8px] font-semibold text-brand-primary">HSE Mobile</p>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full bg-white px-2 py-0.5 text-[8px] font-semibold text-emerald-700 shadow-sm">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            Aktif
          </span>
        </div>

        <div className="mt-3.5 rounded-2xl bg-gradient-to-br from-emerald-800 to-emerald-600 p-3.5 text-white shadow-sm">
          <p className="text-[8px] font-medium uppercase tracking-wider text-emerald-100">
            Status Keselamatan
          </p>
          <p className="mt-1 text-base font-extrabold">98.4% Kepatuhan</p>
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            <span className="rounded-full bg-white/15 px-2 py-0.5 text-[8px] font-semibold text-white">
              12 Inspeksi
            </span>
            <span className="rounded-full bg-white/15 px-2 py-0.5 text-[8px] font-semibold text-white">
              4 CAPA Aktif
            </span>
          </div>
        </div>

        <div className="mt-3.5 grid grid-cols-2 gap-2.5">
          {[
            { label: 'Lapor Insiden', icon: AlertTriangle, tone: 'bg-emerald-50 text-emerald-700' },
            { label: 'Inspeksi Rutin', icon: ClipboardCheck, tone: 'bg-sky-50 text-sky-600' },
            { label: 'Tugas CAPA', icon: Activity, tone: 'bg-emerald-50 text-emerald-700' },
            { label: 'Verifikasi', icon: ShieldCheck, tone: 'bg-sky-50 text-sky-600' },
          ].map(({ label, icon: Icon, tone }) => (
            <div
              key={label}
              className="rounded-2xl border border-slate-100 bg-white p-2.5 shadow-sm"
            >
              <span className={`inline-flex h-7 w-7 items-center justify-center rounded-xl ${tone}`}>
                <Icon className="h-3.5 w-3.5" />
              </span>
              <p className="mt-2 text-[9px] font-bold text-slate-800">{label}</p>
            </div>
          ))}
        </div>

        <div className="mt-3.5 flex items-center justify-between rounded-xl border border-emerald-100 bg-white px-3 py-2.5 shadow-sm">
          <div className="min-w-0">
            <p className="truncate text-[9px] font-bold text-slate-900">
              INS/20261208/001
            </p>
            <p className="text-[8px] text-slate-500">Disetujui K3 Rep</p>
          </div>
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
        </div>

        <div className="mx-auto mt-3 h-1 w-20 rounded-full bg-slate-300" />
      </div>
    </div>
  );
}

function CtaBannerMockup() {
  return (
    <div className="relative mx-auto h-[290px] w-full max-w-[380px] overflow-hidden sm:h-[315px]">
      {/* Ambient glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-6 -top-10 h-52 w-52 rounded-full bg-emerald-400/20 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-16 left-8 h-48 w-48 rounded-full bg-lime-300/15 blur-3xl"
      />

      {/* Realistic Smartphone Frame */}
      <div className="absolute bottom-[-2.25rem] left-4 z-10 w-[215px] rounded-[2.6rem] border-[6px] border-slate-900 bg-slate-950 p-1.5 shadow-[0_30px_70px_-15px_rgba(0,0,0,0.65)] ring-1 ring-white/25 sm:left-6 sm:w-[230px]">
        {/* Side Hardware Buttons */}
        <span
          aria-hidden="true"
          className="absolute -left-[8px] top-16 h-6 w-[3px] rounded-l-sm bg-slate-800"
        />
        <span
          aria-hidden="true"
          className="absolute -left-[8px] top-24 h-9 w-[3px] rounded-l-sm bg-slate-800"
        />
        <span
          aria-hidden="true"
          className="absolute -right-[8px] top-20 h-11 w-[3px] rounded-r-sm bg-slate-800"
        />

        {/* Phone Screen */}
        <div className="relative h-[310px] overflow-hidden rounded-[2.1rem] bg-[#F7FAF8] px-3.5 pt-2.5">
          {/* Status Bar + Dynamic Island */}
          <div className="flex items-center justify-between text-[8px] font-bold text-slate-900">
            <span>09:41</span>
            <div className="flex h-3.5 w-16 items-center justify-end rounded-full bg-slate-950 px-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-slate-700 ring-1 ring-slate-600" />
            </div>
            <div className="flex items-center gap-1 text-slate-800">
              <Signal className="h-2.5 w-2.5" />
              <Wifi className="h-2.5 w-2.5" />
              <Battery className="h-3 w-3" />
            </div>
          </div>

          {/* App Header */}
          <div className="mt-3 flex items-center justify-between">
            <div>
              <p className="text-[9px] font-extrabold tracking-tight text-slate-900">
                SHE
              </p>
              <p className="text-[7px] font-semibold text-brand-primary">HSE Mobile</p>
            </div>
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-100 text-[8px] font-bold text-emerald-800">
              SR
            </span>
          </div>

          {/* KPI Card */}
          <div className="mt-2.5 rounded-2xl bg-gradient-to-br from-emerald-800 to-emerald-600 p-3 text-white shadow-sm">
            <div className="flex items-center justify-between gap-1">
              <span className="text-[7px] font-semibold uppercase tracking-wider text-emerald-100">
                Zero Accident • Aktif
              </span>
              <span className="rounded-full bg-white/15 px-1.5 py-0.5 text-[6px] font-semibold text-white">
                Semua Area
              </span>
            </div>
            <p className="mt-1 text-sm font-extrabold">142 Hari Aman</p>
          </div>

          {/* Quick Actions */}
          <div className="mt-2.5 grid grid-cols-2 gap-2">
            <div className="rounded-xl border border-slate-100 bg-white p-2 shadow-sm">
              <span className="inline-flex h-6 w-6 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
                <AlertTriangle className="h-3 w-3" />
              </span>
              <p className="mt-1.5 text-[8px] font-bold text-slate-800">Lapor Insiden</p>
            </div>
            <div className="rounded-xl border border-slate-100 bg-white p-2 shadow-sm">
              <span className="inline-flex h-6 w-6 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
                <ClipboardCheck className="h-3 w-3" />
              </span>
              <p className="mt-1.5 text-[8px] font-bold text-slate-800">Inspeksi K3</p>
            </div>
          </div>

          {/* Activity Card */}
          <div className="mt-2.5 rounded-xl border border-slate-100 bg-white p-2.5 shadow-sm">
            <div className="flex items-center justify-between gap-1">
              <span className="text-[7px] font-bold text-slate-800">
                CAPA/20261208/0001
              </span>
              <span className="rounded-full bg-amber-50 px-1.5 py-0.5 text-[6px] font-bold text-amber-700">
                In Progress
              </span>
            </div>
            <div className="mt-2 h-1.5 rounded-full bg-slate-100">
              <div className="h-1.5 w-4/5 rounded-full bg-emerald-500" />
            </div>
          </div>
        </div>
      </div>

      {/* Floating Glassmorphic Badge 1 (Top Right) */}
      <div className="absolute right-1 top-6 z-20 w-[168px] rounded-2xl border border-white/20 bg-white/15 p-3 shadow-xl backdrop-blur-md sm:right-2">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-emerald-300/20 text-emerald-100">
            <ShieldCheck className="h-4 w-4" />
          </span>
          <div>
            <p className="text-[10px] font-bold text-white leading-tight">
              Sinkronisasi Data
            </p>
            <p className="text-[8px] text-emerald-100/85">Real-time Sync</p>
          </div>
        </div>
      </div>

      {/* Floating Glassmorphic Badge 2 (Mid Right) */}
      <div className="absolute bottom-14 right-1 z-20 w-[168px] rounded-2xl border border-white/20 bg-slate-900/75 p-3 shadow-xl backdrop-blur-md sm:right-2">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-amber-300/20 text-amber-200">
            <CheckCircle2 className="h-4 w-4" />
          </span>
          <div>
            <p className="text-[10px] font-bold text-white leading-tight">
              1 Aplikasi, 5 Peran
            </p>
            <p className="text-[8px] text-slate-300">Employee hingga Admin HSE</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export function DownloadAppsPage() {
  const { settings, webFeatures, mobileFeatures, loading } =
    usePublicPlatformFeatures();

  const hasAndroid = Boolean(settings.androidUrl);
  const hasIos = Boolean(settings.iosUrl);
  const hasAnyLink = hasAndroid || hasIos;
  const appName = /genesys/i.test(settings.appName) ? 'SHE HSE' : settings.appName;

  return (
    <div className="bg-bg-canvas">
      {/* 1. Hero Showcase Section */}
      <section className="relative isolate overflow-hidden bg-white border-b border-border-input">
        {/* Top Safety Accent Line */}
        <div
          aria-hidden="true"
          className="h-1 w-full bg-gradient-to-r from-brand-primary via-amber-400 to-brand-primary"
        />
        {/* Engineering Dot-Grid Pattern */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-40 [background-image:radial-gradient(circle,#94a3b8_0.75px,transparent_0.85px)] [background-size:22px_22px]"
        />
        {/* Dual Radial Ambient Glows (Emerald & Safety Amber) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-32 -top-24 h-[28rem] w-[28rem] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(16,185,129,0.14),transparent_65%)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-32 -top-16 h-[26rem] w-[26rem] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(245,158,11,0.12),transparent_65%)]"
        />

        <div className="relative mx-auto max-w-6xl px-4 pt-12 pb-0 sm:px-6 sm:pt-14 lg:px-8">
          <div className="mx-auto max-w-3xl text-center space-y-4">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200/80 bg-white/90 px-3 py-1 shadow-sm backdrop-blur">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              <Badge variant="primary">{appName}</Badge>
              <Badge variant="default">{settings.version}</Badge>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-bold leading-tight text-brand-primary">
              Aplikasi SHE Terpadu
            </h1>

            <p className="text-sm sm:text-base text-text-muted leading-relaxed">
              Satu aplikasi untuk seluruh peran operasional — Employee, K3 Rep, Leader Departemen, Eksekutor, dan Admin HSE.
            </p>

            {/* Dynamic Play Store / App Store Buttons */}
            <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
              {hasAnyLink ? (
                <>
                  {hasAndroid && settings.androidUrl && (
                    <a
                      href={settings.androidUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-3 rounded-xl bg-text-heading px-5 py-3 text-left text-white shadow-sm transition-all hover:bg-slate-800"
                    >
                      <Play className="h-5 w-5 fill-current text-emerald-400 shrink-0" />
                      <div className="leading-tight">
                        <span className="block text-[10px] uppercase tracking-wider text-slate-300">
                          Tersedia di
                        </span>
                        <span className="text-sm font-bold">Google Play</span>
                      </div>
                    </a>
                  )}

                  {hasIos && settings.iosUrl && (
                    <a
                      href={settings.iosUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-3 rounded-xl bg-text-heading px-5 py-3 text-left text-white shadow-sm transition-all hover:bg-slate-800"
                    >
                      <Smartphone className="h-5 w-5 text-sky-400 shrink-0" />
                      <div className="leading-tight">
                        <span className="block text-[10px] uppercase tracking-wider text-slate-300">
                          Unduh di
                        </span>
                        <span className="text-sm font-bold">App Store</span>
                      </div>
                    </a>
                  )}
                </>
              ) : (
                <div className="inline-flex items-center gap-2 rounded-full border border-amber-200 bg-amber-50 px-5 py-2.5 text-xs sm:text-sm font-semibold text-amber-800">
                  <Clock className="h-4 w-4 text-amber-600 shrink-0" />
                  Aplikasi masih dalam tahap development
                </div>
              )}
            </div>
          </div>

          {/* Hero Mockup Showcase */}
          <HeroAppShowcase />
        </div>

        {/* Full-Width Deep Green Highlight Strip */}
        <div className="bg-brand-primary py-3.5 text-white">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-8 gap-y-2 px-4 text-xs sm:text-sm font-semibold">
            {HIGHLIGHT_ITEMS.map((item, idx) => (
              <span key={item} className="inline-flex items-center gap-2">
                {idx > 0 && (
                  <span className="hidden sm:inline text-emerald-300">•</span>
                )}
                <span>{item}</span>
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* 2. 3-Column Feature Showcase: Left (Website) | Center (Phone Preview) | Right (Mobile) */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 space-y-10">
        <div className="mx-auto max-w-2xl text-center space-y-3">
          <Badge variant="primary" className="uppercase tracking-wider">
            Fitur Platform
          </Badge>
          <h2 className="text-2xl sm:text-3xl font-bold text-text-heading">
            Fitur Lengkap di Website &amp; Mobile
          </h2>
          <p className="text-sm text-text-muted leading-relaxed">
            Bilah kiri merangkum kapabilitas portal Website, sedangkan bilah kanan merangkum kapabilitas aplikasi Mobile di lapangan.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* Bilah Kiri: Fitur Website */}
          <div className="lg:col-span-4 space-y-4">
            <div className="flex items-center justify-between px-1">
              <div className="flex items-center gap-2">
                <Monitor className="h-4 w-4 text-brand-primary" />
                <h3 className="text-sm font-bold uppercase tracking-wider text-brand-primary">
                  Fitur Website
                </h3>
              </div>
              <Badge variant="primary">{webFeatures.length}</Badge>
            </div>

            {loading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((n) => (
                  <div
                    key={n}
                    className="h-28 animate-pulse rounded-2xl bg-white border border-border-input"
                  />
                ))}
              </div>
            ) : webFeatures.length === 0 ? (
              <Card>
                <CardContent className="p-6 text-center text-xs text-text-muted">
                  Belum ada fitur Website yang ditambahkan.
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                {webFeatures.map((feat) => (
                  <Card
                    key={feat.id}
                    className="transition-all hover:border-brand-primary/50"
                  >
                    <CardContent className="p-5 space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-primary text-white shadow-sm">
                          <Monitor className="h-4 w-4" />
                        </div>
                        <Badge variant="default">{feat.category}</Badge>
                      </div>
                      <h4 className="text-sm font-bold text-text-heading">
                        {feat.title}
                      </h4>
                      <p className="text-xs text-text-muted leading-relaxed">
                        {feat.description}
                      </p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>

          {/* Bilah Tengah: Preview Layar Aplikasi Mobile */}
          <div className="lg:col-span-4 flex justify-center py-4">
            <CenterPhoneMockup />
          </div>

          {/* Bilah Kanan: Fitur Mobile */}
          <div className="lg:col-span-4 space-y-4">
            <div className="flex items-center justify-between px-1">
              <div className="flex items-center gap-2">
                <Smartphone className="h-4 w-4 text-sky-600" />
                <h3 className="text-sm font-bold uppercase tracking-wider text-sky-700">
                  Fitur Mobile
                </h3>
              </div>
              <Badge variant="info">{mobileFeatures.length}</Badge>
            </div>

            {loading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((n) => (
                  <div
                    key={n}
                    className="h-28 animate-pulse rounded-2xl bg-white border border-border-input"
                  />
                ))}
              </div>
            ) : mobileFeatures.length === 0 ? (
              <Card>
                <CardContent className="p-6 text-center text-xs text-text-muted">
                  Belum ada fitur Mobile yang ditambahkan.
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                {mobileFeatures.map((feat) => (
                  <Card
                    key={feat.id}
                    className="transition-all hover:border-sky-400/60"
                  >
                    <CardContent className="p-5 space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-primary text-white shadow-sm">
                          <Smartphone className="h-4 w-4" />
                        </div>
                        <Badge variant="default">{feat.category}</Badge>
                      </div>
                      <h4 className="text-sm font-bold text-text-heading">
                        {feat.title}
                      </h4>
                      <p className="text-xs text-text-muted leading-relaxed">
                        {feat.description}
                      </p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 3. Deep Green Bottom CTA Banner */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-3xl bg-gradient-to-r from-brand-primary to-brand-hover text-white shadow-lg">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end px-8 pt-8 pb-0 sm:px-10 sm:pt-10 lg:pb-0">
            <div className="lg:col-span-7 space-y-5 pb-8 lg:pb-10">
              <div className="space-y-2">
                <h2 className="text-2xl sm:text-3xl font-bold">
                  Mulai Gunakan {appName} Hari Ini
                </h2>
                <p className="text-sm text-emerald-100 leading-relaxed max-w-xl">
                  Satu aplikasi untuk seluruh peran di PT Great Giant Foods. Masuk dengan akun karyawan langsung dari ponsel maupun browser.
                </p>
              </div>

              {hasAnyLink ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-lg">
                  {hasAndroid && settings.androidUrl && (
                    <a
                      href={settings.androidUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between rounded-2xl bg-white p-4 text-text-heading shadow-sm transition-transform hover:-translate-y-0.5"
                    >
                      <div>
                        <p className="text-xs font-medium text-text-muted">
                          Untuk Android
                        </p>
                        <p className="text-base font-bold mt-0.5">Google Play</p>
                      </div>
                      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-brand-primary">
                        <ExternalLink className="h-4 w-4" />
                      </span>
                    </a>
                  )}

                  {hasIos && settings.iosUrl && (
                    <a
                      href={settings.iosUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between rounded-2xl bg-white p-4 text-text-heading shadow-sm transition-transform hover:-translate-y-0.5"
                    >
                      <div>
                        <p className="text-xs font-medium text-text-muted">
                          Untuk iOS
                        </p>
                        <p className="text-base font-bold mt-0.5">App Store</p>
                      </div>
                      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
                        <ExternalLink className="h-4 w-4" />
                      </span>
                    </a>
                  )}
                </div>
              ) : (
                <div className="inline-flex items-center gap-2.5 rounded-2xl border border-white/25 bg-white/10 px-5 py-3 text-sm font-semibold text-white">
                  <Clock className="h-4 w-4 text-amber-300 shrink-0" />
                  Aplikasi masih dalam tahap development
                </div>
              )}
            </div>

            <div className="lg:col-span-5 flex justify-center lg:justify-end">
              <CtaBannerMockup />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
