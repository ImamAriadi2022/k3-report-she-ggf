<?php

namespace Tests\Feature;

use App\Models\ApiToken;
use App\Models\Capa;
use App\Models\Incident;
use App\Models\MasterArea;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Str;
use Tests\TestCase;

class IncidentCommandCenterTest extends TestCase
{
    use RefreshDatabase;

    public function test_dashboard_aggregates_filtered_incidents_and_paginates_latest_reports(): void
    {
        $user = $this->createUser('K3_SUPER', 'GGF-SUPER');
        $area = $this->createArea('Workshop', 'GGF-REP-01');
        $matchingIncident = $this->createIncident($user, $area, 'INS/TEST/001', 'BERAT');
        $this->createIncident($user, $area, 'INS/TEST/002', 'BERAT');
        for ($index = 3; $index <= 11; $index++) {
            $this->createIncident(
                $user,
                $area,
                sprintf('INS/TEST/%03d', $index),
                'BERAT'
            );
        }
        $this->createIncident($user, $area, 'INS/TEST/012', 'RINGAN');

        Capa::query()->create([
            'capa_code' => 'CAPA/TEST/001',
            'incident_id' => $matchingIncident->id,
            'incident_code' => $matchingIncident->incident_code,
            'description' => 'Perbaiki unit',
            'due_date' => now()->subDay()->toDateString(),
            'department' => 'Engineering',
            'priority' => 'HIGH',
            'status' => 'IN_PROGRESS',
            'created_by' => $user->name,
        ]);

        $response = $this
            ->withToken($this->createToken($user))
            ->getJson('/api/dashboard/incidents/map-hotspots?severity=PARAH&latest_page=2');

        $response
            ->assertOk()
            ->assertJsonPath('analytics.overview.totalIncidents', 11)
            ->assertJsonPath('analytics.overview.criticalUnitDamage', 11)
            ->assertJsonPath('analytics.overview.overdueCapas', 1)
            ->assertJsonPath('analytics.latest.total', 11)
            ->assertJsonPath('analytics.latest.currentPage', 2)
            ->assertJsonCount(1, 'analytics.latest.data');
    }

    public function test_k3_rep_dashboard_is_scoped_to_assigned_areas(): void
    {
        $user = $this->createUser('K3_REP', 'GGF-REP-01');
        $assignedArea = $this->createArea('Area Terdaftar', 'GGF-REP-01');
        $otherArea = $this->createArea('Area Lain', 'GGF-REP-02');
        $this->createIncident($user, $assignedArea, 'INS/TEST/REP-001', 'SEDANG');
        $this->createIncident($user, $otherArea, 'INS/TEST/REP-002', 'BERAT');

        $response = $this
            ->withToken($this->createToken($user))
            ->getJson('/api/dashboard/incidents/map-hotspots');

        $response
            ->assertOk()
            ->assertJsonPath('analytics.overview.totalIncidents', 1)
            ->assertJsonPath('analytics.overview.criticalUnitDamage', 0)
            ->assertJsonCount(1, 'areas')
            ->assertJsonPath('areas.0.areaName', 'Area Terdaftar');
    }

    public function test_unclassified_unit_damage_is_not_scored_as_light(): void
    {
        $user = $this->createUser('K3_SUPER', 'GGF-SUPER');
        $area = $this->createArea('Workshop', 'GGF-REP-01');
        $this->createIncident($user, $area, 'INS/TEST/UNKNOWN', null);

        $response = $this
            ->withToken($this->createToken($user))
            ->getJson('/api/dashboard/incidents/map-hotspots');

        $response
            ->assertOk()
            ->assertJsonPath('areas.0.totalScore', 0)
            ->assertJsonPath('areas.0.severityCounts.RINGAN', 0)
            ->assertJsonPath('areas.0.unclassifiedCount', 1)
            ->assertJsonPath('areas.0.incidents.0.severity', 'TIDAK_TERCATAT')
            ->assertJsonPath('analytics.actualUnitDamage.TIDAK_TERCATAT', 1);
    }

    public function test_dashboard_returns_incident_level_coordinates_for_map_points(): void
    {
        $user = $this->createUser('K3_SUPER', 'GGF-SUPER');
        $area = $this->createArea('Workshop', 'GGF-REP-01');
        $incident = $this->createIncident(
            $user,
            $area,
            'INS/TEST/GPS',
            'BERAT'
        );
        $incident->update([
            'latitude' => -5.1234567,
            'longitude' => 105.7654321,
        ]);

        $response = $this
            ->withToken($this->createToken($user))
            ->getJson('/api/dashboard/incidents/map-hotspots');

        $response
            ->assertOk()
            ->assertJsonPath('areas.0.incidents.0.latitude', -5.1234567)
            ->assertJsonPath('areas.0.incidents.0.longitude', 105.7654321);
    }

    public function test_incident_creation_persists_optional_gps_coordinates(): void
    {
        $user = $this->createUser('EMPLOYEE', 'GGF-EMPLOYEE');
        $area = $this->createArea('Workshop', 'GGF-REP-01');

        $response = $this
            ->withToken($this->createToken($user))
            ->postJson('/api/incidents', [
                'incidentDate' => now()->toDateString(),
                'reportedTo' => 'Supervisor K3',
                'areaId' => $area->id,
                'areaName' => $area->area_name,
                'latitude' => -5.1234567,
                'longitude' => 105.7654321,
                'picName' => $area->k3_rep_name,
                'picNik' => $area->k3_rep_nik,
                'incidentType' => 'UNIT',
                'unitInfo' => [
                    'unitCode' => 'FLT-01',
                    'unitName' => 'Forklift',
                    'damageLevel' => 'RINGAN',
                ],
                'reporterId' => $user->user_code,
                'reporterName' => $user->name,
                'reporterNik' => $user->nik,
            ]);

        $response
            ->assertCreated()
            ->assertJsonPath('latitude', -5.1234567)
            ->assertJsonPath('longitude', 105.7654321);

        $this->assertDatabaseHas('incidents', [
            'id' => $response->json('id'),
            'latitude' => -5.1234567,
            'longitude' => 105.7654321,
        ]);
    }

    private function createUser(string $role, string $nik): User
    {
        return User::factory()->create([
            'user_code' => 'user-'.$nik,
            'nik' => $nik,
            'role' => $role,
        ]);
    }

    private function createArea(string $name, string $repNik): MasterArea
    {
        return MasterArea::query()->create([
            'area_code' => 'AREA-'.Str::upper(Str::random(6)),
            'area_name' => $name,
            'location' => 'Lokasi '.$name,
            'latitude' => -5.2,
            'longitude' => 105.1,
            'k3_rep_name' => 'K3 Rep',
            'k3_rep_nik' => $repNik,
            'k3_rep_email' => 'rep@example.com',
            'status' => 'ACTIVE',
        ]);
    }

    private function createIncident(
        User $reporter,
        MasterArea $area,
        string $code,
        ?string $damageLevel
    ): Incident {
        return Incident::query()->create([
            'incident_code' => $code,
            'incident_date' => now()->toDateString(),
            'reported_to' => 'K3 Rep',
            'area_id' => $area->id,
            'area_name' => $area->area_name,
            'pic_name' => $area->k3_rep_name,
            'pic_nik' => $area->k3_rep_nik,
            'incident_type' => 'UNIT',
            'unit_name' => 'Forklift',
            'damage_level' => $damageLevel,
            'status' => 'PENDING_APPROVAL',
            'reporter_id' => $reporter->user_code,
            'reporter_name' => $reporter->name,
            'reporter_nik' => $reporter->nik,
            'cause_type' => 'Kondisi unit',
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
