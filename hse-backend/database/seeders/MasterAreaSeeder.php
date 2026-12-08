<?php

namespace Database\Seeders;

use App\Models\MasterArea;
use Illuminate\Database\Seeder;

class MasterAreaSeeder extends Seeder
{
    /**
     * Seed master areas (mirrors SEED_MASTER_AREAS in src/mocks/seedData.ts).
     */
    public function run(): void
    {
        $areas = [
            [
                'area_code' => 'AREA-CN1',
                'area_name' => 'Pabrik Canning 1',
                'location' => 'Gedung A - Lantai 1, Terbanggi Besar',
                'k3_rep_name' => 'Siti Rahmawati',
                'k3_rep_nik' => 'GGF-04512',
                'k3_rep_email' => 'siti.rahmawati@ggf.co.id',
                'status' => 'ACTIVE',
            ],
            [
                'area_code' => 'AREA-CN2',
                'area_name' => 'Pabrik Canning 2',
                'location' => 'Gedung B - Lantai 1, Terbanggi Besar',
                'k3_rep_name' => 'Siti Rahmawati',
                'k3_rep_nik' => 'GGF-04512',
                'k3_rep_email' => 'siti.rahmawati@ggf.co.id',
                'status' => 'ACTIVE',
            ],
            [
                'area_code' => 'AREA-LOG',
                'area_name' => 'Gudang Logistik & Forklift',
                'location' => 'Warehouse Utama Blok C',
                'k3_rep_name' => 'Dedi Mulyadi',
                'k3_rep_nik' => 'GGF-05104',
                'k3_rep_email' => 'dedi.mulyadi@ggf.co.id',
                'status' => 'ACTIVE',
            ],
            [
                'area_code' => 'AREA-ENG',
                'area_name' => 'Workshop Engineering & Boiler',
                'location' => 'Zona Utilitas Selatan',
                'k3_rep_name' => 'Ahmad Fauzi',
                'k3_rep_nik' => 'GGF-03890',
                'k3_rep_email' => 'ahmad.fauzi@ggf.co.id',
                'status' => 'ACTIVE',
            ],
            [
                'area_code' => 'AREA-WWT',
                'area_name' => 'Plant WWTP & Pengolahan Limbah',
                'location' => 'Area Barat Instalasi Air',
                'k3_rep_name' => 'Lestari Putri',
                'k3_rep_nik' => 'GGF-06210',
                'k3_rep_email' => 'lestari.putri@ggf.co.id',
                'status' => 'ACTIVE',
            ],
        ];

        foreach ($areas as $area) {
            MasterArea::query()->updateOrCreate(
                ['area_code' => $area['area_code']],
                $area
            );
        }
    }
}
