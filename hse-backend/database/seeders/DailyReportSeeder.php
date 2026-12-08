<?php

namespace Database\Seeders;

use App\Models\DailyReport;
use Illuminate\Database\Seeder;

class DailyReportSeeder extends Seeder
{
    /**
     * Seed a daily report and its tasks (mirrors buildInitialSeed()).
     */
    public function run(): void
    {
        $reportDate = '2026-12-07';
        $dateKey = '20261207';

        $report = DailyReport::query()->updateOrCreate(
            ['report_code' => "DR/{$dateKey}/001"],
            [
                'report_date' => $reportDate,
                'author_name' => 'Imam Ariadi',
                'author_nik' => 'DEV-HSE',
                'department' => 'Software Engineer',
                'shift' => 'Non-Shift (08:00 - 17:00)',
                'summary' => 'Pengembangan prototipe frontend Sistem HSE Terintegrasi Portal GGF Genesys (Fase 1–3), penambahan alur Landing Page & Lapor Tamu, dukungan Multi-Area K3 Rep, perbaikan konfigurasi Vercel, serta audit UX copywriting.',
                'issues' => 'Kendala cloning repository GitHub pada Vercel (izin GitHub App / token koneksi) saat proses deployment awal.',
                'next_day_plan' => 'Finalisasi deployment produksi Vercel, review alur end-to-end bersama tim HSE, dan persiapan integrasi REST API backend.',
            ]
        );

        $report->tasks()->delete();

        $tasks = [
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
        ];

        foreach ($tasks as $index => $task) {
            $report->tasks()->create($task + ['sort_order' => $index]);
        }
    }
}
