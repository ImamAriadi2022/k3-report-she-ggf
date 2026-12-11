<?php

namespace Database\Seeders;

use App\Models\Department;
use App\Models\User;
use Illuminate\Database\Seeder;

class DepartmentSeeder extends Seeder
{
    /**
     * Seed the initial department master data and align existing users.
     */
    public function run(): void
    {
        $departments = [
            [
                'code' => 'DEPT-HSE',
                'name' => 'Corporate HSE',
                'business_unit' => 'Corporate',
            ],
            [
                'code' => 'DEPT-CANNING',
                'name' => 'Produksi Canning',
                'business_unit' => 'Pabrik Canning',
            ],
            [
                'code' => 'DEPT-HSE-CANNING',
                'name' => 'HSE Area Canning',
                'business_unit' => 'Pabrik Canning',
            ],
            [
                'code' => 'DEPT-ENG',
                'name' => 'Engineering & Maintenance',
                'business_unit' => 'Engineering',
            ],
            [
                'code' => 'DEPT-LOG',
                'name' => 'Gudang & Logistik',
                'business_unit' => 'Logistik',
            ],
            [
                'code' => 'DEPT-IT',
                'name' => 'Software Engineer',
                'business_unit' => 'Corporate',
            ],
        ];

        foreach ($departments as $department) {
            Department::query()->updateOrCreate(
                ['code' => $department['code']],
                $department + ['is_active' => true]
            );
        }

        Department::query()->each(function (Department $department): void {
            User::query()
                ->where('department', $department->name)
                ->update([
                    'department_id' => $department->id,
                    'business_unit' => $department->business_unit,
                ]);
        });
    }
}
