<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\IncidentDocumentResource;
use App\Models\Incident;
use App\Models\MasterArea;
use Illuminate\Http\Request;
use Illuminate\Support\Collection;

class DashboardController extends Controller
{
    /**
     * Aggregate incident hotspots for the interactive Leaflet map.
     *
     * The endpoint only returns areas that have at least one matching incident.
     * Each area includes its stored polygon boundary so the frontend can draw
     * a perimeter around the affected area instead of a circular marker.
     */
    public function incidentMapHotspots(Request $request)
    {
        $data = $request->validate([
            'area_id' => ['nullable', 'uuid', 'exists:master_areas,id'],
            'status' => ['nullable', 'in:PENDING_APPROVAL,APPROVED'],
            'severity' => ['nullable', 'in:RINGAN,SEDANG,PARAH'],
            'min_frequency' => ['nullable', 'integer', 'min:1'],
            'frequency' => ['nullable', 'integer', 'min:1'],
            'start_date' => ['nullable', 'date'],
            'end_date' => ['nullable', 'date', 'after_or_equal:start_date'],
        ]);

        $user = $request->user();

        $areas = MasterArea::query()
            ->whereNotNull('latitude')
            ->whereNotNull('longitude')
            ->when(
                $data['area_id'] ?? null,
                fn ($query, $areaId) => $query->whereKey($areaId)
            )
            ->when(
                $user?->role === 'K3_REP',
                fn ($query) => $query->where('k3_rep_nik', $user->nik)
            )
            ->orderBy('area_name')
            ->get();

        $incidents = Incident::query()
            ->with('documents')
            ->whereIn('area_id', $areas->pluck('id'))
            ->when(
                $data['status'] ?? null,
                fn ($query, $status) => $query->where('status', $status)
            )
            ->when(
                $data['start_date'] ?? null,
                fn ($query, $date) => $query->whereDate('incident_date', '>=', $date)
            )
            ->when(
                $data['end_date'] ?? null,
                fn ($query, $date) => $query->whereDate('incident_date', '<=', $date)
            )
            ->when(
                $data['severity'] ?? null,
                fn ($query, $severity) => $this->applySeverityFilter($query, $severity)
            )
            ->orderByDesc('incident_date')
            ->orderByDesc('created_at')
            ->get([
                'id',
                'area_id',
                'incident_code',
                'incident_date',
                'incident_type',
                'victim_name',
                'unit_name',
                'chronology',
                'damage_level',
                'status',
                'reporter_id',
                'reporter_name',
                'reporter_nik',
            ]);

        $groupedIncidents = $incidents->groupBy('area_id');
        $hotspots = [];

        foreach ($areas as $area) {
            /** @var Collection<int, Incident> $rows */
            $rows = $groupedIncidents->get($area->id, collect());

            if ($rows->isEmpty()) {
                continue;
            }

            $severityCounts = [
                'RINGAN' => 0,
                'SEDANG' => 0,
                'PARAH' => 0,
            ];

            foreach ($rows as $incident) {
                $severityCounts[$this->severityForDamageLevel($incident->damage_level)]++;
            }

            $maxSeverity = $severityCounts['PARAH'] > 0
                ? 'PARAH'
                : ($severityCounts['SEDANG'] > 0 ? 'SEDANG' : 'RINGAN');

            $lastIncidentDate = $rows
                ->map(fn (Incident $incident) => $incident->incident_date?->toDateString())
                ->filter()
                ->max();

            $hotspots[] = [
                'id' => $area->id,
                'areaCode' => $area->area_code,
                'areaName' => $area->area_name,
                'location' => $area->location,
                'description' => $area->description,
                'latitude' => (float) $area->latitude,
                'longitude' => (float) $area->longitude,
                'boundary' => $area->boundary ?? [],
                'isActive' => $area->status === 'ACTIVE',
                'totalIncidents' => $rows->count(),
                'totalScore' => ($severityCounts['PARAH'] * 3)
                    + ($severityCounts['SEDANG'] * 2)
                    + $severityCounts['RINGAN'],
                'maxSeverity' => $maxSeverity,
                'lastIncidentDate' => $lastIncidentDate,
                'severityCounts' => $severityCounts,
                'incidents' => $rows
                    ->map(fn (Incident $incident) => [
                        'id' => $incident->id,
                        'incidentCode' => $incident->incident_code,
                        'incidentDate' => $incident->incident_date?->toDateString(),
                        'incidentType' => $incident->incident_type,
                        'victimName' => $incident->victim_name,
                        'unitName' => $incident->unit_name,
                        'chronology' => $incident->chronology,
                        'damageLevel' => $incident->damage_level,
                        'severity' => $this->severityForDamageLevel($incident->damage_level),
                        'status' => $incident->status,
                        'documents' => IncidentDocumentResource::collection(
                            $incident->documents
                        )->resolve(),
                    ])
                    ->values()
                    ->all(),
            ];
        }

        $frequency = $data['frequency'] ?? null;
        $minFrequency = $data['min_frequency'] ?? null;

        if ($frequency !== null) {
            $hotspots = array_values(array_filter(
                $hotspots,
                fn (array $hotspot) => $hotspot['totalIncidents'] === (int) $frequency
            ));
        } elseif ($minFrequency !== null) {
            $hotspots = array_values(array_filter(
                $hotspots,
                fn (array $hotspot) => $hotspot['totalIncidents'] >= (int) $minFrequency
            ));
        }

        usort($hotspots, function (array $left, array $right): int {
            return [$right['totalIncidents'], $left['areaName']]
                <=> [$left['totalIncidents'], $right['areaName']];
        });

        $hotspotIds = array_column($hotspots, 'id');
        $filteredIncidents = $incidents->whereIn('area_id', $hotspotIds);

        $uniqueReporters = $filteredIncidents
            ->map(fn (Incident $incident) => $incident->reporter_id.'|'.$incident->reporter_name.'|'.$incident->reporter_nik)
            ->unique()
            ->count();

        $topArea = $hotspots[0] ?? null;

        return response()->json([
            'generatedAt' => now()->toIso8601String(),
            'summary' => [
                'totalIncidents' => array_sum(array_column($hotspots, 'totalIncidents')),
                'uniqueReporters' => $uniqueReporters,
                'guestReports' => $filteredIncidents
                    ->where('reporter_id', 'guest')
                    ->count(),
                'topArea' => $topArea
                    ? [
                        'id' => $topArea['id'],
                        'name' => $topArea['areaName'],
                        'count' => $topArea['totalIncidents'],
                    ]
                    : null,
            ],
            'areas' => $hotspots,
        ]);
    }

    /**
     * Map the legacy damage levels to map severity labels.
     */
    private function severityForDamageLevel(?string $damageLevel): string
    {
        return match ($damageLevel) {
            'BERAT', 'PARAH' => 'PARAH',
            'SEDANG' => 'SEDANG',
            default => 'RINGAN',
        };
    }

    /**
     * Apply a severity filter to the incident query.
     */
    private function applySeverityFilter($query, string $severity): void
    {
        match ($severity) {
            'PARAH' => $query->where('damage_level', 'BERAT'),
            'SEDANG' => $query->where('damage_level', 'SEDANG'),
            'RINGAN' => $query->where(function ($nested) {
                $nested->where('damage_level', 'RINGAN')
                    ->orWhereNull('damage_level');
            }),
        };
    }
}
