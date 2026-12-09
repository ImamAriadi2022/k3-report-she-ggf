import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  Clock,
  ExternalLink,
  ImageIcon,
  Monitor,
  Play,
  Smartphone,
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

export function DownloadAppsPage() {
  const { settings, webFeatures, mobileFeatures, loading } =
    usePublicPlatformFeatures();

  const hasAndroid = Boolean(settings.androidUrl);
  const hasIos = Boolean(settings.iosUrl);
  const hasAnyLink = hasAndroid || hasIos;

  return (
    <div className="bg-bg-canvas">
      {/* 1. Hero Showcase Section */}
      <section className="relative overflow-hidden bg-white border-b border-border-input">
        <div className="mx-auto max-w-6xl px-4 pt-8 pb-0 sm:px-6 lg:px-8">
          <div className="mb-4">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-primary hover:text-brand-hover"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Kembali ke Beranda
            </Link>
          </div>

          <div className="mx-auto max-w-2xl text-center space-y-4">
            <div className="inline-flex items-center gap-2">
              <Badge variant="primary">{settings.appName}</Badge>
              <Badge variant="default">{settings.version}</Badge>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-bold leading-tight text-brand-primary">
              Aplikasi Terpadu GGF Genesys HSE
            </h1>

            <p className="text-sm sm:text-base text-text-muted leading-relaxed">
              Satu aplikasi untuk seluruh peran operasional — Pelapor, K3 Rep, Leader Departemen, Eksekutor, dan Admin HSE.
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

          {/* Hero Mockup Image Slot (Manual Image Placement) */}
          <div className="relative mx-auto mt-10 max-w-3xl flex justify-center">
            <div className="pointer-events-none absolute bottom-0 h-44 w-[88%] rounded-t-full bg-amber-400/20" />
            {/*
              ====================================================================
              [MANUAL IMAGE PLACEHOLDER - HERO APP SHOWCASE]
              Simpan gambar mockup 3 layar HP Anda di:
              public/images/app-showcase-hero.png
              Lalu ganti blok placeholder di bawah ini dengan:
              <img
                src="/images/app-showcase-hero.png"
                alt="Preview Aplikasi Mobile GGF Genesys HSE"
                className="relative z-10 w-full max-w-[620px] rounded-t-2xl object-contain"
              />
              ====================================================================
            */}
            <div className="relative z-10 flex h-[240px] w-full max-w-[580px] flex-col items-center justify-center rounded-t-3xl border-2 border-b-0 border-dashed border-border-input bg-slate-50/90 px-6 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-brand-primary mb-3">
                <ImageIcon className="h-6 w-6" />
              </div>
              <p className="text-sm font-bold text-text-heading">
                Slot Gambar Showcase Aplikasi (Hero)
              </p>
              <p className="mt-1 text-xs text-text-muted">
                Simpan gambar di{' '}
                <code className="font-mono text-brand-primary">
                  public/images/app-showcase-hero.png
                </code>
              </p>
            </div>
          </div>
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

          {/* Bilah Tengah: Slot Preview Layar Aplikasi Mobile */}
          <div className="lg:col-span-4 flex justify-center py-4">
            {/*
              ====================================================================
              [MANUAL IMAGE PLACEHOLDER - CENTER PHONE PREVIEW]
              Simpan gambar preview vertikal aplikasi Anda di:
              public/images/app-preview-center.png
              Lalu ganti blok placeholder di bawah ini dengan:
              <img
                src="/images/app-preview-center.png"
                alt="Tampilan Utama Aplikasi Mobile HSE"
                className="w-full max-w-[300px] rounded-[32px] object-contain shadow-md"
              />
              ====================================================================
            */}
            <div className="flex h-[440px] w-full max-w-[290px] flex-col items-center justify-center rounded-[36px] border-2 border-dashed border-border-input bg-white p-6 text-center shadow-sm">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-brand-primary mb-4">
                <Smartphone className="h-7 w-7" />
              </div>
              <p className="text-sm font-bold text-text-heading">
                Slot Preview Layar Mobile
              </p>
              <p className="mt-1.5 text-xs text-text-muted leading-relaxed">
                Simpan mockup layar HP di{' '}
                <code className="font-mono text-brand-primary">
                  public/images/app-preview-center.png
                </code>
              </p>
            </div>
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
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center p-8 sm:p-10">
            <div className="lg:col-span-7 space-y-5">
              <div className="space-y-2">
                <h2 className="text-2xl sm:text-3xl font-bold">
                  Mulai Gunakan {settings.appName} Hari Ini
                </h2>
                <p className="text-sm text-emerald-100 leading-relaxed max-w-xl">
                  Satu aplikasi untuk seluruh peran di PT Great Giant Foods. Masuk dengan akun Genesys Anda langsung dari ponsel maupun browser.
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
              {/*
                ====================================================================
                [MANUAL IMAGE PLACEHOLDER - CTA BANNER MOCKUP]
                Simpan gambar mockup kanan banner bawah di:
                public/images/app-cta-banner.png
                Lalu ganti blok placeholder di bawah ini dengan:
                <img
                  src="/images/app-cta-banner.png"
                  alt="Mockup Aplikasi GGF Genesys HSE"
                  className="w-full max-w-[300px] rounded-2xl object-contain"
                />
                ====================================================================
              */}
              <div className="flex h-[200px] w-full max-w-[300px] flex-col items-center justify-center rounded-2xl border-2 border-dashed border-white/30 bg-white/10 p-5 text-center">
                <ImageIcon className="h-7 w-7 text-emerald-100 mb-2" />
                <p className="text-xs font-bold text-white">
                  Slot Gambar Banner CTA
                </p>
                <p className="mt-1 text-[11px] text-emerald-100">
                  Simpan di <code>public/images/app-cta-banner.png</code>
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
