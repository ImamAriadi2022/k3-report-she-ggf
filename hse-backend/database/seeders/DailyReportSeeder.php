<?php

namespace Database\Seeders;

use App\Models\DailyReport;
use Illuminate\Database\Seeder;

class DailyReportSeeder extends Seeder
{
    /**
     * Seed the developer daily reports.
     *
     * Legacy reports keep their hourly task breakdown. New reports use the
     * three-section format: Achievement, Kendala, and Yang dikerjakan hari ini.
     */
    public function run(): void
    {
        $this->seedLegacyReport('2026-12-07', [
            'author_name' => 'Imam Ariadi',
            'author_nik' => 'DEV-HSE',
            'department' => 'Software Engineer',
            'shift' => 'Non-Shift (08:00 - 17:00)',
            'summary' => 'Pengembangan prototipe frontend Sistem HSE Terintegrasi Portal GGF Genesys (Fase 1–3), penambahan alur Landing Page & Lapor Tamu, dukungan Multi-Area K3 Rep, perbaikan konfigurasi Vercel, serta audit UX copywriting.',
            'issues' => 'Kendala cloning repository GitHub pada Vercel (izin GitHub App / token koneksi) saat proses deployment awal.',
            'next_day_plan' => 'Finalisasi deployment produksi Vercel, review alur end-to-end bersama tim HSE, dan persiapan integrasi REST API backend.',
        ], [
            [
                'time_slot' => '13:10 - 13:35',
                'activity' => 'Setup proyek Vite + React + TypeScript + Tailwind CSS, design tokens GGF Genesys (#0D683F), komponen UI murni, RBAC 5 peran, Auth split-screen, dan Role Switcher.',
                'location' => 'Workspace GGF Genesys',
                'status' => 'SELESAI',
            ],
            [
                'time_slot' => '13:35 - 14:00',
                'activity' => 'Implementasi modul Master Area & K3 Rep, placeholder Laporan Inspeksi, Incident Management (Dynamic Form Korban/Unit, Approval K3, Dokumen HR Korban), dan modul CAPA (Dashboard Recharts, Board Kanban 5 status, Tugas Eksekutor + Upload Foto Bukti, dan Riwayat Aktivitas).',
                'location' => 'Workspace GGF Genesys',
                'status' => 'SELESAI',
            ],
            [
                'time_slot' => '14:00 - 14:20',
                'activity' => 'Perbaikan konfigurasi tsconfig.json (hapus baseUrl deprecated) dan penambahan Landing Page, alur Lapor Tamu tanpa login (/lapor/tamu), serta halaman Unduh Aplikasi per peran (/download).',
                'location' => 'Workspace GGF Genesys',
                'status' => 'SELESAI',
            ],
            [
                'time_slot' => '14:20 - 14:45',
                'activity' => 'Penyiapan deployment Vercel (vercel.json SPA rewrite, pembersihan cache tsconfig.tsbuildinfo, update vite.config.ts ESM) serta penambahan folder public/images/, favicon.svg, dan src/assets/.',
                'location' => 'Repository & Vercel',
                'status' => 'SELESAI',
            ],
            [
                'time_slot' => '15:15 - 15:35',
                'activity' => 'Perbaikan layout full-width Data Korban pada detail insiden, pembaruan Master Area agar 1 K3 Rep dapat mengelola minimal 1 atau lebih area pabrik, dan audit menyeluruh UX copywriting di seluruh UI.',
                'location' => 'Workspace GGF Genesys',
                'status' => 'SELESAI',
            ],
        ]);

        $this->seedLegacyReport('2026-12-08', [
            'author_name' => 'Imam Ariadi',
            'author_nik' => 'DEV-HSE',
            'department' => 'Software Engineer',
            'shift' => 'Non-Shift (08:00 - 17:00)',
            'summary' => 'Melanjutkan pengembangan portal HSE melalui penyelesaian modul dan integrasi REST API Laravel dengan frontend. Menyegarkan tampilan portal, mengoptimalkan aset logo, serta menyempurnakan halaman publik (Landing Page, Lapor Tamu, dan Unduh Aplikasi).',
            'issues' => '-',
            'next_day_plan' => 'Melakukan pengujian end-to-end pada integrasi REST API dan hasil redesain, menindaklanjuti temuan, serta memvalidasi kesiapan deployment.',
        ], [
            [
                'time_slot' => '08:50 - 09:32',
                'activity' => 'Membuat fitur Laporan Harian beserta skill pendukung, kemudian memisahkan menu CAPA dan Insiden pada dashboard Admin HSE.',
                'location' => 'Dept Digital Inovation GGP',
                'status' => 'SELESAI',
            ],
            [
                'time_slot' => '09:32 - 10:20',
                'activity' => 'Menyiapkan backend Laravel dan modul inspeksi, memperbaiki dashboard eksekutor CAPA, menambahkan alur penugasan oleh leader departemen, serta menetapkan dashboard sebagai route default seluruh role.',
                'location' => 'Dept Digital Inovation GGP',
                'status' => 'SELESAI',
            ],
            [
                'time_slot' => '10:49 - 11:52',
                'activity' => 'Memperbarui konfigurasi environment dan skema database HSE, membuat REST API untuk modul utama, lalu mengintegrasikan API tersebut ke frontend.',
                'location' => 'Dept Digital Inovation GGP',
                'status' => 'SELESAI',
            ],
            [
                'time_slot' => '14:18 - 14:37',
                'activity' => 'Mendesain ulang tampilan portal dan logo, kemudian mengonversi aset logo dari PNG ke WebP.',
                'location' => 'Dept Digital Inovation GGP',
                'status' => 'SELESAI',
            ],
            [
                'time_slot' => '15:03 - 15:20',
                'activity' => 'Memperbarui layout Landing Page, menyempurnakan form Lapor Tamu, dan merapikan halaman Unduh Aplikasi agar konsisten dengan tema baru.',
                'location' => 'Dept Digital Inovation GGP',
                'status' => 'SELESAI',
            ],
        ]);

        $this->seedSectionedReport('2026-12-09', [
            'author_name' => 'Imam Ariadi',
            'author_nik' => 'DEV-HSE',
            'department' => 'Software Engineer',
            'shift' => 'Non-Shift (08:00 - 17:00)',
            'summary' => implode("\n", [
                '• Portal HSE terintegrasi frontend React + REST API Laravel berjalan dengan autentikasi dan otorisasi peran.',
                '• Dashboard Insiden live menampilkan KPI, tren, ranking area/departemen, command center, dan filter analitik.',
                '• Peta hotspot Leaflet aktif dengan polygon area, warna severity, ketebalan frekuensi, popup insiden, legenda, dan layer toggle.',
                '• Master Area, koordinat area, alur pelaporan insiden, CAPA, inspeksi, dan daily report tersedia di portal.',
            ]),
            'issues' => implode("\n", [
                '• Dashboard perlu mendeteksi lokasi pengguna secara otomatis.',
                '• Area pada peta tidak perlu ditampilkan; insiden cukup muncul sebagai titik.',
                '• Peta kecelakaan perlu dipindahkan ke posisi paling atas halaman.',
                '• Kartu grafik perlu diperkecil dan disusun tiga per baris, bukan dua.',
                '• Tombol Lapor Insiden dihapus dan diganti informasi waktu saat ini serta API cuaca.',
                '• Perlu referensi UX dari Tokopedia SOPE atau aplikasi HSE sejenis.',
            ]),
            'next_day_plan' => implode("\n", [
                '• Implementasi peta hotspot Leaflet berbasis API: polygon area, severity, frekuensi, popup daftar insiden, legenda, layer toggle, dan fly-to area.',
                '• Finalisasi Dashboard Insiden: KPI, tren, ranking, command center, filter terpadu, dan tautan daftar insiden per area.',
                '• Menambahkan CRUD koordinat area khusus DEVELOPER serta akses baca untuk K3_SUPER dan K3_REP.',
                '• Memperbaiki popup polygon bertumpuk dan menambahkan peta lokasi pada detail insiden.',
                '• Memperbarui role/akses, sidebar bertingkat, laporan insiden mandiri karyawan, dan cache-first background sync.',
                '• Memperbarui data seeder demo agar dashboard menampilkan data analitik yang lengkap.',
            ]),
        ]);
    }

    /**
     * @param  array<string, mixed>  $attributes
     * @param  array<int, array<string, string>>  $tasks
     */
    private function seedLegacyReport(string $reportDate, array $attributes, array $tasks): void
    {
        $dateKey = str_replace('-', '', $reportDate);

        $report = DailyReport::query()->firstOrCreate(
            ['report_code' => "DR/{$dateKey}/001"],
            $attributes + [
                'report_date' => $reportDate,
                'report_format' => 'legacy',
            ]
        );

        // Laporan tanggal lain yang sudah ada tidak boleh diubah.
        if (! $report->wasRecentlyCreated) {
            return;
        }

        foreach ($tasks as $index => $task) {
            $report->tasks()->create($task + ['sort_order' => $index]);
        }
    }

    /**
     * @param  array<string, mixed>  $attributes
     */
    private function seedSectionedReport(string $reportDate, array $attributes): void
    {
        $dateKey = str_replace('-', '', $reportDate);

        $report = DailyReport::query()->updateOrCreate(
            ['report_code' => "DR/{$dateKey}/001"],
            $attributes + [
                'report_date' => $reportDate,
                'report_format' => 'sections',
            ]
        );

        // Format ringkasan tidak memakai rincian aktivitas per jam.
        $report->tasks()->delete();
    }
}
