import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  Building2,
  CheckCircle2,
  Download,
  QrCode,
  ShieldCheck,
  Smartphone,
  UserCheck,
  Users,
} from 'lucide-react';
import { Badge, Button, Card, CardContent } from '@/components/ui';
import { hasPermission } from '@/lib/rbac';
import { useAppStore } from '@/stores/useAppStore';

export function LandingPage() {
  const isAuthenticated = useAppStore((s) => s.isAuthenticated);
  const activeRole = useAppStore((s) => s.activeRole);

  const employeeReportTarget =
    isAuthenticated && hasPermission(activeRole, 'CREATE_INCIDENT')
      ? '/incident/create'
      : '/login?redirect=/incident/create&mode=karyawan';

  return (
    <div className="space-y-12 pb-16">
      {/* Hero Section — Full Viewport Height */}
      <section className="relative overflow-hidden border-b border-border-input bg-white min-h-[calc(100vh-4rem)] flex items-center">
        <div className="pointer-events-none absolute -top-24 -right-24 h-80 w-80 rounded-full bg-brand-primary opacity-[0.04] blur-2xl" />
        <div className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-5">
              <Badge variant="primary" className="gap-1.5 px-3 py-1">
                <ShieldCheck className="h-3.5 w-3.5" />
                PT Great Giant Foods
              </Badge>

              <h1 className="text-3xl sm:text-4xl lg:text-[44px] font-bold leading-[1.15] text-text-heading">
                Pelaporan K3 Cepat untuk{' '}
                <span className="text-brand-primary">Budaya Zero Accident</span>
              </h1>

              <p className="text-sm sm:text-base text-text-muted leading-relaxed max-w-xl">
                Portal terpadu pelaporan insiden, inspeksi lapangan, dan tindak lanjut CAPA untuk seluruh karyawan maupun tamu di lingkungan operasional GGF.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <a href="#pilih-jalur-lapor">
                  <Button size="lg">
                    <AlertTriangle className="h-4 w-4" />
                    Buat Laporan
                  </Button>
                </a>
                <Link to="/download">
                  <Button size="lg" variant="outline">
                    <Download className="h-4 w-4" />
                    Unduh Aplikasi
                  </Button>
                </Link>
              </div>
            </div>

            {/* Right Feature Summary Card per Stitch */}
            <div className="lg:col-span-5">
              <Card className="p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-bold text-text-heading">
                    Keunggulan Sistem HSE
                  </h2>
                  <Badge variant="primary">v2.4.1</Badge>
                </div>

                <div className="space-y-3">
                  <div className="flex items-start gap-3.5 rounded-xl bg-slate-50/80 border border-border-input/80 p-3.5">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-brand-primary">
                      <QrCode className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-text-heading">
                        Registrasi Otomatis
                      </p>
                      <p className="text-[11px] text-text-muted mt-0.5 leading-relaxed">
                        Nomor kode insiden dan CAPA terbit instan saat laporan dikirim.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5 rounded-xl bg-slate-50/80 border border-border-input/80 p-3.5">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-orange-600">
                      <Users className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-text-heading">
                        Akses Karyawan &amp; Tamu
                      </p>
                      <p className="text-[11px] text-text-muted mt-0.5 leading-relaxed">
                        Kontraktor dan tamu dapat melapor tanpa login, karyawan terhubung ke Genesys.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5 rounded-xl bg-slate-50/80 border border-border-input/80 p-3.5">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
                      <Smartphone className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-text-heading">
                        Aplikasi Per Peran
                      </p>
                      <p className="text-[11px] text-text-muted mt-0.5 leading-relaxed">
                        Paket khusus untuk Pelapor, K3 Rep, Leader Dept, Eksekutor, dan Admin HSE.
                      </p>
                    </div>
                  </div>
                </div>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Section: Pilih Jalur Pelaporan */}
      <section
        id="pilih-jalur-lapor"
        className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6 scroll-mt-20"
      >
        <div>
          <h2 className="text-2xl font-bold text-text-heading">
            Pilih Jalur Pelaporan
          </h2>
          <p className="mt-1 text-sm text-text-muted">
            Gunakan jalur yang sesuai dengan status akses Anda di area PT Great Giant Foods.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Card 1: Lapor sebagai Tamu */}
          <Card className="hover:border-brand-primary/50 transition-all">
            <CardContent className="p-6 flex flex-col justify-between h-full space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-orange-50 text-orange-600">
                    <Building2 className="h-5 w-5" />
                  </div>
                  <Badge variant="warning">Tanpa Login</Badge>
                </div>

                <div>
                  <h3 className="text-lg font-bold text-text-heading">
                    Lapor sebagai Tamu
                  </h3>
                  <p className="mt-1.5 text-xs sm:text-sm text-text-muted leading-relaxed">
                    Untuk tamu, kontraktor, dan vendor tanpa akun Genesys. Isi identitas singkat dan detail kejadian langsung dari perangkat Anda.
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-end border-t border-border-input/70 pt-4">
                <Link to="/lapor/tamu">
                  <Button
                    variant="outline"
                    className="border-brand-primary text-brand-primary hover:bg-emerald-50"
                  >
                    Lapor Tamu
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>

          {/* Card 2: Lapor sebagai Karyawan */}
          <Card className="hover:border-brand-primary/50 transition-all">
            <CardContent className="p-6 flex flex-col justify-between h-full space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-brand-primary">
                    <UserCheck className="h-5 w-5" />
                  </div>
                  <Badge variant="primary">Karyawan GGF</Badge>
                </div>

                <div>
                  <h3 className="text-lg font-bold text-text-heading">
                    Lapor sebagai Karyawan
                  </h3>
                  <p className="mt-1.5 text-xs sm:text-sm text-text-muted leading-relaxed">
                    Untuk karyawan internal menggunakan akun Genesys dengan pelacakan status persetujuan K3 dan progres CAPA secara real-time.
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-end border-t border-border-input/70 pt-4">
                <Link to={employeeReportTarget}>
                  <Button>
                    Lapor Karyawan
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Section: Unduh Aplikasi */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Card className="bg-gradient-to-r from-brand-primary to-brand-hover text-white border-none">
          <CardContent className="p-7 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="space-y-1.5 max-w-2xl">
              <h2 className="text-xl sm:text-2xl font-bold">
                Unduh Aplikasi HSE untuk 5 Peran Operasional
              </h2>
              <p className="text-xs sm:text-sm text-emerald-100 leading-relaxed">
                Tersedia paket Android APK, iOS Enterprise, serta aplikasi desktop untuk Pelapor, K3 Rep, Leader Dept, Eksekutor, dan Admin HSE.
              </p>
            </div>
            <Link to="/download" className="shrink-0">
              <Button size="lg" className="bg-white text-brand-primary hover:bg-emerald-50">
                <CheckCircle2 className="h-4 w-4" />
                Lihat Aplikasi
              </Button>
            </Link>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
