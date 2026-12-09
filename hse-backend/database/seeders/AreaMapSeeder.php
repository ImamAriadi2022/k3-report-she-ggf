<?php

namespace Database\Seeders;

use App\Models\MasterArea;
use Illuminate\Database\Seeder;

class AreaMapSeeder extends Seeder
{
    /**
     * Seed the real GGF Terbanggi Besar map points and polygon boundaries.
     *
     * Existing demo areas are kept for backward compatibility, but their
     * coordinates are backfilled so historical incidents appear on the map.
     */
    public function run(): void
    {
        $siti = [
            'k3_rep_name' => 'Siti Rahmawati',
            'k3_rep_nik' => 'GGF-04512',
            'k3_rep_email' => 'siti.rahmawati@ggf.co.id',
        ];

        $dedi = [
            'k3_rep_name' => 'Dedi Mulyadi',
            'k3_rep_nik' => 'GGF-05104',
            'k3_rep_email' => 'dedi.mulyadi@ggf.co.id',
        ];

        $lestari = [
            'k3_rep_name' => 'Lestari Putri',
            'k3_rep_nik' => 'GGF-06210',
            'k3_rep_email' => 'lestari.putri@ggf.co.id',
        ];

        $mapAreas = [
            [
                'area_code' => 'GGF-PLANT-CORE',
                'area_name' => 'Plant Pengalengan / Factory Core',
                'location' => 'Kawasan Produksi Utama PT GGP, Terbanggi Besar',
                'description' => 'Area pengalengan inti PT Great Giant Pineapple, meliputi jalur produksi, sortir, dan pengemasan.',
                'latitude' => -4.8186,
                'longitude' => 105.2203,
                'radius' => 130,
                'rotation' => 8,
                ...$siti,
            ],
            [
                'area_code' => 'GGF-LOB',
                'area_name' => 'LOB Plant Great Giant Foods',
                'location' => 'Plant LOB Great Giant Foods, Terbanggi Besar',
                'description' => 'Fasilitas produksi LOB Great Giant Foods beserta area penyimpanan produk jadi.',
                'latitude' => -4.8172,
                'longitude' => 105.2195,
                'radius' => 90,
                'rotation' => 28,
                ...$siti,
            ],
            [
                'area_code' => 'GGF-GA-CENTRAL',
                'area_name' => 'Kantor GA Central',
                'location' => 'Kompleks Kantor General Affairs, Terbanggi Besar',
                'description' => 'Pusat administrasi General Affairs dan area perkantoran pendukung operasional pabrik.',
                'latitude' => -4.8195,
                'longitude' => 105.2218,
                'radius' => 65,
                'rotation' => 12,
                ...$dedi,
            ],
            [
                'area_code' => 'GGF-TRAINING',
                'area_name' => 'Training Center Great Giant Food',
                'location' => 'Gedung Training Center GGF, Terbanggi Besar',
                'description' => 'Gedung pelatihan karyawan, induksi K3, dan ruang pertemuan internal.',
                'latitude' => -4.8208,
                'longitude' => 105.2230,
                'radius' => 80,
                'rotation' => 45,
                ...$siti,
            ],
            [
                'area_code' => 'GGF-BERIKAT',
                'area_name' => 'Kawasan Berikat / Gudang Logistik',
                'location' => 'Kawasan Berikat dan gudang logistik GGF, Terbanggi Besar',
                'description' => 'Gudang bahan baku, kawasan berikat, area bongkar muat, dan jalur forklift.',
                'latitude' => -4.8165,
                'longitude' => 105.2225,
                'radius' => 120,
                'rotation' => 20,
                ...$dedi,
            ],
            [
                'area_code' => 'GGF-PLANTATION-KM77',
                'area_name' => 'Area Plantation KM 77',
                'location' => 'Area perkebunan KM 77, Terbanggi Besar',
                'description' => 'Area perkebunan dan jalan produksi KM 77 yang dilalui kendaraan operasional dan pekerja.',
                'latitude' => -4.8140,
                'longitude' => 105.2160,
                'radius' => 180,
                'rotation' => 5,
                ...$lestari,
            ],
            [
                'area_code' => 'GGF-LIVESTOCK',
                'area_name' => 'Great Giant Livestock (GGL)',
                'location' => 'Kawasan Great Giant Livestock, Terbanggi Besar',
                'description' => 'Kawasan peternakan Great Giant Livestock beserta instalasi pendukung dan jalur kendaraan.',
                'latitude' => -4.8320,
                'longitude' => 105.2350,
                'radius' => 160,
                'rotation' => 35,
                ...$lestari,
            ],
        ];

        foreach ($mapAreas as $area) {
            $boundary = MasterArea::makeBoundary(
                $area['latitude'],
                $area['longitude'],
                $area['radius'],
                $area['rotation']
            );

            unset($area['radius'], $area['rotation']);

            $existing = MasterArea::query()
                ->where('area_code', $area['area_code'])
                ->first();
            $attributes = [
                ...$area,
                'status' => 'ACTIVE',
            ];

            if (! $existing || empty($existing->boundary)) {
                $attributes['boundary'] = $boundary;
            }

            MasterArea::query()->updateOrCreate(
                ['area_code' => $area['area_code']],
                $attributes
            );
        }

        // Backfill the original demo areas so their incidents are visible on
        // the map without having to change historical incident records.
        $legacyAreas = [
            'AREA-CN1' => [
                'latitude' => -4.8181,
                'longitude' => 105.2208,
                'radius' => 70,
                'rotation' => 10,
                'description' => 'Area produksi Canning 1 dan jalur conveyor.',
            ],
            'AREA-CN2' => [
                'latitude' => -4.8176,
                'longitude' => 105.2199,
                'radius' => 60,
                'rotation' => 20,
                'description' => 'Area produksi Canning 2 dan area sterilisasi.',
            ],
            'AREA-LOG' => [
                'latitude' => -4.8169,
                'longitude' => 105.2220,
                'radius' => 80,
                'rotation' => 30,
                'description' => 'Gudang logistik, jalur forklift, dan area bongkar muat.',
            ],
            'AREA-ENG' => [
                'latitude' => -4.8190,
                'longitude' => 105.2212,
                'radius' => 55,
                'rotation' => 40,
                'description' => 'Workshop engineering, ruang boiler, dan area pengelasan.',
            ],
            'AREA-WWT' => [
                'latitude' => -4.8210,
                'longitude' => 105.2062,
                'radius' => 75,
                'rotation' => 50,
                'description' => 'Instalasi WWTP dan pengolahan limbah cair.',
            ],
        ];

        foreach ($legacyAreas as $areaCode => $area) {
            $existing = MasterArea::query()->where('area_code', $areaCode)->first();

            if (! $existing) {
                continue;
            }

            $attributes = [
                'latitude' => $area['latitude'],
                'longitude' => $area['longitude'],
                'description' => $area['description'],
            ];

            if (empty($existing->boundary)) {
                $attributes['boundary'] = MasterArea::makeBoundary(
                    $area['latitude'],
                    $area['longitude'],
                    $area['radius'],
                    $area['rotation']
                );
            }

            $existing->update($attributes);
        }
    }
}
