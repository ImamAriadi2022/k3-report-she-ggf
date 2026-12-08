<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class UserSeeder extends Seeder
{
    /**
     * Seed the application's demo users (mirrors src/mocks/seedData.ts).
     */
    public function run(): void
    {
        $password = Hash::make('password');

        $users = [
            [
                'nik' => 'GGF-10421',
                'name' => 'Budi Santoso',
                'email' => 'budi.santoso@ggf.co.id',
                'department' => 'Produksi Canning',
                'role' => 'PELAPOR',
                'avatar_initials' => 'BS',
            ],
            [
                'nik' => 'GGF-00108',
                'name' => 'Hendra Wijaya',
                'email' => 'hendra.wijaya@ggf.co.id',
                'department' => 'Corporate HSE',
                'role' => 'K3_SUPER',
                'avatar_initials' => 'HW',
            ],
            [
                'nik' => 'GGF-04512',
                'name' => 'Siti Rahmawati',
                'email' => 'siti.rahmawati@ggf.co.id',
                'department' => 'HSE Area Canning',
                'role' => 'K3_REP',
                'avatar_initials' => 'SR',
            ],
            [
                'nik' => 'GGF-02219',
                'name' => 'Agus Prasetyo',
                'email' => 'agus.prasetyo@ggf.co.id',
                'department' => 'Engineering & Maintenance',
                'role' => 'LEADER_DEPT',
                'avatar_initials' => 'AP',
            ],
            [
                'nik' => 'GGF-08834',
                'name' => 'Eko Kurniawan',
                'email' => 'eko.kurniawan@ggf.co.id',
                'department' => 'Engineering & Maintenance',
                'role' => 'AKTOR_CAPA',
                'avatar_initials' => 'EK',
            ],
            [
                'nik' => 'GGF-09001',
                'name' => 'Rizky Ramadhan',
                'email' => 'rizky.ramadhan@ggf.co.id',
                'department' => 'Produksi Canning',
                'role' => 'AKTOR_CAPA',
                'avatar_initials' => 'RR',
            ],
            [
                'nik' => 'GGF-09002',
                'name' => 'Dimas Saputra',
                'email' => 'dimas.saputra@ggf.co.id',
                'department' => 'Gudang & Logistik',
                'role' => 'AKTOR_CAPA',
                'avatar_initials' => 'DS',
            ],
        ];

        foreach ($users as $user) {
            User::query()->updateOrCreate(
                ['email' => $user['email']],
                $user + ['password' => $password]
            );
        }
    }
}
