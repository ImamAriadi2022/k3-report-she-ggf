<?php

namespace Database\Seeders;

use App\Models\Capa;
use App\Models\Incident;
use Illuminate\Database\Seeder;

class CapaSeeder extends Seeder
{
    /**
     * Seed CAPA records and their audit logs (mirrors buildSeedCapas()).
     */
    public function run(): void
    {
        $dateKey = now()->format('Ymd');

        $incidentIds = Incident::query()->pluck('id', 'incident_code');

        $evidenceSvg = 'data:image/svg+xml;utf8,'.rawurlencode(
            '<svg xmlns="http://www.w3.org/2000/svg" width="640" height="380" viewBox="0 0 640 380">'
            .'<rect width="640" height="380" fill="#F1F5F9"/>'
            .'<rect x="40" y="40" width="560" height="300" rx="16" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="2"/>'
            .'<text x="320" y="150" font-family="Arial, sans-serif" font-size="20" font-weight="bold" fill="#111827">Bukti Tindak Lanjut CAPA</text>'
            .'<text x="320" y="185" font-family="Arial, sans-serif" font-size="14" fill="#475569">Dokumentasi perbaikan GGF HSE</text>'
            .'<rect x="230" y="215" width="180" height="34" rx="8" fill="#0D683F"/>'
            .'<text x="252" y="237" font-family="Arial, sans-serif" font-size="13" font-weight="bold" fill="#FFFFFF">VERIFIED PHOTO LOG</text>'
            .'</svg>'
        );

        $capas = [
            [
                'capa_code' => "CAPA/{$dateKey}/0001",
                'incident_code' => "INS/{$dateKey}/002",
                'description' => 'Penggantian cermin cembung blind-spot dan pengecatan ulang marka jalur forklift Gudang Blok C.',
                'due_date' => '2026-12-14',
                'department' => 'Gudang & Logistik',
                'priority' => 'HIGH',
                'status' => 'OPEN',
                'created_by' => 'Siti Rahmawati',
                'assignee_id' => null,
                'assignee_name' => null,
                'delegated_by' => null,
                'delegated_at' => null,
                'evidence_photo_url' => null,
                'evidence_file_name' => null,
                'evidence_notes' => null,
                'submitted_at' => null,
                'verified_by' => null,
                'verified_at' => null,
            ],
            [
                'capa_code' => "CAPA/{$dateKey}/0002",
                'incident_code' => "INS/{$dateKey}/003",
                'description' => 'Penggantian selang hidrolik Mesin Press #04 & pemasangan oil drip tray standar K3.',
                'due_date' => '2026-12-10',
                'department' => 'Engineering & Maintenance',
                'priority' => 'HIGH',
                'status' => 'DELEGATED',
                'created_by' => 'Hendra Wijaya',
                'assignee_id' => 'usr-aktor-01',
                'assignee_name' => 'Eko Kurniawan',
                'delegated_by' => 'Agus Prasetyo',
                'delegated_at' => '2026-12-06 08:15:00',
                'evidence_photo_url' => null,
                'evidence_file_name' => null,
                'evidence_notes' => null,
                'submitted_at' => null,
                'verified_by' => null,
                'verified_at' => null,
            ],
            [
                'capa_code' => "CAPA/{$dateKey}/0003",
                'incident_code' => "INS/{$dateKey}/003",
                'description' => 'Sosialisasi ulang SOP LOTO & penyediaan rambu lantai licin di Workshop Engineering.',
                'due_date' => '2026-12-12',
                'department' => 'Engineering & Maintenance',
                'priority' => 'MEDIUM',
                'status' => 'IN_PROGRESS',
                'created_by' => 'Hendra Wijaya',
                'assignee_id' => 'usr-aktor-01',
                'assignee_name' => 'Eko Kurniawan',
                'delegated_by' => 'Agus Prasetyo',
                'delegated_at' => '2026-12-06 08:20:00',
                'evidence_photo_url' => null,
                'evidence_file_name' => null,
                'evidence_notes' => null,
                'submitted_at' => null,
                'verified_by' => null,
                'verified_at' => null,
            ],
            [
                'capa_code' => "CAPA/{$dateKey}/0004",
                'incident_code' => "INS/{$dateKey}/002",
                'description' => 'Pemasangan safety guarding & sensor interlock pada Conveyor Line 3 Canning.',
                'due_date' => '2026-12-09',
                'department' => 'Produksi Canning',
                'priority' => 'HIGH',
                'status' => 'NEED_VERIFICATION',
                'created_by' => 'Siti Rahmawati',
                'assignee_id' => 'usr-aktor-01',
                'assignee_name' => 'Eko Kurniawan',
                'delegated_by' => 'Agus Prasetyo',
                'delegated_at' => '2026-12-05 10:00:00',
                'evidence_photo_url' => $evidenceSvg,
                'evidence_file_name' => 'guarding-conveyor-line3.jpg',
                'evidence_notes' => 'Safety cover baja 3mm dan sensor interlock telah terpasang serta diuji coba.',
                'submitted_at' => '2026-12-07 09:15:00',
                'verified_by' => null,
                'verified_at' => null,
            ],
            [
                'capa_code' => "CAPA/{$dateKey}/0005",
                'incident_code' => "INS/{$dateKey}/002",
                'description' => 'Kalibrasi alarm mundur (reverse buzzer) pada seluruh unit forklift Warehouse C.',
                'due_date' => '2026-12-08',
                'department' => 'Quality Control',
                'priority' => 'LOW',
                'status' => 'CLOSED',
                'created_by' => 'Siti Rahmawati',
                'assignee_id' => 'usr-aktor-03',
                'assignee_name' => 'Dimas Saputra',
                'delegated_by' => 'Agus Prasetyo',
                'delegated_at' => '2026-12-04 09:00:00',
                'evidence_photo_url' => $evidenceSvg,
                'evidence_file_name' => 'kalibrasi-buzzer-forklift.jpg',
                'evidence_notes' => 'Seluruh 6 unit forklift telah lulus uji desibel alarm mundur.',
                'submitted_at' => '2026-12-05 14:00:00',
                'verified_by' => 'Siti Rahmawati',
                'verified_at' => '2026-12-05 16:10:00',
            ],
        ];

        foreach ($capas as $data) {
            $data['incident_id'] = $incidentIds[$data['incident_code']] ?? null;

            Capa::query()->updateOrCreate(
                ['capa_code' => $data['capa_code']],
                $data
            );
        }

        $logs = [
            [
                'capa_code' => "CAPA/{$dateKey}/0001",
                'timestamp' => '2026-12-06 14:30:00',
                'actor_name' => 'Siti Rahmawati',
                'actor_role' => 'K3_REP',
                'action' => 'Membuat CAPA baru dari insiden',
                'from_status' => null,
                'to_status' => 'OPEN',
                'notes' => 'Prioritas tinggi untuk jalur forklift Warehouse C.',
            ],
            [
                'capa_code' => "CAPA/{$dateKey}/0002",
                'timestamp' => '2026-12-06 08:15:00',
                'actor_name' => 'Agus Prasetyo',
                'actor_role' => 'LEADER_DEPT',
                'action' => 'Mendelegasikan tugas ke Eko Kurniawan',
                'from_status' => 'OPEN',
                'to_status' => 'DELEGATED',
                'notes' => 'Mohon segera ganti selang hidrolik sebelum shift malam.',
            ],
            [
                'capa_code' => "CAPA/{$dateKey}/0003",
                'timestamp' => '2026-12-06 13:00:00',
                'actor_name' => 'Eko Kurniawan',
                'actor_role' => 'AKTOR_CAPA',
                'action' => 'Memulai pengerjaan tugas CAPA',
                'from_status' => 'DELEGATED',
                'to_status' => 'IN_PROGRESS',
                'notes' => 'Penyiapan rambu dan materi briefing LOTO.',
            ],
            [
                'capa_code' => "CAPA/{$dateKey}/0004",
                'timestamp' => '2026-12-07 09:15:00',
                'actor_name' => 'Eko Kurniawan',
                'actor_role' => 'AKTOR_CAPA',
                'action' => 'Mengunggah foto bukti tindak lanjut',
                'from_status' => 'IN_PROGRESS',
                'to_status' => 'NEED_VERIFICATION',
                'notes' => 'Safety cover baja 3mm dan sensor interlock telah terpasang.',
            ],
            [
                'capa_code' => "CAPA/{$dateKey}/0005",
                'timestamp' => '2026-12-05 16:10:00',
                'actor_name' => 'Siti Rahmawati',
                'actor_role' => 'K3_REP',
                'action' => 'Verifikasi foto bukti disetujui',
                'from_status' => 'NEED_VERIFICATION',
                'to_status' => 'CLOSED',
                'notes' => 'Pekerjaan sesuai standar K3 GGF.',
            ],
        ];

        foreach ($logs as $log) {
            $capa = Capa::query()->where('capa_code', $log['capa_code'])->first();

            if (! $capa) {
                continue;
            }

            $log['capa_id'] = $capa->id;
            $log['capa_code'] = $capa->capa_code;

            $capa->logs()->updateOrCreate(
                ['timestamp' => $log['timestamp'], 'action' => $log['action']],
                $log
            );
        }
    }
}
