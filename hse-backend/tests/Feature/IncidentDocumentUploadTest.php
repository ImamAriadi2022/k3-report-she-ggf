<?php

namespace Tests\Feature;

use App\Models\ApiToken;
use App\Models\Incident;
use App\Models\IncidentDocument;
use App\Models\MasterArea;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Tests\TestCase;

class IncidentDocumentUploadTest extends TestCase
{
    use RefreshDatabase;

    public function test_authorized_user_can_upload_incident_photos(): void
    {
        Storage::fake('public');

        $user = User::factory()->create([
            'user_code' => 'usr-k3super-01',
            'nik' => 'GGF-00108',
            'role' => 'K3_SUPER',
        ]);
        $incident = $this->createIncident($user);

        $response = $this
            ->withToken($this->createToken($user))
            ->postJson("/api/incidents/{$incident->id}/documents", [
                'photos' => [
                    UploadedFile::fake()->image('kejadian.jpg'),
                    UploadedFile::fake()->image('lokasi.png'),
                ],
            ]);

        $response
            ->assertCreated()
            ->assertJsonCount(2)
            ->assertJsonPath('0.fileName', 'kejadian.jpg')
            ->assertJsonPath('1.uploadedByName', $user->name);

        $this->assertDatabaseCount('incident_documents', 2);

        IncidentDocument::query()->each(
            fn (IncidentDocument $document) => Storage::disk('public')->assertExists($document->file_path)
        );
    }

    public function test_employee_cannot_upload_photos_to_another_employees_incident(): void
    {
        Storage::fake('public');

        $owner = User::factory()->create([
            'user_code' => 'usr-owner-01',
            'nik' => 'GGF-10421',
            'role' => 'EMPLOYEE',
        ]);
        $otherEmployee = User::factory()->create([
            'user_code' => 'usr-employee-02',
            'nik' => 'GGF-10422',
            'role' => 'EMPLOYEE',
        ]);
        $incident = $this->createIncident($owner);

        $this
            ->withToken($this->createToken($otherEmployee))
            ->postJson("/api/incidents/{$incident->id}/documents", [
                'photos' => [UploadedFile::fake()->image('kejadian.jpg')],
            ])
            ->assertForbidden();

        $this->assertDatabaseCount('incident_documents', 0);
    }

    private function createIncident(User $reporter): Incident
    {
        $area = MasterArea::query()->create([
            'area_code' => 'AREA-TEST',
            'area_name' => 'Area Test',
            'location' => 'Lokasi Test',
            'k3_rep_name' => 'PIC Test',
            'k3_rep_nik' => 'GGF-TEST',
            'k3_rep_email' => 'pic.test@example.com',
            'status' => 'ACTIVE',
        ]);

        return Incident::query()->create([
            'incident_code' => 'INS/20261209/TEST',
            'incident_date' => '2026-12-09',
            'reported_to' => 'K3 Rep',
            'area_id' => $area->id,
            'area_name' => $area->area_name,
            'pic_name' => $area->k3_rep_name,
            'pic_nik' => $area->k3_rep_nik,
            'incident_type' => 'UNIT',
            'status' => 'PENDING_APPROVAL',
            'reporter_id' => $reporter->user_code,
            'reporter_name' => $reporter->name,
            'reporter_nik' => $reporter->nik,
        ]);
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
