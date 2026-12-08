<?php

namespace Database\Seeders;

use App\Models\Inspection;
use App\Models\MasterArea;
use Illuminate\Database\Seeder;

class InspectionSeeder extends Seeder
{
    /**
     * Seed inspection reports and checklist items (mirrors buildInitialSeed()).
     */
    public function run(): void
    {
        $dateKey = now()->format('Ymd');
        $today = now()->toDateString();

        $areaIds = MasterArea::query()->pluck('id', 'area_code');

        $inspections = [
            [
                'inspection_code' => "INSP/{$dateKey}/001",
                'inspection_date' => $today,
                'category' => 'SAFETY_PATROL',
                'area_id' => $areaIds['AREA-CN1'],
                'area_name' => 'Pabrik Canning 1',
                'inspector_name' => 'Siti Rahmawati',
                'inspector_nik' => 'GGF-04512',
                'summary_notes' => 'Ditemukan 1 temuan safety guarding pada Line 2 yang perlu pengencangan.',
                'status' => 'PERLU_TINDAK_LANJUT',
                'items' => [
                    ['question' => 'Seluruh operator menggunakan APD lengkap sesuai standar area', 'answer' => 'AMAN', 'notes' => null],
                    ['question' => 'Pelindung mesin (safety guarding) terpasang dan berfungsi baik', 'answer' => 'TIDAK_AMAN', 'notes' => 'Penutup rantai conveyor Line 2 baut penguncinya longgar.'],
                    ['question' => 'Jalur pejalan kaki dan jalur forklift bebas hambatan', 'answer' => 'AMAN', 'notes' => null],
                    ['question' => 'Panel listrik dalam kondisi tertutup dan diberi tanda bahaya', 'answer' => 'AMAN', 'notes' => null],
                ],
            ],
            [
                'inspection_code' => "INSP/{$dateKey}/002",
                'inspection_date' => $today,
                'category' => 'APAR_HYDRANT',
                'area_id' => $areaIds['AREA-LOG'],
                'area_name' => 'Gudang Logistik & Forklift',
                'inspector_name' => 'Dedi Mulyadi',
                'inspector_nik' => 'GGF-05104',
                'summary_notes' => 'Seluruh unit APAR di Warehouse Blok C dalam kondisi siap pakai.',
                'status' => 'SELESAI',
                'items' => [
                    ['question' => 'Pin pengaman dan segel APAR dalam kondisi utuh', 'answer' => 'AMAN', 'notes' => null],
                    ['question' => 'Jarum indikator tekanan berada di zona hijau', 'answer' => 'AMAN', 'notes' => null],
                    ['question' => 'Selang dan nozzle tidak retak atau tersumbat', 'answer' => 'AMAN', 'notes' => null],
                    ['question' => 'Akses menuju APAR/Hydrant tidak terhalang barang', 'answer' => 'AMAN', 'notes' => null],
                ],
            ],
        ];

        foreach ($inspections as $data) {
            $items = $data['items'];
            unset($data['items']);

            $inspection = Inspection::query()->updateOrCreate(
                ['inspection_code' => $data['inspection_code']],
                $data
            );

            $inspection->items()->delete();

            foreach ($items as $index => $item) {
                $inspection->items()->create($item + ['sort_order' => $index]);
            }
        }
    }
}
