<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        $this->call([
            UserSeeder::class,
            DepartmentSeeder::class,
            MasterAreaSeeder::class,
            AreaMapSeeder::class,
            IncidentSeeder::class,
            IncidentHotspotSeeder::class,
            CapaSeeder::class,
            IncidentCommandCenterSeeder::class,
            InspectionSeeder::class,
            DailyReportSeeder::class,
            PlatformFeatureSeeder::class,
        ]);
    }
}
