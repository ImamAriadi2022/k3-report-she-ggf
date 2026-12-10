<?php

namespace Database\Seeders;

use App\Models\Capa;
use App\Models\Incident;
use App\Models\IncidentDocument;
use App\Models\MasterArea;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Storage;
use RuntimeException;

class IncidentCommandCenterSeeder extends Seeder
{
    private const INCIDENT_CODE_PREFIX = 'INS/DEMOCC/';

    private const EVIDENCE_PATH = 'demo/incident-command-center.svg';

    public function run(): void
    {
        $entries = $this->incidentEntries();
        $areaCodes = collect($entries)->pluck('area_code')->unique()->all();
        $areas = MasterArea::query()
            ->whereIn('area_code', $areaCodes)
            ->get()
            ->keyBy('area_code');

        if ($areas->count() !== count($areaCodes)) {
            throw new RuntimeException(
                'Seed master areas before running IncidentCommandCenterSeeder.'
            );
        }

        $reporterCodes = collect($entries)
            ->pluck('reporter')
            ->filter(fn (string $code) => $code !== 'guest')
            ->unique()
            ->all();
        $users = User::query()
            ->whereIn('user_code', $reporterCodes)
            ->get()
            ->keyBy('user_code');

        if ($users->count() !== count($reporterCodes)) {
            throw new RuntimeException(
                'Seed demo users before running IncidentCommandCenterSeeder.'
            );
        }

        $incidents = [];
        foreach ($entries as $index => $entry) {
            $incidentCode = self::INCIDENT_CODE_PREFIX.sprintf('%03d', $index + 1);
            $area = $areas->get($entry['area_code']);
            $incidentDate = now()->startOfDay()->subDays($entry['age_days']);
            $createdAt = $incidentDate->copy()->setTime(7, 0)->addMinutes($index * 2);
            $isApproved = $entry['status'] === 'APPROVED';
            $approvedAt = $isApproved
                ? $createdAt->copy()->addHours(1 + ($index % 5))
                : null;
            $isGuest = $entry['reporter'] === 'guest';
            $reporter = $isGuest ? null : $users->get($entry['reporter']);
            $hasVictim = in_array(
                $entry['incident_type'],
                ['KORBAN', 'KORBAN_DAN_UNIT'],
                true
            );
            $hasUnit = in_array(
                $entry['incident_type'],
                ['UNIT', 'KORBAN_DAN_UNIT'],
                true
            );
            $causeType = $isApproved ? $entry['cause_type'] : null;

            $incident = Incident::query()->updateOrCreate(
                ['incident_code' => $incidentCode],
                [
                    ...IncidentSeedCoordinates::forIncident($area, $incidentCode),
                    'incident_date' => $incidentDate->toDateString(),
                    'reported_to' => 'K3 Rep '.$area->k3_rep_name,
                    'area_id' => $area->id,
                    'area_name' => $area->area_name,
                    'pic_name' => $area->k3_rep_name,
                    'pic_nik' => $area->k3_rep_nik,
                    'incident_type' => $entry['incident_type'],
                    'victim_name' => $hasVictim
                        ? 'Demo Korban '.sprintf('%02d', $index + 1)
                        : null,
                    'victim_nik' => $hasVictim
                        ? 'DEMO-VICTIM-'.sprintf('%03d', $index + 1)
                        : null,
                    'injury_part' => $hasVictim ? $entry['injury_part'] : null,
                    'victim_notes' => $hasVictim
                        ? 'Catatan sintetis untuk pengujian analitik; bukan laporan kejadian nyata.'
                        : null,
                    'unit_code' => $hasUnit ? $entry['unit_code'] : null,
                    'unit_name' => $hasUnit ? $entry['unit_name'] : null,
                    'damage_level' => $hasUnit ? $entry['damage_level'] : null,
                    'chronology' => $hasUnit
                        ? 'Skenario sintetis untuk menguji distribusi kerusakan unit pada dashboard.'
                        : null,
                    'status' => $entry['status'],
                    'reporter_id' => $isGuest ? 'guest' : $reporter->user_code,
                    'reporter_name' => $isGuest ? $entry['guest_name'] : $reporter->name,
                    'reporter_nik' => $isGuest
                        ? 'DEMO-GUEST-'.sprintf('%03d', $index + 1)
                        : $reporter->nik,
                    'cause_type' => $causeType,
                    'cause_notes' => $causeType
                        ? 'Penyebab sintetis untuk pengujian kelompok root cause.'
                        : null,
                    'approved_by' => $isApproved ? $area->k3_rep_name : null,
                    'approved_at' => $approvedAt,
                ]
            );
            $incident->forceFill([
                'created_at' => $createdAt,
                'updated_at' => $approvedAt ?? $createdAt,
            ])->saveQuietly();

            $incidents[$incidentCode] = $incident;

            if ($entry['has_document']) {
                $this->seedDemoDocument($incident, $reporter);
            }
        }

        $this->seedCapas($incidents);
    }

    /**
     * @return array<int, array{
     *     age_days: int,
     *     area_code: string,
     *     incident_type: string,
     *     damage_level: ?string,
     *     status: string,
     *     reporter: string,
     *     guest_name?: string,
     *     cause_type: ?string,
     *     unit_code: ?string,
     *     unit_name: ?string,
     *     injury_part: string,
     *     has_document: bool
     * }>
     */
    private function incidentEntries(): array
    {
        return [
            [
                'age_days' => 2,
                'area_code' => 'AREA-ENG',
                'incident_type' => 'UNIT',
                'damage_level' => 'BERAT',
                'status' => 'APPROVED',
                'reporter' => 'usr-k3rep-01',
                'cause_type' => 'Unsafe Condition (Kondisi Tidak Aman)',
                'unit_code' => 'PRS-ENG-04',
                'unit_name' => 'Hydraulic Press #04',
                'injury_part' => '',
                'has_document' => true,
            ],
            [
                'age_days' => 3,
                'area_code' => 'AREA-LOG',
                'incident_type' => 'UNIT',
                'damage_level' => 'BERAT',
                'status' => 'PENDING_APPROVAL',
                'reporter' => 'usr-employee-01',
                'cause_type' => null,
                'unit_code' => 'FLT-LOG-09',
                'unit_name' => 'Forklift Toyota 3 Ton #09',
                'injury_part' => '',
                'has_document' => false,
            ],
            [
                'age_days' => 7,
                'area_code' => 'AREA-CN1',
                'incident_type' => 'KORBAN',
                'damage_level' => null,
                'status' => 'APPROVED',
                'reporter' => 'usr-employee-01',
                'cause_type' => 'Unsafe Act (Tindakan Tidak Aman)',
                'unit_code' => null,
                'unit_name' => null,
                'injury_part' => 'Jari tangan kanan',
                'has_document' => true,
            ],
            [
                'age_days' => 14,
                'area_code' => 'AREA-ENG',
                'incident_type' => 'UNIT',
                'damage_level' => 'SEDANG',
                'status' => 'PENDING_APPROVAL',
                'reporter' => 'usr-aktor-01',
                'cause_type' => null,
                'unit_code' => 'PRS-ENG-04',
                'unit_name' => 'Hydraulic Press #04',
                'injury_part' => '',
                'has_document' => false,
            ],
            [
                'age_days' => 20,
                'area_code' => 'AREA-ENG',
                'incident_type' => 'UNIT',
                'damage_level' => 'RINGAN',
                'status' => 'APPROVED',
                'reporter' => 'usr-k3rep-01',
                'cause_type' => 'Unsafe Condition (Kondisi Tidak Aman)',
                'unit_code' => 'PRS-ENG-04',
                'unit_name' => 'Hydraulic Press #04',
                'injury_part' => '',
                'has_document' => false,
            ],
            [
                'age_days' => 25,
                'area_code' => 'AREA-LOG',
                'incident_type' => 'UNIT',
                'damage_level' => 'BERAT',
                'status' => 'APPROVED',
                'reporter' => 'usr-aktor-03',
                'cause_type' => 'Unsafe Condition (Kondisi Tidak Aman)',
                'unit_code' => 'FLT-LOG-09',
                'unit_name' => 'Forklift Toyota 3 Ton #09',
                'injury_part' => '',
                'has_document' => true,
            ],
            [
                'age_days' => 29,
                'area_code' => 'AREA-CN2',
                'incident_type' => 'KORBAN_DAN_UNIT',
                'damage_level' => 'SEDANG',
                'status' => 'APPROVED',
                'reporter' => 'guest',
                'guest_name' => 'Roni Demo',
                'cause_type' => 'Kegagalan Prosedur / SOP',
                'unit_code' => 'CVR-CN2-02',
                'unit_name' => 'Conveyor Canning Line 2',
                'injury_part' => 'Pergelangan tangan',
                'has_document' => false,
            ],
            [
                'age_days' => 35,
                'area_code' => 'AREA-WWT',
                'incident_type' => 'UNIT',
                'damage_level' => 'BERAT',
                'status' => 'PENDING_APPROVAL',
                'reporter' => 'usr-k3super-01',
                'cause_type' => null,
                'unit_code' => 'PMP-WWT-01',
                'unit_name' => 'Pompa WWTP #01',
                'injury_part' => '',
                'has_document' => false,
            ],
            [
                'age_days' => 40,
                'area_code' => 'AREA-ENG',
                'incident_type' => 'UNIT',
                'damage_level' => 'BERAT',
                'status' => 'APPROVED',
                'reporter' => 'usr-aktor-01',
                'cause_type' => 'Unsafe Condition (Kondisi Tidak Aman)',
                'unit_code' => 'PRS-ENG-04',
                'unit_name' => 'Hydraulic Press #04',
                'injury_part' => '',
                'has_document' => false,
            ],
            [
                'age_days' => 50,
                'area_code' => 'AREA-LOG',
                'incident_type' => 'UNIT',
                'damage_level' => 'SEDANG',
                'status' => 'APPROVED',
                'reporter' => 'usr-employee-01',
                'cause_type' => 'Unsafe Condition (Kondisi Tidak Aman)',
                'unit_code' => 'FLT-LOG-09',
                'unit_name' => 'Forklift Toyota 3 Ton #09',
                'injury_part' => '',
                'has_document' => false,
            ],
            [
                'age_days' => 60,
                'area_code' => 'AREA-CN1',
                'incident_type' => 'KORBAN',
                'damage_level' => null,
                'status' => 'PENDING_APPROVAL',
                'reporter' => 'guest',
                'guest_name' => 'Dian Demo',
                'cause_type' => null,
                'unit_code' => null,
                'unit_name' => null,
                'injury_part' => 'Lutut kiri',
                'has_document' => false,
            ],
            [
                'age_days' => 70,
                'area_code' => 'AREA-ENG',
                'incident_type' => 'UNIT',
                'damage_level' => 'SEDANG',
                'status' => 'APPROVED',
                'reporter' => 'usr-k3rep-01',
                'cause_type' => 'Unsafe Condition (Kondisi Tidak Aman)',
                'unit_code' => 'PRS-ENG-04',
                'unit_name' => 'Hydraulic Press #04',
                'injury_part' => '',
                'has_document' => false,
            ],
            [
                'age_days' => 75,
                'area_code' => 'AREA-LOG',
                'incident_type' => 'UNIT',
                'damage_level' => 'RINGAN',
                'status' => 'APPROVED',
                'reporter' => 'usr-employee-01',
                'cause_type' => 'Kegagalan Prosedur / SOP',
                'unit_code' => 'FLT-LOG-09',
                'unit_name' => 'Forklift Toyota 3 Ton #09',
                'injury_part' => '',
                'has_document' => false,
            ],
            [
                'age_days' => 85,
                'area_code' => 'AREA-CN2',
                'incident_type' => 'KORBAN_DAN_UNIT',
                'damage_level' => 'RINGAN',
                'status' => 'APPROVED',
                'reporter' => 'usr-leader-01',
                'cause_type' => 'Unsafe Act (Tindakan Tidak Aman)',
                'unit_code' => 'CVR-CN2-02',
                'unit_name' => 'Conveyor Canning Line 2',
                'injury_part' => 'Pergelangan kaki',
                'has_document' => false,
            ],
            [
                'age_days' => 90,
                'area_code' => 'AREA-WWT',
                'incident_type' => 'UNIT',
                'damage_level' => 'SEDANG',
                'status' => 'APPROVED',
                'reporter' => 'usr-aktor-01',
                'cause_type' => 'Peralatan / Mesin',
                'unit_code' => 'PMP-WWT-01',
                'unit_name' => 'Pompa WWTP #01',
                'injury_part' => '',
                'has_document' => false,
            ],
            [
                'age_days' => 95,
                'area_code' => 'AREA-CN1',
                'incident_type' => 'UNIT',
                'damage_level' => null,
                'status' => 'APPROVED',
                'reporter' => 'usr-k3super-01',
                'cause_type' => 'Peralatan / Mesin',
                'unit_code' => 'CVR-CN1-02',
                'unit_name' => 'Conveyor Canning Line 2',
                'injury_part' => '',
                'has_document' => false,
            ],
        ];
    }

    private function seedDemoDocument(Incident $incident, ?User $reporter): void
    {
        Storage::disk('public')->put(
            self::EVIDENCE_PATH,
            '<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360" viewBox="0 0 640 360">'
                .'<rect width="640" height="360" fill="#F1F5F9"/>'
                .'<rect x="36" y="36" width="568" height="288" rx="18" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="2"/>'
                .'<text x="320" y="160" text-anchor="middle" font-family="Arial, sans-serif" font-size="24" font-weight="bold" fill="#0D683F">ILUSTRASI DEMO</text>'
                .'<text x="320" y="198" text-anchor="middle" font-family="Arial, sans-serif" font-size="16" fill="#475569">Bukan foto atau bukti kejadian nyata</text>'
                .'</svg>'
        );

        IncidentDocument::query()->updateOrCreate(
            [
                'incident_id' => $incident->id,
                'file_path' => self::EVIDENCE_PATH,
            ],
            [
                'file_name' => 'ilustrasi-demo-bukan-bukti-kejadian.svg',
                'uploaded_by_id' => $reporter?->user_code,
                'uploaded_by_name' => $reporter?->name ?? 'Seed Demo',
            ]
        );
    }

    /**
     * @param  array<string, Incident>  $incidents
     */
    private function seedCapas(array $incidents): void
    {
        $today = now()->startOfDay();
        $evidenceSvg = 'data:image/svg+xml;utf8,'.rawurlencode(
            '<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360">'
                .'<rect width="640" height="360" fill="#F1F5F9"/>'
                .'<text x="320" y="170" text-anchor="middle" font-family="Arial" font-size="22" fill="#0D683F">ILUSTRASI BUKTI CAPA DEMO</text>'
                .'</svg>'
        );
        $capaEntries = [
            [
                'code' => 'CAPA/DEMOCC/001',
                'incident' => self::INCIDENT_CODE_PREFIX.'001',
                'status' => 'OPEN',
                'priority' => 'HIGH',
                'due_date' => $today->copy()->addDays(5),
                'assignee_id' => null,
                'assignee_name' => null,
                'revision_note' => null,
                'submitted_at' => null,
                'verified_at' => null,
            ],
            [
                'code' => 'CAPA/DEMOCC/002',
                'incident' => self::INCIDENT_CODE_PREFIX.'005',
                'status' => 'DELEGATED',
                'priority' => 'HIGH',
                'due_date' => $today->copy()->addDays(2),
                'assignee_id' => 'usr-aktor-01',
                'assignee_name' => 'Eko Kurniawan',
                'revision_note' => null,
                'submitted_at' => null,
                'verified_at' => null,
            ],
            [
                'code' => 'CAPA/DEMOCC/003',
                'incident' => self::INCIDENT_CODE_PREFIX.'005',
                'status' => 'IN_PROGRESS',
                'priority' => 'HIGH',
                'due_date' => $today->copy()->subDay(),
                'assignee_id' => 'usr-aktor-01',
                'assignee_name' => 'Eko Kurniawan',
                'revision_note' => 'Perkuat pengaman unit dan unggah ulang foto dari sudut yang dapat diverifikasi.',
                'submitted_at' => $today->copy()->subDays(2)->setTime(14, 0),
                'verified_at' => null,
            ],
            [
                'code' => 'CAPA/DEMOCC/004',
                'incident' => self::INCIDENT_CODE_PREFIX.'006',
                'status' => 'NEED_VERIFICATION',
                'priority' => 'MEDIUM',
                'due_date' => $today->copy(),
                'assignee_id' => 'usr-aktor-03',
                'assignee_name' => 'Dimas Saputra',
                'revision_note' => null,
                'submitted_at' => $today->copy()->subHours(3),
                'verified_at' => null,
            ],
            [
                'code' => 'CAPA/DEMOCC/005',
                'incident' => self::INCIDENT_CODE_PREFIX.'010',
                'status' => 'CLOSED',
                'priority' => 'LOW',
                'due_date' => $today->copy()->subDays(4),
                'assignee_id' => 'usr-aktor-03',
                'assignee_name' => 'Dimas Saputra',
                'revision_note' => null,
                'submitted_at' => $today->copy()->subDays(2),
                'verified_at' => $today->copy()->subDay(),
            ],
        ];

        foreach ($capaEntries as $entry) {
            $incident = $incidents[$entry['incident']];
            $capa = Capa::query()->updateOrCreate(
                ['capa_code' => $entry['code']],
                [
                    'incident_id' => $incident->id,
                    'incident_code' => $incident->incident_code,
                    'description' => 'Tindak lanjut sintetis untuk demonstrasi analitik dashboard HSE.',
                    'due_date' => $entry['due_date']->toDateString(),
                    'department' => $incident->reporter?->department ?? 'HSE Demo',
                    'priority' => $entry['priority'],
                    'status' => $entry['status'],
                    'created_by' => 'Seed Demo',
                    'assignee_id' => $entry['assignee_id'],
                    'assignee_name' => $entry['assignee_name'],
                    'delegated_by' => $entry['assignee_id'] ? 'usr-leader-01' : null,
                    'delegated_at' => $entry['assignee_id'] ? $today->copy()->subDays(3) : null,
                    'evidence_photo_url' => $entry['submitted_at'] ? $evidenceSvg : null,
                    'evidence_file_name' => $entry['submitted_at']
                        ? 'ilustrasi-bukti-capa-demo.svg'
                        : null,
                    'evidence_notes' => $entry['submitted_at']
                        ? 'Ilustrasi bukti sintetis untuk pengujian alur verifikasi.'
                        : null,
                    'submitted_at' => $entry['submitted_at'],
                    'verified_by' => $entry['verified_at'] ? 'Siti Rahmawati' : null,
                    'verified_at' => $entry['verified_at'],
                    'revision_note' => $entry['revision_note'],
                ]
            );

            $this->seedCapaLogs($capa, $entry['status'], $today);
        }
    }

    private function seedCapaLogs(Capa $capa, string $status, Carbon $today): void
    {
        $actions = [
            [
                'action' => 'Membuat CAPA demo',
                'from_status' => null,
                'to_status' => 'OPEN',
                'timestamp' => $today->copy()->subDays(5)->setTime(8, 0),
                'actor_name' => 'Hendra Wijaya',
                'actor_role' => 'K3_SUPER',
                'notes' => 'CAPA sintetis untuk pengujian ringkasan status.',
            ],
        ];

        if (in_array($status, ['DELEGATED', 'IN_PROGRESS', 'NEED_VERIFICATION', 'CLOSED'], true)) {
            $actions[] = [
                'action' => 'Mendelegasikan CAPA demo',
                'from_status' => 'OPEN',
                'to_status' => 'DELEGATED',
                'timestamp' => $today->copy()->subDays(4)->setTime(9, 0),
                'actor_name' => 'Agus Prasetyo',
                'actor_role' => 'LEADER_DEPT',
                'notes' => 'Tugas demo diberikan kepada pelaksana.',
            ];
        }

        if (in_array($status, ['IN_PROGRESS', 'NEED_VERIFICATION', 'CLOSED'], true)) {
            $actions[] = [
                'action' => 'Memulai pengerjaan CAPA demo',
                'from_status' => 'DELEGATED',
                'to_status' => 'IN_PROGRESS',
                'timestamp' => $today->copy()->subDays(3)->setTime(10, 0),
                'actor_name' => 'Eko Kurniawan',
                'actor_role' => 'AKTOR_CAPA',
                'notes' => 'Pengerjaan tindak lanjut demo dimulai.',
            ];
        }

        if (in_array($status, ['NEED_VERIFICATION', 'CLOSED'], true) || $capa->revision_note) {
            $actions[] = [
                'action' => 'Mengunggah ilustrasi bukti CAPA demo',
                'from_status' => 'IN_PROGRESS',
                'to_status' => 'NEED_VERIFICATION',
                'timestamp' => $today->copy()->subDays(2)->setTime(14, 0),
                'actor_name' => 'Dimas Saputra',
                'actor_role' => 'AKTOR_CAPA',
                'notes' => 'Ilustrasi sintetis dikirim untuk verifikasi.',
            ];
        }

        if ($capa->revision_note) {
            $actions[] = [
                'action' => 'Menolak hasil & meminta revisi pengerjaan',
                'from_status' => 'NEED_VERIFICATION',
                'to_status' => 'IN_PROGRESS',
                'timestamp' => $today->copy()->subDay()->setTime(11, 0),
                'actor_name' => 'Siti Rahmawati',
                'actor_role' => 'K3_REP',
                'notes' => $capa->revision_note,
            ];
        }

        if ($status === 'CLOSED') {
            $actions[] = [
                'action' => 'Verifikasi ilustrasi bukti CAPA demo',
                'from_status' => 'NEED_VERIFICATION',
                'to_status' => 'CLOSED',
                'timestamp' => $today->copy()->subDay()->setTime(15, 0),
                'actor_name' => 'Siti Rahmawati',
                'actor_role' => 'K3_REP',
                'notes' => 'Alur penutupan CAPA demo.',
            ];
        }

        foreach ($actions as $action) {
            $logData = $action;
            $logData['capa_code'] = $capa->capa_code;

            $capa->logs()->updateOrCreate(
                ['action' => $action['action']],
                $logData
            );
        }
    }
}
