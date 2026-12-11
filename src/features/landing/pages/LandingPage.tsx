import { Link } from 'react-router-dom';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  Laptop,
  Monitor,
  ShieldCheck,
  Smartphone,
  UserCheck,
} from 'lucide-react';
import { Button } from '@/components/ui';
import { hasPermission } from '@/lib/rbac';
import { useAppStore } from '@/stores/useAppStore';

const chartBars = ['h-8', 'h-12', 'h-9', 'h-16', 'h-11', 'h-[4.5rem]', 'h-14'];

function ProductPreview() {
  return (
    <div className="relative w-full py-4 sm:py-5 lg:py-6">
      <div className="pointer-events-none absolute inset-0 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(16,185,129,0.18),transparent_68%)] blur-2xl" />

      <div className="relative rounded-[1.65rem] border border-slate-200/80 bg-white/90 p-2.5 shadow-[0_32px_90px_-38px_rgba(15,23,42,0.4)] backdrop-blur-xl sm:p-3.5">
        <div className="flex h-9 items-center gap-1.5 rounded-t-xl border-b border-slate-100 bg-slate-50/90 px-3">
          <span className="h-2 w-2 rounded-full bg-rose-300" />
          <span className="h-2 w-2 rounded-full bg-amber-300" />
          <span className="h-2 w-2 rounded-full bg-emerald-400" />
          <div className="ml-3 flex h-5 min-w-0 flex-1 items-center rounded-md border border-slate-200/80 bg-white px-2 text-[9px] text-slate-400">
            portal.ggf.co.id / hse / overview
          </div>
          <div className="ml-1 h-1.5 w-1.5 rounded-full bg-emerald-500" />
        </div>

        <div className="rounded-b-xl bg-[#F7FAF8] p-3.5 sm:p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[9px] font-semibold uppercase tracking-[0.16em] text-emerald-800/60">
                Operational Command
              </p>
              <h2 className="mt-1 text-sm font-bold tracking-tight text-slate-900 sm:text-base">
                HSE Overview
              </h2>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-100 bg-white px-2.5 py-1 text-[9px] font-semibold text-emerald-800 shadow-sm">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              LIVE MONITORING
            </span>
          </div>

          <div className="mt-4 grid grid-cols-3 gap-2 sm:gap-3">
            {[
              { label: 'Insiden', value: '08', note: 'Bulan ini' },
              { label: 'CAPA Aktif', value: '12', note: '4 area' },
              { label: 'Terverifikasi', value: '94%', note: 'Kepatuhan' },
            ].map((metric) => (
              <div
                key={metric.label}
                className="rounded-xl border border-slate-200/80 bg-white p-2.5 shadow-sm sm:p-3"
              >
                <p className="text-[9px] font-medium text-slate-500 sm:text-[10px]">
                  {metric.label}
                </p>
                <p className="mt-1 text-base font-bold tracking-tight text-slate-900 sm:text-lg">
                  {metric.value}
                </p>
                <p className="mt-0.5 text-[8px] text-slate-400 sm:text-[9px]">
                  {metric.note}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-3 grid grid-cols-5 gap-3">
            <div className="col-span-5 rounded-xl border border-slate-200/80 bg-white p-3 shadow-sm sm:col-span-3 sm:p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-semibold text-slate-800">
                    Tren Insiden &amp; CAPA
                  </p>
                  <p className="mt-0.5 text-[8px] text-slate-400">
                    Aktivitas operasional mingguan
                  </p>
                </div>
                <span className="rounded-md bg-emerald-50 px-1.5 py-1 text-[8px] font-semibold text-emerald-700">
                  7 hari
                </span>
              </div>
              <div className="relative mt-3 flex h-[6.5rem] items-end justify-around gap-2 overflow-hidden border-b border-slate-100 px-2">
                <div className="pointer-events-none absolute inset-x-0 top-0 flex h-full flex-col justify-between">
                  <span className="border-t border-dashed border-slate-100" />
                  <span className="border-t border-dashed border-slate-100" />
                  <span className="border-t border-dashed border-slate-100" />
                </div>
                {chartBars.map((height, index) => (
                  <div
                    key={index}
                    className={`${height} relative z-10 w-full max-w-5 rounded-t-md bg-gradient-to-t from-emerald-700 to-emerald-400 opacity-90`}
                  />
                ))}
              </div>
              <div className="mt-1.5 flex justify-between px-1 text-[8px] text-slate-400">
                <span>Sen</span>
                <span>Sel</span>
                <span>Rab</span>
                <span>Kam</span>
                <span>Jum</span>
                <span>Sab</span>
                <span>Min</span>
              </div>
            </div>

            <div className="col-span-5 grid grid-cols-2 gap-2 sm:col-span-2 sm:grid-cols-1">
              <div className="rounded-xl border border-amber-100 bg-white p-3 shadow-sm">
                <div className="flex items-center justify-between gap-1">
                  <span className="text-[9px] font-semibold text-slate-500">
                    CAPA-2026-041
                  </span>
                  <span className="rounded-full bg-amber-50 px-1.5 py-0.5 text-[7px] font-bold tracking-wide text-amber-700">
                    IN PROGRESS
                  </span>
                </div>
                <p className="mt-2 text-[9px] font-semibold leading-relaxed text-slate-800">
                  Pengamanan area conveyor
                </p>
                <div className="mt-2 h-1 rounded-full bg-slate-100">
                  <div className="h-1 w-2/3 rounded-full bg-amber-400" />
                </div>
              </div>
              <div className="rounded-xl border border-emerald-100 bg-white p-3 shadow-sm">
                <div className="flex items-center justify-between gap-1">
                  <span className="text-[9px] font-semibold text-slate-500">
                    CAPA-2026-038
                  </span>
                  <span className="rounded-full bg-emerald-50 px-1.5 py-0.5 text-[7px] font-bold tracking-wide text-emerald-700">
                    VERIFIED
                  </span>
                </div>
                <p className="mt-2 text-[9px] font-semibold leading-relaxed text-slate-800">
                  Inspeksi APD area produksi
                </p>
                <div className="mt-2 flex items-center gap-1 text-[8px] font-medium text-emerald-700">
                  <CheckCircle2 className="h-3 w-3" />
                  Bukti foto disetujui
                </div>
              </div>
            </div>
          </div>

          <div className="mt-3 flex items-center justify-between rounded-lg border border-slate-200/80 bg-white/80 px-3 py-2 text-[8px] text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              Sinkronisasi data absensi aktif
            </span>
            <span>Terakhir diperbarui: baru saja</span>
          </div>
        </div>
      </div>

      <div className="absolute -bottom-1 left-0 z-20 flex max-w-[calc(100%-1rem)] items-center gap-3 rounded-2xl border border-slate-100 bg-white/95 px-3.5 py-3 shadow-xl backdrop-blur sm:-left-3 sm:bottom-0 sm:px-4">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-800">
          <ClipboardCheck className="h-4 w-4" />
        </div>
        <div className="min-w-0">
          <p className="truncate text-[10px] font-bold text-slate-900 sm:text-xs">
            INS/20261208/001
          </p>
          <p className="mt-0.5 truncate text-[9px] text-slate-500 sm:text-[10px]">
            Laporan Diterima K3 Rep
          </p>
        </div>
        <span className="ml-1 h-2 w-2 shrink-0 rounded-full bg-emerald-500" />
      </div>
    </div>
  );
}

function DownloadDevices() {
  return (
    <div className="relative mx-auto h-[310px] w-full max-w-[500px] overflow-hidden sm:h-[340px] lg:h-[360px]">
      <div className="absolute -right-8 -top-20 h-72 w-72 rounded-full bg-emerald-400/20 blur-3xl" />
      <div className="absolute bottom-[-7rem] left-6 h-64 w-64 rounded-full bg-lime-300/10 blur-3xl" />

      <div className="absolute bottom-[-3.5rem] left-[12%] z-10 w-[164px] rotate-[-5deg] rounded-[2rem] border-[5px] border-slate-900 bg-slate-950 p-1.5 shadow-[0_30px_60px_-20px_rgba(0,0,0,0.6)] sm:left-[16%] sm:w-[184px]">
        <div className="relative h-[260px] overflow-hidden rounded-[1.5rem] bg-[#F7FAF8] px-3 pt-7 sm:h-[290px]">
          <div className="absolute left-1/2 top-2 h-1.5 w-12 -translate-x-1/2 rounded-full bg-slate-900" />
          <div className="flex items-center justify-between">
            <span className="text-[8px] font-extrabold tracking-tight text-emerald-900">
              GGF HSE
            </span>
            <span className="h-5 w-5 rounded-full bg-emerald-100" />
          </div>
          <div className="mt-4 rounded-xl bg-gradient-to-br from-emerald-800 to-emerald-600 p-3 text-white">
            <p className="text-[7px] uppercase tracking-wider text-emerald-100">
              Selamat Datang
            </p>
            <p className="mt-1 text-[10px] font-bold">Portal Operasional</p>
            <div className="mt-3 flex gap-1">
              <span className="h-1.5 w-1.5 rounded-full bg-white/90" />
              <span className="h-1.5 w-1.5 rounded-full bg-white/50" />
              <span className="h-1.5 w-1.5 rounded-full bg-white/30" />
            </div>
          </div>
          <p className="mt-3 text-[8px] font-bold text-slate-700">Akses cepat</p>
          <div className="mt-2 grid grid-cols-2 gap-2">
            {[
              { icon: AlertTriangle, label: 'Lapor Insiden' },
              { icon: Activity, label: 'Tugas Saya' },
            ].map(({ icon: Icon, label }) => (
              <div
                key={label}
                className="rounded-lg border border-slate-100 bg-white p-2 shadow-sm"
              >
                <Icon className="h-3 w-3 text-emerald-700" />
                <p className="mt-2 text-[7px] font-semibold text-slate-700">
                  {label}
                </p>
              </div>
            ))}
          </div>
          <div className="mt-2 rounded-lg border border-slate-100 bg-white p-2 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-[7px] font-semibold text-slate-700">
                Laporan terbaru
              </span>
              <span className="text-[6px] text-emerald-700">Lihat semua</span>
            </div>
            <div className="mt-2 flex items-center gap-2">
              <span className="h-5 w-5 rounded-md bg-amber-50" />
              <div className="space-y-1">
                <span className="block h-1 w-16 rounded bg-slate-200" />
                <span className="block h-1 w-10 rounded bg-slate-100" />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="absolute bottom-12 right-[5%] z-20 w-40 rounded-2xl border border-white/15 bg-white/10 p-3.5 shadow-xl backdrop-blur-md sm:right-[8%] sm:w-48">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-300/15 text-emerald-200">
            <ShieldCheck className="h-4 w-4" />
          </span>
          <div>
            <p className="text-[9px] font-medium text-emerald-100">Role aplikasi</p>
            <p className="text-xs font-bold text-white">K3 Rep</p>
          </div>
        </div>
        <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-2.5 text-[8px]">
          <span className="text-emerald-100/80">Area dikelola</span>
          <span className="font-semibold text-white">03 Area</span>
        </div>
      </div>

      <div className="absolute right-[3%] top-12 z-20 w-40 rounded-2xl border border-white/15 bg-slate-900/90 p-3.5 shadow-xl backdrop-blur sm:right-[1%] sm:top-8 sm:w-48">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-300/15 text-amber-200">
            <CheckCircle2 className="h-4 w-4" />
          </span>
          <div>
            <p className="text-[9px] font-medium text-slate-400">Tugas CAPA</p>
            <p className="text-xs font-bold text-white">Eksekutor</p>
          </div>
        </div>
        <div className="mt-3 h-1.5 rounded-full bg-white/10">
          <div className="h-1.5 w-3/4 rounded-full bg-emerald-400" />
        </div>
        <p className="mt-1.5 text-[8px] text-slate-400">3 dari 4 tugas selesai</p>
      </div>
    </div>
  );
}

export function LandingPage() {
  const isAuthenticated = useAppStore((s) => s.isAuthenticated);
  const activeRole = useAppStore((s) => s.activeRole);

  const employeeReportTarget =
    isAuthenticated && hasPermission(activeRole, 'CREATE_INCIDENT')
      ? '/incident/create'
      : '/login?redirect=/incident/create&mode=karyawan';

  return (
    <div className="space-y-20 pb-16">
      <section className="relative isolate overflow-hidden border-b border-slate-200/70 bg-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-40 [background-image:radial-gradient(circle,#94a3b8_0.7px,transparent_0.8px)] [background-size:22px_22px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-40 top-0 h-[38rem] w-[38rem] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(16,185,129,0.16),transparent_66%)]"
        />

        <div className="relative mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-8 px-4 py-10 sm:px-6 sm:py-12 lg:min-h-[calc(100svh-66px)] lg:grid-cols-12 lg:gap-5 lg:px-8 lg:py-2">
          <div className="relative z-10 space-y-5 lg:col-span-5 lg:space-y-4">
            <div className="inline-flex max-w-full items-center gap-2.5 rounded-full border border-emerald-200/80 bg-white/85 px-3.5 py-2 text-[10px] font-semibold tracking-wide text-emerald-950 shadow-sm backdrop-blur sm:text-xs">
              <span className="relative flex h-2.5 w-2.5 shrink-0">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-600" />
              </span>
              <span className="truncate">
                Portal HSE Operasional <span className="text-emerald-700/50">•</span>{' '}
                PT Great Giant Foods
              </span>
            </div>

            <div className="space-y-4">
              <h1 className="max-w-2xl text-[2.55rem] font-extrabold leading-[1.04] tracking-tight text-slate-950 sm:text-5xl lg:text-[3.25rem]">
                Kendalikan Risiko.
                <br />
                <span className="bg-gradient-to-r from-[#0B663A] via-emerald-700 to-emerald-500 bg-clip-text text-transparent">
                  Lindungi Setiap
                  <br className="hidden sm:block" /> Operasi.
                </span>
              </h1>
              <p className="max-w-xl text-sm leading-7 text-slate-600 sm:text-base">
                Satu portal operasional untuk pelaporan insiden, inspeksi, dan
                tindak lanjut CAPA—terhubung dalam alur kerja HSE GGF yang
                terukur dan transparan.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <a href="#pilih-jalur-lapor">
                <Button
                  size="lg"
                  className="w-full rounded-xl bg-[#0B663A] px-6 shadow-lg shadow-emerald-900/20 hover:bg-[#064E3B] sm:w-auto"
                >
                  <AlertTriangle className="h-4 w-4" />
                  Buat Laporan
                  <ArrowRight className="ml-1 h-4 w-4" />
                </Button>
              </a>
              <Link to="/login">
                <Button
                  size="lg"
                  variant="outline"
                  className="w-full rounded-xl border-slate-300 bg-white/85 px-6 text-slate-800 hover:border-emerald-700/30 hover:bg-emerald-50/70 sm:w-auto"
                >
                  <ShieldCheck className="h-4 w-4 text-emerald-800" />
                  Masuk ke SHE
                </Button>
              </Link>
            </div>

            <div className="grid max-w-xl grid-cols-3 divide-x divide-slate-200 border-t border-slate-200/80 pt-5">
              {[
                'Zero Accident Focus',
                'Auto-Register INS & CAPA',
                'Data terintegrasi',
              ].map((metric) => (
                <p
                  key={metric}
                  className="px-2 text-[9px] font-semibold leading-relaxed text-slate-600 first:pl-0 last:pr-0 sm:px-4 sm:text-[10px]"
                >
                  {metric}
                </p>
              ))}
            </div>
          </div>

          <div className="relative lg:col-span-7">
            <ProductPreview />
          </div>
        </div>
      </section>

      <section
        id="pilih-jalur-lapor"
        className="mx-auto max-w-7xl scroll-mt-24 space-y-8 px-4 sm:px-6 lg:px-8"
      >
        <div className="max-w-2xl">
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-emerald-800">
            Satu alur. Tanggung jawab bersama.
          </p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
            Pilih Jalur Pelaporan
          </h2>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            Akses pelaporan yang tepat untuk karyawan, mitra, dan pengunjung
            operasional PT Great Giant Foods.
          </p>
        </div>

        <div className="grid grid-cols-12 gap-5 sm:gap-6">
          <article className="group relative col-span-12 overflow-hidden rounded-3xl bg-gradient-to-br from-[#064E3B] to-[#0B663A] p-6 text-white shadow-xl shadow-emerald-950/10 sm:p-8 lg:col-span-7">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full border border-white/10"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-8 -top-12 h-48 w-48 rounded-full border border-white/10"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-[0.08] [background-image:linear-gradient(to_right,#fff_1px,transparent_1px),linear-gradient(to_bottom,#fff_1px,transparent_1px)] [background-size:28px_28px]"
            />
            <div className="relative flex min-h-[260px] flex-col justify-between gap-9">
              <div>
                <div className="flex items-center justify-between gap-4">
                  <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-white/15 bg-white/10">
                    <UserCheck className="h-5 w-5" />
                  </span>
                  <span className="rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-emerald-50">
                    Akses Karyawan
                  </span>
                </div>
                <h3 className="mt-6 text-xl font-bold tracking-tight sm:text-2xl">
                  Lapor sebagai Karyawan
                </h3>
                <p className="mt-2 max-w-lg text-sm leading-6 text-emerald-50/80">
                  Laporkan insiden melalui akun internal, pantau persetujuan K3,
                  dan ikuti progres tindak lanjut CAPA dalam satu alur.
                </p>
              </div>
              <Link to={employeeReportTarget} className="w-fit">
                <Button
                  size="lg"
                  className="rounded-xl bg-white px-5 text-emerald-950 shadow-lg shadow-black/10 hover:bg-emerald-50"
                >
                  Lapor sebagai Karyawan
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          </article>

          <article className="relative col-span-12 overflow-hidden rounded-3xl border border-slate-200 border-t-4 border-t-amber-500 bg-white p-6 shadow-sm transition-shadow hover:shadow-lg sm:p-8 lg:col-span-5">
            <div className="flex min-h-[260px] flex-col justify-between gap-8">
              <div>
                <div className="flex items-center justify-between gap-4">
                  <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 text-amber-700">
                    <AlertTriangle className="h-5 w-5" />
                  </span>
                  <span className="rounded-full border border-amber-200 bg-amber-50 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-amber-800">
                    Tanpa Login
                  </span>
                </div>
                <h3 className="mt-6 text-xl font-bold tracking-tight text-slate-950 sm:text-2xl">
                  Lapor sebagai Tamu / Kontraktor
                </h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  Jalur praktis bagi vendor, mitra kerja, dan pengunjung untuk
                  menyampaikan kejadian di area GGF tanpa akun karyawan.
                </p>
              </div>
              <Link to="/lapor/tamu" className="w-fit">
                <Button
                  size="lg"
                  variant="outline"
                  className="rounded-xl border-slate-300 px-5 text-slate-800 hover:border-amber-300 hover:bg-amber-50"
                >
                  Lapor sebagai Tamu
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          </article>

          <article className="col-span-12 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
            <div className="flex flex-col justify-between gap-2 border-b border-slate-100 pb-5 sm:flex-row sm:items-end">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-emerald-800">
                  Closed-loop response
                </p>
                <h3 className="mt-1.5 text-lg font-bold tracking-tight text-slate-950">
                  Alur Penanganan Terpadu
                </h3>
              </div>
              <p className="text-xs text-slate-500">
                Dari laporan hingga tindakan terverifikasi
              </p>
            </div>
            <div className="grid gap-3 pt-5 sm:grid-cols-4 sm:gap-0">
              {[
                'Lapor Insiden',
                'Approval K3 Rep',
                'Delegasi CAPA',
                'Verifikasi Foto',
              ].map((step, index, steps) => (
                <div
                  key={step}
                  className="flex items-center gap-3 sm:justify-between sm:px-3 first:pl-0 last:pr-0"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-emerald-100 bg-emerald-50 text-xs font-extrabold text-emerald-800">
                      0{index + 1}
                    </span>
                    <span className="text-xs font-semibold text-slate-800 sm:text-[11px] lg:text-xs">
                      {step}
                    </span>
                  </div>
                  {index < steps.length - 1 && (
                    <ArrowRight className="h-4 w-4 shrink-0 text-emerald-700/50 sm:mr-1" />
                  )}
                </div>
              ))}
            </div>
          </article>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="relative isolate overflow-hidden rounded-3xl bg-[#052E16]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-16 -top-40 h-[28rem] w-[28rem] rounded-full bg-emerald-400/15 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-48 left-1/3 h-[26rem] w-[26rem] rounded-full bg-lime-300/10 blur-3xl"
          />
          <div className="relative grid grid-cols-1 items-center gap-8 px-6 pt-8 sm:px-9 sm:pt-10 lg:grid-cols-2 lg:gap-4 lg:pl-12 lg:pt-11">
            <div className="relative z-30 max-w-xl space-y-5 pb-3 lg:pb-10">
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200/15 bg-white/5 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-emerald-100">
                <Smartphone className="h-3.5 w-3.5" />
                HSE, wherever work happens
              </div>
              <div>
                <h2 className="text-2xl font-bold leading-tight tracking-tight text-white sm:text-3xl">
                  Satu ekosistem.
                  <br />
                  Setiap peran terhubung.
                </h2>
                <p className="mt-3 max-w-lg text-sm leading-6 text-emerald-100/75">
                  Akses perangkat dan paket aplikasi yang dirancang untuk alur
                  kerja Employee, K3 Rep, Leader Dept, dan Eksekutor.
                </p>
              </div>
              <Link to="/download" className="inline-flex">
                <Button
                  size="lg"
                  className="rounded-xl bg-white px-5 text-emerald-950 shadow-lg shadow-black/10 hover:bg-emerald-50"
                >
                  Lihat Semua Paket Aplikasi
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <div className="flex flex-wrap gap-2 pt-1">
                {[
                  { label: 'Android APK', icon: Smartphone },
                  { label: 'iOS', icon: Smartphone },
                  { label: 'Windows', icon: Monitor },
                  { label: 'macOS', icon: Laptop },
                ].map(({ label, icon: Icon }) => (
                  <span
                    key={label}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 text-[10px] font-medium text-emerald-50/85"
                  >
                    <Icon className="h-3 w-3" />
                    {label}
                  </span>
                ))}
              </div>
            </div>

            <div className="relative -mx-4 sm:mx-0">
              <DownloadDevices />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
