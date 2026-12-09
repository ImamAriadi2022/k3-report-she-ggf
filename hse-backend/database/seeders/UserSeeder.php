<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

class UserSeeder extends Seeder
{
    /**
     * Seed the application's demo users (mirrors src/mocks/seedData.ts).
     */
    public function run(): void
    {
        $password = Hash::make('password');

        // Migrasi data lama ke role EMPLOYEE.
        DB::table('incidents')
            ->where('reporter_id', 'usr-pelapor-01')
            ->update(['reporter_id' => 'usr-employee-01']);

        $users = [
            [
                'user_code' => 'usr-employee-01',
                'nik' => 'GGF-10421',
                'name' => 'Budi Santoso',
                'email' => 'budi.santoso@ggf.co.id',
                'department' => 'Produksi Canning',
                'role' => 'EMPLOYEE',
                'avatar_initials' => 'BS',
            ],
            [
                'user_code' => 'usr-k3super-01',
                'nik' => 'GGF-00108',
                'name' => 'Hendra Wijaya',
                'email' => 'hendra.wijaya@ggf.co.id',
                'department' => 'Corporate HSE',
                'role' => 'K3_SUPER',
                'avatar_initials' => 'HW',
            ],
            [
                'user_code' => 'usr-k3rep-01',
                'nik' => 'GGF-04512',
                'name' => 'Siti Rahmawati',
                'email' => 'siti.rahmawati@ggf.co.id',
                'department' => 'HSE Area Canning',
                'role' => 'K3_REP',
                'avatar_initials' => 'SR',
            ],
            [
                'user_code' => 'usr-leader-01',
                'nik' => 'GGF-02219',
                'name' => 'Agus Prasetyo',
                'email' => 'agus.prasetyo@ggf.co.id',
                'department' => 'Engineering & Maintenance',
                'role' => 'LEADER_DEPT',
                'avatar_initials' => 'AP',
            ],
            [
                'user_code' => 'usr-aktor-01',
                'nik' => 'GGF-08834',
                'name' => 'Eko Kurniawan',
                'email' => 'eko.kurniawan@ggf.co.id',
                'department' => 'Engineering & Maintenance',
                'role' => 'AKTOR_CAPA',
                'avatar_initials' => 'EK',
            ],
            [
                'user_code' => 'usr-aktor-02',
                'nik' => 'GGF-09001',
                'name' => 'Rizky Ramadhan',
                'email' => 'rizky.ramadhan@ggf.co.id',
                'department' => 'Produksi Canning',
                'role' => 'AKTOR_CAPA',
                'avatar_initials' => 'RR',
            ],
            [
                'user_code' => 'usr-aktor-03',
                'nik' => 'GGF-09002',
                'name' => 'Dimas Saputra',
                'email' => 'dimas.saputra@ggf.co.id',
                'department' => 'Gudang & Logistik',
                'role' => 'AKTOR_CAPA',
                'avatar_initials' => 'DS',
            ],
            [
                'user_code' => 'usr-developer-01',
                'nik' => 'GGF-DEV-001',
                'name' => 'Imam Ariadi',
                'email' => 'imamariadi775@gmail.com',
                'department' => 'Software Engineer',
                'role' => 'DEVELOPER',
                'avatar_initials' => 'IA',
                'password' => Hash::make('Persib1933'),
            ],
        ];

        foreach ($users as $user) {
            $userPassword = $user['password'] ?? $password;
            unset($user['password']);

            User::query()->updateOrCreate(
                ['email' => $user['email']],
                $user + ['password' => $userPassword]
            );
        }
    }
}
