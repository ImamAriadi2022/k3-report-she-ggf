import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  Download,
  Monitor,
  Smartphone,
} from 'lucide-react';
import { Badge, Button, Card, CardContent, CardHeader, CardTitle } from '@/components/ui';
import { ROLE_METADATA, type RoleType } from '@/lib/rbac';
import { cn } from '@/lib/cn';
import { useAppStore } from '@/stores/useAppStore';

interface AppPackageItem {
  role: RoleType;
  appName: string;
  tagline: string;
  version: string;
  updatedAt: string;
  highlights: string[];
  platforms: {
    label: string;
    fileExt: string;
    size: string;
    type: 'mobile' | 'desktop';
  }[];
}

const APP_PACKAGES: AppPackageItem[] = [
  {
    role: 'PELAPOR',
    appName: 'GGF HSE Reporter',
    tagline: 'Pelaporan insiden cepat untuk karyawan di lapangan.',
    version: 'v2.4.1',
    updatedAt: '7 Des 2026',
    highlights: [
      'Form laporan insiden korban dan unit',
      'Pantau status persetujuan K3 Rep',
    ],
    platforms: [
      { label: 'Android APK', fileExt: 'apk', size: '24.8 MB', type: 'mobile' },
      { label: 'iOS Enterprise', fileExt: 'ipa', size: '28.1 MB', type: 'mobile' },
    ],
  },
  {
    role: 'K3_SUPER',
    appName: 'GGF HSE Command Center',
    tagline: 'Pengelolaan master area, K3 Rep, dan seluruh modul HSE.',
    version: 'v2.4.1',
    updatedAt: '7 Des 2026',
    highlights: [
      'Kelola master area pabrik dan PIC K3 Rep',
      'Dashboard analitik dan riwayat CAPA',
    ],
    platforms: [
      { label: 'Windows (.exe)', fileExt: 'exe', size: '68.4 MB', type: 'desktop' },
      { label: 'macOS (.dmg)', fileExt: 'dmg', size: '72.0 MB', type: 'desktop' },
    ],
  },
  {
    role: 'K3_REP',
    appName: 'GGF HSE Inspector',
    tagline: 'Persetujuan insiden, dokumen korban, dan verifikasi CAPA.',
    version: 'v2.4.1',
    updatedAt: '7 Des 2026',
    highlights: [
      'Validasi penyebab insiden dan dokumen HR',
      'Verifikasi foto bukti pada Board CAPA',
    ],
    platforms: [
      { label: 'Android APK', fileExt: 'apk', size: '27.2 MB', type: 'mobile' },
      { label: 'iOS Enterprise', fileExt: 'ipa', size: '30.5 MB', type: 'mobile' },
    ],
  },
  {
    role: 'LEADER_DEPT',
    appName: 'GGF HSE Dept Leader',
    tagline: 'Monitoring CAPA departemen dan delegasi ke eksekutor.',
    version: 'v2.4.1',
    updatedAt: '7 Des 2026',
    highlights: [
      'Grafik progres CAPA per departemen',
      'Delegasi tugas ke eksekutor lapangan',
    ],
    platforms: [
      { label: 'Android APK', fileExt: 'apk', size: '25.1 MB', type: 'mobile' },
      { label: 'Windows (.exe)', fileExt: 'exe', size: '64.2 MB', type: 'desktop' },
    ],
  },
  {
    role: 'AKTOR_CAPA',
    appName: 'GGF HSE Field Executor',
    tagline: 'Pengerjaan tugas CAPA dan unggah foto bukti lapangan.',
    version: 'v2.4.1',
    updatedAt: '7 Des 2026',
    highlights: [
      'Daftar tugas sesuai prioritas dan tenggat',
      'Unggah foto bukti langsung dari lokasi',
    ],
    platforms: [
      { label: 'Android APK', fileExt: 'apk', size: '26.0 MB', type: 'mobile' },
      { label: 'iOS Enterprise', fileExt: 'ipa', size: '29.4 MB', type: 'mobile' },
    ],
  },
];

export function DownloadAppsPage() {
  const [selectedRole, setSelectedRole] = useState<RoleType | 'ALL'>('ALL');
  const showToast = useAppStore((s) => s.showToast);

  const visiblePackages =
    selectedRole === 'ALL'
      ? APP_PACKAGES
      : APP_PACKAGES.filter((pkg) => pkg.role === selectedRole);

  const handleSimulatedDownload = (
    pkg: AppPackageItem,
    platformLabel: string,
    fileExt: string
  ) => {
    const content = [
      'GGF GENESYS - HSE INTEGRATED PORTAL',
      `Application : ${pkg.appName}`,
      `Actor Role  : ${ROLE_METADATA[pkg.role].label}`,
      `Platform    : ${platformLabel}`,
      `Version     : ${pkg.version}`,
      `Released    : ${pkg.updatedAt}`,
      '',
      'Catatan: File ini adalah paket simulasi download pada mode prototipe.',
    ].join('\n');

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `GGF-HSE-${pkg.role}-${pkg.version}.${fileExt}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    showToast(
      `Mengunduh ${pkg.appName} (${platformLabel})`,
      'success'
    );
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      <div>
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-primary hover:text-brand-hover mb-2"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Kembali ke Beranda
        </Link>
        <div className="flex flex-wrap items-center gap-2.5">
          <h1 className="text-2xl sm:text-3xl font-bold text-text-heading">
            Unduh Aplikasi HSE
          </h1>
          <Badge variant="primary">v2.4.1</Badge>
        </div>
        <p className="mt-1.5 text-sm text-text-muted max-w-2xl">
          Pilih paket aplikasi sesuai peran operasional Anda.
        </p>
      </div>

      {/* Filter Pills by Actor */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setSelectedRole('ALL')}
          className={cn(
            'rounded-full border px-4 py-1.5 text-xs font-semibold transition-all',
            selectedRole === 'ALL'
              ? 'border-brand-primary bg-brand-primary text-white'
              : 'border-border-input bg-white text-text-muted hover:text-text-heading'
          )}
        >
          Semua Peran (5)
        </button>
        {APP_PACKAGES.map((pkg) => (
          <button
            key={pkg.role}
            type="button"
            onClick={() => setSelectedRole(pkg.role)}
            className={cn(
              'rounded-full border px-4 py-1.5 text-xs font-semibold transition-all',
              selectedRole === pkg.role
                ? 'border-brand-primary bg-brand-primary text-white'
                : 'border-border-input bg-white text-text-muted hover:text-text-heading'
            )}
          >
            {ROLE_METADATA[pkg.role].shortLabel}
          </button>
        ))}
      </div>

      {/* App Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {visiblePackages.map((pkg) => {
          const roleMeta = ROLE_METADATA[pkg.role];
          return (
            <Card key={pkg.role} className="flex flex-col justify-between">
              <div>
                <CardHeader className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={cn(
                        'rounded-full border px-2.5 py-0.5 text-[11px] font-semibold',
                        roleMeta.badgeColor
                      )}
                    >
                      {roleMeta.label}
                    </span>
                    <span className="text-xs font-mono font-semibold text-text-muted">
                      {pkg.version}
                    </span>
                  </div>
                  <CardTitle className="text-lg">{pkg.appName}</CardTitle>
                  <p className="text-xs text-text-muted leading-relaxed">
                    {pkg.tagline}
                  </p>
                </CardHeader>

                <CardContent className="space-y-4">
                  <ul className="space-y-2 text-xs text-text-heading">
                    {pkg.highlights.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <CheckCircle2 className="h-4 w-4 text-brand-primary shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="space-y-2 pt-2 border-t border-border-input">
                    {pkg.platforms.map((platform, idx) => {
                      const PlatformIcon =
                        platform.type === 'desktop' ? Monitor : Smartphone;
                      const isPrimaryPlatform = idx === 0;
                      return (
                        <Button
                          key={platform.label}
                          variant={isPrimaryPlatform ? 'primary' : 'outline'}
                          className="w-full justify-between"
                          onClick={() =>
                            handleSimulatedDownload(
                              pkg,
                              platform.label,
                              platform.fileExt
                            )
                          }
                        >
                          <span className="inline-flex items-center gap-2">
                            <PlatformIcon
                              className={cn(
                                'h-4 w-4',
                                isPrimaryPlatform ? 'text-white' : 'text-brand-primary'
                              )}
                            />
                            <span>
                              {platform.label} • {platform.size}
                            </span>
                          </span>
                          <Download
                            className={cn(
                              'h-4 w-4',
                              isPrimaryPlatform ? 'text-white' : 'text-brand-primary'
                            )}
                          />
                        </Button>
                      );
                    })}
                  </div>
                </CardContent>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
