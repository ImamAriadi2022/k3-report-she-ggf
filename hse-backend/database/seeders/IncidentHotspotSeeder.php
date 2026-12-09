<?php

namespace Database\Seeders;

use App\Models\Incident;
use App\Models\MasterArea;
use Illuminate\Database\Seeder;
use RuntimeException;

class IncidentHotspotSeeder extends Seeder
{
    /**
     * Add recent severe incidents to two areas for red hotspot demonstrations.
     */
    public function run(): void
    {
        $dateKey = now()->format('Ymd');
        $targets = [
            [
                'areaCode' => 'AREA-ENG',
                'unitCode' => 'PRS-ENG-DEMO',
                'unitName' => 'Hydraulic Press Workshop',
            ],
            [
                'areaCode' => 'AREA-LOG',
                'unitCode' => 'FLT-LOG-DEMO',
                'unitName' => 'Forklift Gudang Logistik',
            ],
        ];

        foreach ($targets as $targetIndex => $target) {
            $area = MasterArea::query()
                ->where('area_code', $target['areaCode'])
                ->first();

            if (! $area) {
                throw new RuntimeException(
                    "Area {$target['areaCode']} must be seeded before incident hotspots."
                );
            }

            for ($dayOffset = 0; $dayOffset < 7; $dayOffset++) {
                $incidentDate = now()->copy()->startOfDay()->subDays($dayOffset);
                $sequence = 76 + ($targetIndex * 7) + $dayOffset;

                Incident::query()->updateOrCreate(
                    [
                        'incident_code' => sprintf(
                            'INS/%s/%03d',
                            $dateKey,
                            $sequence
                        ),
                    ],
                    [
                        'incident_date' => $incidentDate->toDateString(),
                        'reported_to' => 'K3 Rep '.$area->k3_rep_name,
                        'area_id' => $area->id,
                        'area_name' => $area->area_name,
                        'pic_name' => $area->k3_rep_name,
                        'pic_nik' => $area->k3_rep_nik,
                        'incident_type' => 'UNIT',
                        'victim_name' => null,
                        'victim_nik' => null,
                        'injury_part' => null,
                        'victim_notes' => null,
                        'unit_code' => $target['unitCode'],
                        'unit_name' => $target['unitName'],
                        'damage_level' => 'BERAT',
                        'chronology' => 'Kerusakan berat pada unit operasional saat bekerja; unit dihentikan dan diamankan untuk pemeriksaan.',
                        'status' => 'APPROVED',
                        'reporter_id' => 'usr-k3rep-01',
                        'reporter_name' => $area->k3_rep_name,
                        'reporter_nik' => $area->k3_rep_nik,
                        'cause_type' => 'Unsafe Condition (Kondisi Tidak Aman)',
                        'cause_notes' => 'Data demonstrasi hotspot parah untuk pemantauan risiko area.',
                        'approved_by' => $area->k3_rep_name,
                        'approved_at' => $incidentDate->copy()->setTime(15, 0),
                    ]
                );
            }
        }
    }
}
