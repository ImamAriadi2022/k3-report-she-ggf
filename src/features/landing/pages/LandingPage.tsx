import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  Building2,
  CheckCircle2,
  Download,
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
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-border-input bg-white">
        <div className="pointer-events-none absolute -top-24 -right-24 h-80 w-80 rounded-full bg-brand-primary opacity-[0.04] blur-2xl" />
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-5">
              <Badge variant="primary" className="gap-1.5 px-3 py-1">
                <ShieldCheck className="h-3.5 w-3.5" />
                PT Great Giant Pineapple
              </Badge>

              <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-bold leading-tight text-text-heading">
                Pelaporan K3 Cepat untuk Budaya{' '}
                <span className="text-brand-primary">Zero Accident</span>
              </h1>

              <p className="text-sm sm:text-base text-text-muted leading-relaxed max-w-2xl">
                Laporkan insiden, pantau penanganan, dan kelola tindak lanjut CAPA dalam satu portal{' '}
                <span className="font-semibold text-brand-primary">GGF Genesys</span>.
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

            {/* Right Flat-Vector Summary Card */}
            <div className="lg:col-span-5">
              <Card className="bg-bg-canvas/70 p-6 space-y-4">
                <div className="flex items-center gap-3 rounded-xl bg-white p-4 border border-border-input">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-brand-primary">
                    <CheckCircle2 className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-text-heading">
                      Registrasi Otomatis
                    </p>
                    <p className="text-xs text-text-muted">
                      Nomor laporan tercatat otomatis setiap hari
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 rounded-xl bg-white p-4 border border-border-input">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-orange-600">
                    <Users className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-text-heading">
                      Akses Karyawan &amp; Tamu
                    </p>
                    <p className="text-xs text-text-muted">
                      Tamu dan vendor dapat melapor tanpa akun
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 rounded-xl bg-white p-4 border border-border-input">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-purple-50 text-purple-600">
                    <Smartphone className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-text-heading">
                      Aplikasi Per Peran
                    </p>
                    <p className="text-xs text-text-muted">
                      Tersedia untuk seluruh peran operasional HSE
                    </p>
                  </div>
                </div>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Section: Pilih Jalur Buat Laporan */}
      <section
        id="pilih-jalur-lapor"
        className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6"
      >
        <div className="text-center max-w-2xl mx-auto">
          <Badge variant="info" className="mb-2">
            Pelaporan Insiden
          </Badge>
          <h2 className="text-2xl sm:text-3xl font-bold text-text-heading">
            Pilih Jalur Pelaporan
          </h2>
          <p className="mt-2 text-sm text-text-muted">
            Sesuaikan dengan status pelapor Anda.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Card 1: Lapor Tamu (Tanpa Login) */}
          <Card className="border-2 border-transparent hover:border-brand-primary/40 transition-all">
            <CardContent className="p-7 flex flex-col justify-between h-full space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-50 text-orange-600">
                    <Building2 className="h-6 w-6" />
                  </div>
                  <Badge variant="warning">Tanpa Login</Badge>
                </div>

                <div>
                  <h3 className="text-xl font-bold text-text-heading">
                    Lapor sebagai Tamu
                  </h3>
                  <p className="mt-1.5 text-sm text-text-muted leading-relaxed">
                    Untuk tamu, kontraktor, vendor, atau pengemudi eksternal di area perusahaan tanpa perlu akun.
                  </p>
                </div>

                <ul className="space-y-2 text-xs text-text-heading">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-brand-primary shrink-0" />
                    Pengisian form langsung tanpa masuk akun
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-brand-primary shrink-0" />
                    Diteruskan otomatis ke PIC area terkait
                  </li>
                </ul>
              </div>

              <Link to="/lapor/tamu" className="block">
                <Button size="lg" variant="outline" className="w-full border-brand-primary text-brand-primary hover:bg-emerald-50">
                  Lapor Tamu
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </CardContent>
          </Card>

          {/* Card 2: Lapor Karyawan */}
          <Card className="border-2 border-brand-primary/30 bg-gradient-to-br from-white to-emerald-50/30 hover:border-brand-primary transition-all">
            <CardContent className="p-7 flex flex-col justify-between h-full space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-primary text-white">
                    <UserCheck className="h-6 w-6" />
                  </div>
                  <Badge variant="primary">Karyawan GGF</Badge>
                </div>

                <div>
                  <h3 className="text-xl font-bold text-text-heading">
                    Lapor sebagai Karyawan
                  </h3>
                  <p className="mt-1.5 text-sm text-text-muted leading-relaxed">
                    Untuk karyawan internal PT GGF menggunakan akun Genesys dengan pelacakan status laporan.
                  </p>
                </div>

                <ul className="space-y-2 text-xs text-text-heading">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-brand-primary shrink-0" />
                    Identitas dan NIK terisi otomatis
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-brand-primary shrink-0" />
                    Pantau status persetujuan dan tindak lanjut
                  </li>
                </ul>
              </div>

              <Link to={employeeReportTarget} className="block">
                <Button size="lg" className="w-full">
                  Lapor Karyawan
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Section: Unduh Aplikasi */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Card className="bg-gradient-to-r from-brand-primary to-brand-hover text-white border-none">
          <CardContent className="p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <Badge className="bg-white/15 text-white border-white/25">
                Aplikasi Mobile &amp; Desktop
              </Badge>
              <h2 className="text-2xl font-bold">
                Unduh Aplikasi HSE
              </h2>
              <p className="text-sm text-emerald-100 leading-relaxed">
                Tersedia paket aplikasi untuk Pelapor, Admin HSE, K3 Rep, Leader Departemen, dan Eksekutor lapangan.
              </p>
            </div>
            <Link to="/download" className="shrink-0">
              <Button size="lg" className="bg-white text-brand-primary hover:bg-emerald-50">
                <Download className="h-4 w-4" />
                Lihat Aplikasi
              </Button>
            </Link>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
