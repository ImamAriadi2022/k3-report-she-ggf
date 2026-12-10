<?php

namespace Tests\Feature;

use App\Models\ApiToken;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Str;
use Tests\TestCase;

class UserManagementTest extends TestCase
{
    use RefreshDatabase;

    public function test_super_k3_can_list_accounts_and_update_role_and_status(): void
    {
        $admin = User::factory()->create([
            'user_code' => 'usr-admin',
            'name' => 'Admin HSE',
            'role' => 'K3_SUPER',
        ]);
        $employee = User::factory()->create([
            'user_code' => 'usr-employee',
            'name' => 'Employee',
            'role' => 'EMPLOYEE',
        ]);
        $employeeToken = $this->createToken($employee);
        $adminToken = $this->createToken($admin);

        $this->withToken($adminToken)
            ->getJson('/api/admin/users')
            ->assertOk()
            ->assertJsonFragment([
                'id' => 'usr-employee',
                'isActive' => true,
            ]);

        $this->withToken($adminToken)
            ->patchJson('/api/admin/users/usr-employee', [
                'role' => 'K3_REP',
                'isActive' => false,
            ])
            ->assertOk()
            ->assertJsonPath('role', 'K3_REP')
            ->assertJsonPath('isActive', false);

        $this->assertDatabaseHas('users', [
            'id' => $employee->id,
            'role' => 'K3_REP',
            'is_active' => false,
        ]);
        $this->assertDatabaseMissing('api_tokens', [
            'user_id' => $employee->id,
            'token_hash' => hash('sha256', $employeeToken),
        ]);
    }

    public function test_only_super_k3_can_open_user_management(): void
    {
        $employee = User::factory()->create([
            'user_code' => 'usr-employee',
            'role' => 'EMPLOYEE',
        ]);

        $this->withToken($this->createToken($employee))
            ->getJson('/api/admin/users')
            ->assertForbidden();
    }

    public function test_developer_accounts_are_not_returned_for_management(): void
    {
        $admin = User::factory()->create([
            'user_code' => 'usr-admin',
            'role' => 'K3_SUPER',
        ]);
        User::factory()->create([
            'user_code' => 'usr-developer',
            'role' => 'DEVELOPER',
        ]);
        User::factory()->create([
            'user_code' => 'usr-employee',
            'role' => 'EMPLOYEE',
        ]);

        $this->withToken($this->createToken($admin))
            ->getJson('/api/admin/users')
            ->assertOk()
            ->assertJsonMissing(['id' => 'usr-developer'])
            ->assertJsonFragment(['id' => 'usr-employee']);
    }

    public function test_super_k3_cannot_change_own_access(): void
    {
        $admin = User::factory()->create([
            'user_code' => 'usr-admin',
            'role' => 'K3_SUPER',
        ]);

        $this->withToken($this->createToken($admin))
            ->patchJson('/api/admin/users/usr-admin', [
                'role' => 'EMPLOYEE',
                'isActive' => false,
            ])
            ->assertForbidden();

        $this->assertDatabaseHas('users', [
            'id' => $admin->id,
            'role' => 'K3_SUPER',
            'is_active' => true,
        ]);
    }

    public function test_inactive_accounts_cannot_log_in(): void
    {
        $user = User::factory()->create([
            'email' => 'inactive@example.com',
            'is_active' => false,
        ]);

        $this->postJson('/api/auth/login', [
            'email' => $user->email,
            'password' => 'password',
        ])
            ->assertForbidden()
            ->assertJsonPath(
                'message',
                'Akun Anda nonaktif. Hubungi administrator HSE.'
            );

        $this->assertDatabaseCount('api_tokens', 0);
    }

    private function createToken(User $user): string
    {
        $plainToken = Str::random(40);

        ApiToken::query()->create([
            'user_id' => $user->id,
            'token_hash' => hash('sha256', $plainToken),
        ]);

        return $plainToken;
    }
}
