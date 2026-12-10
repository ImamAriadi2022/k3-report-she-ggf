<?php

namespace Database\Seeders;

use App\Models\Incident;
use App\Models\MasterArea;
use Illuminate\Database\Seeder;
use RuntimeException;

class IncidentSeeder extends Seeder
{
    /**
     * Seed incidents and their victim documents (mirrors buildSeedIncidents()).
     */
    public function run(): void
    {
        $dateKey = now()->format('Ymd');

        $areas = MasterArea::query()->get()->keyBy('area_code');
        if ($areas->isEmpty()) {
            throw new RuntimeException('Master areas must be seeded before incidents.');
        }

        $areaIds = MasterArea::query()->pluck('id', 'area_code');

        $incidents = [
            [
                'incident_code' => "INS/{$dateKey}/001",
                'incident_date' => '2026-12-07',
                'reported_to' => 'Supervisor Shift 1 & HSE',
                'area_id' => $areaIds['AREA-CN1'],
                'area_name' => 'Pabrik Canning 1',
                'pic_name' => 'Siti Rahmawati',
                'pic_nik' => 'GGF-04512',
                'incident_type' => 'KORBAN',
                'victim_name' => 'Budi Santoso',
                'victim_nik' => 'GGF-10421',
                'injury_part' => 'Jari telunjuk tangan kanan (luka gores ringan)',
                'victim_notes' => 'Terjepit saat melakukan penyesuaian guide rail conveyor tanpa LOTO.',
                'unit_code' => null,
                'unit_name' => null,
                'damage_level' => null,
                'chronology' => null,
                'status' => 'PENDING_APPROVAL',
                'reporter_id' => 'usr-employee-01',
                'reporter_name' => 'Budi Santoso',
                'reporter_nik' => 'GGF-10421',
                'cause_type' => null,
                'cause_notes' => null,
                'approved_by' => null,
                'approved_at' => null,
                'has_victim_docs' => true,
            ],
            [
                'incident_code' => "INS/{$dateKey}/002",
                'incident_date' => '2026-12-06',
                'reported_to' => 'Kepala Gudang & K3 Rep',
                'area_id' => $areaIds['AREA-LOG'],
                'area_name' => 'Gudang Logistik & Forklift',
                'pic_name' => 'Dedi Mulyadi',
                'pic_nik' => 'GGF-05104',
                'incident_type' => 'UNIT',
                'victim_name' => null,
                'victim_nik' => null,
                'injury_part' => null,
                'victim_notes' => null,
                'unit_code' => 'FLT-GGF-09',
                'unit_name' => 'Forklift Toyota 3 Ton #09',
                'damage_level' => 'SEDANG',
                'chronology' => 'Forklift menyenggol rak pallet sektor B3 saat mundur karena cermin cembung tikungan tertutup muatan.',
                'status' => 'APPROVED',
                'reporter_id' => 'usr-employee-01',
                'reporter_name' => 'Budi Santoso',
                'reporter_nik' => 'GGF-10421',
                'cause_type' => 'Unsafe Condition (Kondisi Tidak Aman)',
                'cause_notes' => 'Cermin cembung blind-spot kusam dan marka jalur forklift pudar.',
                'approved_by' => 'Siti Rahmawati',
                'approved_at' => '2026-12-06 14:20:00',
                'has_victim_docs' => false,
            ],
            [
                'incident_code' => "INS/{$dateKey}/003",
                'incident_date' => '2026-12-05',
                'reported_to' => 'Shift Leader Engineering',
                'area_id' => $areaIds['AREA-ENG'],
                'area_name' => 'Workshop Engineering & Boiler',
                'pic_name' => 'Ahmad Fauzi',
                'pic_nik' => 'GGF-03890',
                'incident_type' => 'KORBAN_DAN_UNIT',
                'victim_name' => 'Andi Pratama',
                'victim_nik' => 'GGF-07741',
                'injury_part' => 'Pergelangan kaki kiri terkilir',
                'victim_notes' => 'Terpeleset oli hidrolik yang bocor dari selang mesin press.',
                'unit_code' => 'PRS-ENG-04',
                'unit_name' => 'Mesin Hydraulic Press #04',
                'damage_level' => 'RINGAN',
                'chronology' => 'Selang hidrolik tekanan tinggi mengalami rembesan pada fitting sambungan utama.',
                'status' => 'APPROVED',
                'reporter_id' => 'usr-k3rep-01',
                'reporter_name' => 'Siti Rahmawati',
                'reporter_nik' => 'GGF-04512',
                'cause_type' => 'Kegagalan Prosedur / SOP',
                'cause_notes' => 'Inspeksi preventif selang hidrolik terlambat 2 minggu dari jadwal.',
                'approved_by' => 'Hendra Wijaya',
                'approved_at' => '2026-12-05 16:45:00',
                'has_victim_docs' => true,
            ],
        ];

        $areaList = $areas->values();
        $areasById = $areaList->keyBy('id');
        $reporters = [
            ['id' => 'usr-employee-01', 'name' => 'Budi Santoso', 'nik' => 'GGF-10421'],
            ['id' => 'usr-k3super-01', 'name' => 'Hendra Wijaya', 'nik' => 'GGF-00108'],
            ['id' => 'usr-k3rep-01', 'name' => 'Siti Rahmawati', 'nik' => 'GGF-04512'],
            ['id' => 'usr-leader-01', 'name' => 'Agus Prasetyo', 'nik' => 'GGF-02219'],
            ['id' => 'usr-aktor-01', 'name' => 'Eko Kurniawan', 'nik' => 'GGF-08834'],
            ['id' => 'usr-aktor-02', 'name' => 'Rizky Ramadhan', 'nik' => 'GGF-09001'],
            ['id' => 'usr-aktor-03', 'name' => 'Dimas Saputra', 'nik' => 'GGF-09002'],
            ['id' => 'usr-developer-01', 'name' => 'Imam Ariadi', 'nik' => 'GGF-DEV-001'],
        ];
        $guestNames = [
            'Roni Saputra',
            'Agus Salim',
            'Dian Purnama',
            'Yusuf Maulana',
            'Rina Kurnia',
            'Taufik Hidayat',
        ];
        $victimNames = [
            'Agus Setiawan',
            'Dewi Anggraini',
            'Fajar Nugroho',
            'Maya Lestari',
            'Rudi Hartono',
            'Nina Permata',
            'Teguh Prakoso',
            'Lina Marlina',
        ];
        $injuries = [
            'Luka gores ringan pada tangan',
            'Memar ringan pada lengan',
            'Pergelangan kaki terkilir ringan',
            'Luka lecet ringan pada lutut',
        ];
        $units = [
            ['code' => 'FLT-GGF-03', 'name' => 'Forklift Toyota 3 Ton #03'],
            ['code' => 'CVR-CN1-02', 'name' => 'Conveyor Canning Line 2'],
            ['code' => 'PMP-ENG-05', 'name' => 'Pompa Utility #05'],
            ['code' => 'TRK-LOG-07', 'name' => 'Hand Pallet Truck #07'],
            ['code' => 'MIX-CN2-01', 'name' => 'Mixer Canning Line 1'],
        ];
        $causes = [
            'Unsafe Act (Tindakan Tidak Aman)',
            'Unsafe Condition (Kondisi Tidak Aman)',
            'Kegagalan Prosedur / SOP',
            'Peralatan / Mesin',
        ];

        for ($sequence = 4; $sequence <= 75; $sequence++) {
            $area = $areaList[($sequence - 4) % $areaList->count()];
            $incidentType = match ($sequence % 3) {
                0 => 'KORBAN',
                1 => 'UNIT',
                default => 'KORBAN_DAN_UNIT',
            };
            $isGuest = $sequence % 6 === 0;
            $reporter = $isGuest
                ? [
                    'id' => 'guest',
                    'name' => $guestNames[($sequence - 4) % count($guestNames)],
                    'nik' => sprintf('TAMU-%s-%03d', $dateKey, $sequence),
                ]
                : $reporters[$sequence % count($reporters)];
            $status = $sequence % 5 === 0 ? 'PENDING_APPROVAL' : 'APPROVED';
            $incidentDate = now()
                ->copy()
                ->startOfDay()
                ->subDays((($sequence - 4) * 2) + 2);
            $cause = $causes[$sequence % count($causes)];
            $unit = $units[$sequence % count($units)];
            $involvesVictim = in_array($incidentType, ['KORBAN', 'KORBAN_DAN_UNIT'], true);
            $involvesUnit = in_array($incidentType, ['UNIT', 'KORBAN_DAN_UNIT'], true);

            $incidents[] = [
                'incident_code' => sprintf('INS/%s/%03d', $dateKey, $sequence),
                'incident_date' => $incidentDate->toDateString(),
                'reported_to' => 'K3 Rep '.$area->k3_rep_name,
                'area_id' => $area->id,
                'area_name' => $area->area_name,
                'pic_name' => $area->k3_rep_name,
                'pic_nik' => $area->k3_rep_nik,
                'incident_type' => $incidentType,
                'victim_name' => $involvesVictim
                    ? $victimNames[$sequence % count($victimNames)]
                    : null,
                'victim_nik' => $involvesVictim
                    ? sprintf('GGF-%05d', 20000 + $sequence)
                    : null,
                'injury_part' => $involvesVictim
                    ? $injuries[$sequence % count($injuries)]
                    : null,
                'victim_notes' => $involvesVictim
                    ? 'Insiden ringan saat aktivitas operasional; korban mendapat penanganan awal.'
                    : null,
                'unit_code' => $involvesUnit ? $unit['code'] : null,
                'unit_name' => $involvesUnit ? $unit['name'] : null,
                'damage_level' => $involvesUnit
                    ? ['RINGAN', 'SEDANG', 'BERAT'][$sequence % 3]
                    : null,
                'chronology' => $involvesUnit
                    ? 'Unit mengalami gangguan saat digunakan dalam aktivitas operasional dan diamankan untuk pemeriksaan.'
                    : null,
                'status' => $status,
                'reporter_id' => $reporter['id'],
                'reporter_name' => $reporter['name'],
                'reporter_nik' => $reporter['nik'],
                'cause_type' => $status === 'APPROVED' ? $cause : null,
                'cause_notes' => $status === 'APPROVED'
                    ? 'Penyebab ditinjau oleh K3 Rep area dan memerlukan tindak lanjut sesuai prosedur.'
                    : null,
                'approved_by' => $status === 'APPROVED' ? $area->k3_rep_name : null,
                'approved_at' => $status === 'APPROVED'
                    ? $incidentDate->copy()->setTime(10, 0)
                    : null,
                'has_victim_docs' => false,
            ];
        }

        foreach ($incidents as $data) {
            $hasVictimDocs = $data['has_victim_docs'];
            unset($data['has_victim_docs']);

            $area = $areasById->get($data['area_id']);
            if (! $area) {
                throw new RuntimeException(
                    "Master area {$data['area_id']} must be seeded before incidents."
                );
            }

            $data = [
                ...$data,
                ...IncidentSeedCoordinates::forIncident($area, $data['incident_code']),
            ];

            $incident = Incident::query()->updateOrCreate(
                ['incident_code' => $data['incident_code']],
                $data
            );

            if (! $hasVictimDocs) {
                continue;
            }

            $this->seedVictimDocuments($incident);
        }
    }

    private function seedVictimDocuments(Incident $incident): void
    {
        $victimName = $incident->victim_name ?? 'Budi Santoso';
        $victimNik = $incident->victim_nik ?? 'GGF-10421';

        $incident->victimDocument()->updateOrCreate(
            [],
            [
                'ktp_korban_nik' => $victimNik,
                'ktp_korban_full_name' => $victimName,
                'ktp_korban_number' => '1871041508920004',
                'ktp_korban_address' => 'Jl. Soekarno Hatta Km 12, Terbanggi Besar, Lampung Tengah',
                'ktp_korban_source' => 'Data Karyawan HR',
                'ktp_saksi_nik' => 'GGF-09311',
                'ktp_saksi_full_name' => 'Wahyu Hidayat',
                'ktp_saksi_number' => '1871022103900002',
                'ktp_saksi_department' => 'Produksi Canning',
                'ktp_saksi_source' => 'Data Karyawan HR',
                'slip_gaji_period' => 'Desember 2026',
                'slip_gaji_employee_name' => $victimName,
                'slip_gaji_bpjs_tk_number' => 'BPJS-TK-0092817412',
                'slip_gaji_base_salary_label' => 'Golongan III-B • Terverifikasi Payroll',
                'slip_gaji_source' => 'Data Payroll HR',
                'maps_location' => '-4.812451, 105.214820 (Pabrik Canning 1 - Line 3)',
                'police_report_file_name' => '',
            ]
        );

        $incident->attendanceRecords()->delete();

        $incident->attendanceRecords()->createMany([
            [
                'date' => '2026-12-05',
                'fromsys_shift' => 'Shift 1 (07:00 - 15:00)',
                'fromsys_status' => 'Hadir Sesuai Jadwal',
                'genesys_check_in' => '06:48 WIB',
                'genesys_check_out' => '15:12 WIB',
            ],
            [
                'date' => '2026-12-06',
                'fromsys_shift' => 'Shift 1 (07:00 - 15:00)',
                'fromsys_status' => 'Hadir Sesuai Jadwal',
                'genesys_check_in' => '06:51 WIB',
                'genesys_check_out' => '15:05 WIB',
            ],
            [
                'date' => '2026-12-07',
                'fromsys_shift' => 'Shift 1 (07:00 - 15:00)',
                'fromsys_status' => 'Check-In Aktif (Hari Kejadian)',
                'genesys_check_in' => '06:45 WIB',
                'genesys_check_out' => '-',
            ],
        ]);
    }
}
