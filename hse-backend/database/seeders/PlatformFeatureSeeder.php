<?php

namespace Database\Seeders;

use App\Models\PlatformFeature;
use Illuminate\Database\Seeder;

class PlatformFeatureSeeder extends Seeder
{
    /**
     * Seed default Website and Mobile features for the /download page.
     */
    public function run(): void
    {
        if (PlatformFeature::query()->exists()) {
            return;
        }

        $features = [
            // Website Features (Bilah Kiri)
            [
                'platform' => 'WEB',
                'title' => 'Dashboard Analitik & Statistik CAPA',
                'description' => 'Visualisasi grafik status CAPA per departemen dan riwayat aktivitas secara real-time.',
                'category' => 'Analitik',
                'sort_order' => 1,
                'is_active' => true,
            ],
            [
                'platform' => 'WEB',
                'title' => 'Monitoring Board CAPA 5 Tahap',
                'description' => 'Kelola alur Open, Delegated, In Progress, Need Verification hingga Closed dalam satu papan.',
                'category' => 'CAPA',
                'sort_order' => 2,
                'is_active' => true,
            ],
            [
                'platform' => 'WEB',
                'title' => 'Master Area & Pemetaan K3 Rep',
                'description' => 'Pengaturan area pabrik dan penugasan PIC K3 Rep multi-area yang tersinkron ke form pelaporan.',
                'category' => 'Administrasi',
                'sort_order' => 3,
                'is_active' => true,
            ],
            [
                'platform' => 'WEB',
                'title' => 'Verifikasi Dokumen Korban & Persetujuan K3',
                'description' => 'Validasi penyebab insiden, integrasi data karyawan HR, dan penerbitan CAPA langsung.',
                'category' => 'Insiden',
                'sort_order' => 4,
                'is_active' => true,
            ],

            // Mobile Features (Bilah Kanan)
            [
                'platform' => 'MOBILE',
                'title' => 'Lapor Insiden Cepat dari Lapangan',
                'description' => 'Pelaporan insiden korban maupun unit langsung dari area pabrik atau kebun.',
                'category' => 'Insiden',
                'sort_order' => 1,
                'is_active' => true,
            ],
            [
                'platform' => 'MOBILE',
                'title' => 'Checklist Inspeksi & Temuan Rutin',
                'description' => 'Isi checklist Safety Patrol, APAR & Hydrant, serta Audit 5R secara praktis di lokasi.',
                'category' => 'Inspeksi',
                'sort_order' => 2,
                'is_active' => true,
            ],
            [
                'platform' => 'MOBILE',
                'title' => 'Unggah Foto Bukti Tindak Lanjut CAPA',
                'description' => 'Eksekutor dapat mengambil dan mengirim foto bukti perbaikan langsung dari kamera ponsel.',
                'category' => 'Eksekusi',
                'sort_order' => 3,
                'is_active' => true,
            ],
            [
                'platform' => 'MOBILE',
                'title' => 'Notifikasi Tugas & Tenggat Real-Time',
                'description' => 'Pengingat instan saat tugas CAPA didelegasikan atau membutuhkan revisi dari K3 Rep.',
                'category' => 'Notifikasi',
                'sort_order' => 4,
                'is_active' => true,
            ],
        ];

        foreach ($features as $feature) {
            PlatformFeature::query()->create($feature);
        }
    }
}
