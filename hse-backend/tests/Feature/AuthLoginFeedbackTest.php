<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AuthLoginFeedbackTest extends TestCase
{
    use RefreshDatabase;

    public function test_unknown_email_and_wrong_password_use_the_same_feedback(): void
    {
        User::factory()->create([
            'email' => 'registered@example.com',
        ]);

        $unknownEmailMessage = $this->postJson('/api/auth/login', [
            'email' => 'unknown@example.com',
            'password' => 'password',
        ])
            ->assertUnprocessable()
            ->json('message');

        $wrongPasswordMessage = $this->postJson('/api/auth/login', [
            'email' => 'registered@example.com',
            'password' => 'incorrect',
        ])
            ->assertUnprocessable()
            ->json('message');

        $this->assertSame($unknownEmailMessage, $wrongPasswordMessage);
    }
}
