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
                Portal HSE Terintegrasi • PT Great Giant Pineapple
              </Badge>

              <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-bold leading-tight text-text-heading">
                Budaya{' '}
                <span className="text-brand-primary">Zero Accident</span>{' '}
                Dimulai dari Pelaporan yang Cepat &amp; Terintegrasi
              </h1>

              <p className="text-sm sm:text-base text-text-muted leading-relaxed max-w-2xl">
                Portal resmi pelaporan insiden K3, inspeksi lapangan, verifikasi dokumen korban, hingga monitoring tindak lanjut CAPA dalam satu ekosistem{' '}
                <span className="font-semibold text-brand-primary">GGF Genesys</span>.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <a href="#pilih-jalur-lapor">
                  <Button size="lg">
                    <AlertTriangle className="h-4 w-4" />
                    Buat Laporan Insiden
                  </Button>
                </a>
                <Link to="/download">
                  <Button size="lg" variant="outline">
                    <Download className="h-4 w-4" />
                    Download Aplikasi per Aktor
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
                      Auto-Numbering Harian
                    </p>
                    <p className="text-xs text-text-muted">
                      Format INS/YYYYMMDD/001 &amp; CAPA/YYYYMMDD/0001 otomatis
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 rounded-xl bg-white p-4 border border-border-input">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-orange-600">
                    <Users className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-text-heading">
                      Terbuka untuk Karyawan &amp; Tamu
                    </p>
                    <p className="text-xs text-text-muted">
                      Tamu/vendor dapat melapor langsung tanpa perlu login akun
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 rounded-xl bg-white p-4 border border-border-input">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-purple-50 text-purple-600">
                    <Smartphone className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-text-heading">
                      Aplikasi Khusus 5 Aktor HSE
                    </p>
                    <p className="text-xs text-text-muted">
                      Paket aplikasi tersedia untuk Pelapor, K3 Super, K3 Rep, Leader &amp; Eksekutor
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
            Buat Laporan Insiden K3
          </Badge>
          <h2 className="text-2xl sm:text-3xl font-bold text-text-heading">
            Pilih Jalur Pelaporan Anda
          </h2>
          <p className="mt-2 text-sm text-text-muted">
            Silakan pilih apakah laporan dibuat oleh <strong>Tamu / Eksternal (Tanpa Login)</strong> atau oleh <strong>Karyawan GGF</strong>.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Card 1: Lapor by Tamu (Tanpa Login) */}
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
                    Lapor by Tamu
                  </h3>
                  <p className="mt-1.5 text-sm text-text-muted leading-relaxed">
                    Diperuntukkan bagi tamu perusahaan, kontraktor, vendor, atau sopir eksternal yang berada di area pabrik GGF. Langsung mengisi form laporan tanpa perlu akun Genesys.
                  </p>
                </div>

                <ul className="space-y-2 text-xs text-text-heading">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-brand-primary shrink-0" />
                    Langsung masuk ke form pelaporan dinamis (Korban / Unit / Keduanya)
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-brand-primary shrink-0" />
                    Otomatis diteruskan ke PIC / K3 Rep area terkait
                  </li>
                </ul>
              </div>

              <Link to="/lapor/tamu" className="block">
                <Button size="lg" variant="outline" className="w-full border-brand-primary text-brand-primary hover:bg-emerald-50">
                  Lapor sebagai Tamu (Tanpa Login)
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </CardContent>
          </Card>

          {/* Card 2: Lapor by Karyawan */}
          <Card className="border-2 border-brand-primary/30 bg-gradient-to-br from-white to-emerald-50/30 hover:border-brand-primary transition-all">
            <CardContent className="p-7 flex flex-col justify-between h-full space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-primary text-white">
                    <UserCheck className="h-6 w-6" />
                  </div>
                  <Badge variant="primary">Akun Karyawan GGF</Badge>
                </div>

                <div>
                  <h3 className="text-xl font-bold text-text-heading">
                    Lapor by Karyawan
                  </h3>
                  <p className="mt-1.5 text-sm text-text-muted leading-relaxed">
                    Untuk karyawan internal PT GGF menggunakan NIK / akun Genesys. Riwayat laporan otomatis tercatat pada akun Anda untuk pemantauan status Approval dan CAPA.
                  </p>
                </div>

                <ul className="space-y-2 text-xs text-text-heading">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-brand-primary shrink-0" />
                    Identitas pelapor &amp; NIK terisi otomatis dari profil karyawan
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-brand-primary shrink-0" />
                    Dapat memantau progres persetujuan K3 Rep secara real-time
                  </li>
                </ul>
              </div>

              <Link to={employeeReportTarget} className="block">
                <Button size="lg" className="w-full">
                  Lapor sebagai Karyawan
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Section: Download Aplikasi per Aktor */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Card className="bg-gradient-to-r from-brand-primary to-brand-hover text-white border-none">
          <CardContent className="p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <Badge className="bg-white/15 text-white border-white/25">
                Multi-Actor Application Hub
              </Badge>
              <h2 className="text-2xl font-bold">
                Download Aplikasi HSE Berdasarkan Peran Aktor
              </h2>
              <p className="text-sm text-emerald-100 leading-relaxed">
                Unduh aplikasi mobile maupun desktop khusus untuk masing-masing aktor: Pelapor (Karyawan), K3 Super, K3 Rep (PIC Area), Leader Departemen, dan Aktor CAPA (Eksekutor).
              </p>
            </div>
            <Link to="/download" className="shrink-0">
              <Button size="lg" className="bg-white text-brand-primary hover:bg-emerald-50">
                <Download className="h-4 w-4" />
                Buka Halaman Download
              </Button>
            </Link>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
