<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\IncidentDocumentResource;
use App\Models\Capa;
use App\Models\Incident;
use App\Models\MasterArea;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Collection;

class DashboardController extends Controller
{
    /**
     * Aggregate filtered incident analytics and hotspots for the command center.
     *
     * Areas with matching incidents are always returned. When the filter yields
     * no incidents at all, every accessible area is still returned with zeroed
     * counters so the dashboard and map keep their full UI instead of going blank.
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
            'latest_page' => ['nullable', 'integer', 'min:1'],
        ]);

        $user = $request->user();

        $accessibleAreas = MasterArea::query()
            ->when(
                $user?->role === 'K3_REP',
                fn ($query) => $query->where('k3_rep_nik', $user->nik)
            );

        $areas = (clone $accessibleAreas)
            ->when(
                $data['area_id'] ?? null,
                fn ($query, $areaId) => $query->whereKey($areaId)
            )
            ->orderBy('area_name')
            ->get();

        $incidents = Incident::query()
            ->with([
                'documents',
                'area:id,location',
                'reporter:user_code,department',
                'departmentRecord:id,name',
            ])
            ->when(
                $user?->role === 'K3_REP',
                fn ($query) => $query->whereIn(
                    'area_id',
                    (clone $accessibleAreas)->select('id')
                )
            )
            ->when(
                $data['area_id'] ?? null,
                fn ($query, $areaId) => $query->where('area_id', $areaId)
            )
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
                'area_name',
                'department_id',
                'latitude',
                'longitude',
                'incident_code',
                'incident_date',
                'incident_type',
                'victim_name',
                'injury_part',
                'unit_name',
                'chronology',
                'damage_level',
                'status',
                'reporter_id',
                'reporter_name',
                'reporter_nik',
                'cause_type',
                'approved_at',
                'created_at',
                'updated_at',
            ]);

        $frequency = $data['frequency'] ?? null;
        $minFrequency = $data['min_frequency'] ?? null;
        if ($frequency !== null || $minFrequency !== null) {
            $countsByArea = $incidents
                ->whereNotNull('area_id')
                ->countBy('area_id');
            $matchingAreaIds = $countsByArea
                ->filter(function (int $count) use ($frequency, $minFrequency): bool {
                    if ($frequency !== null) {
                        return $count === (int) $frequency;
                    }

                    return $count >= (int) $minFrequency;
                })
                ->keys();
            $incidents = $incidents
                ->filter(fn (Incident $incident) => $matchingAreaIds->contains($incident->area_id))
                ->values();
        }

        $groupedIncidents = $incidents->groupBy('area_id');
        $hotspots = [];
        $includeEmptyAreas = $incidents->isEmpty();

        foreach ($areas as $area) {
            /** @var Collection<int, Incident> $rows */
            $rows = $groupedIncidents->get($area->id, collect());

            if ($rows->isEmpty() && ! $includeEmptyAreas) {
                continue;
            }

            $severityCounts = [
                'RINGAN' => 0,
                'SEDANG' => 0,
                'PARAH' => 0,
            ];
            $unclassifiedCount = 0;

            foreach ($rows as $incident) {
                $severity = $this->severityForDamageLevel($incident->damage_level);
                if ($severity === null) {
                    $unclassifiedCount++;

                    continue;
                }

                $severityCounts[$severity]++;
            }

            $maxSeverity = $severityCounts['PARAH'] > 0
                ? 'PARAH'
                : ($severityCounts['SEDANG'] > 0
                    ? 'SEDANG'
                    : ($severityCounts['RINGAN'] > 0 ? 'RINGAN' : null));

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
                'latitude' => $area->latitude,
                'longitude' => $area->longitude,
                'boundary' => $area->boundary ?? [],
                'isActive' => $area->status === 'ACTIVE',
                'totalIncidents' => $rows->count(),
                'totalScore' => ($severityCounts['PARAH'] * 3)
                    + ($severityCounts['SEDANG'] * 2)
                    + $severityCounts['RINGAN'],
                'maxSeverity' => $maxSeverity,
                'lastIncidentDate' => $lastIncidentDate,
                'severityCounts' => $severityCounts,
                'unclassifiedCount' => $unclassifiedCount,
                'incidents' => $rows
                    ->map(fn (Incident $incident) => [
                        'id' => $incident->id,
                        'incidentCode' => $incident->incident_code,
                        'incidentDate' => $incident->incident_date?->toDateString(),
                        'latitude' => $incident->latitude,
                        'longitude' => $incident->longitude,
                        'incidentType' => $incident->incident_type,
                        'victimName' => $incident->victim_name,
                        'unitName' => $incident->unit_name,
                        'chronology' => $incident->chronology,
                        'damageLevel' => $incident->damage_level,
                        'severity' => $this->severityForDamageLevel($incident->damage_level) ?? 'TIDAK_TERCATAT',
                        'status' => $incident->status,
                        'documents' => IncidentDocumentResource::collection(
                            $incident->documents
                        )->resolve(),
                    ])
                    ->values()
                    ->all(),
            ];
        }

        usort($hotspots, function (array $left, array $right): int {
            return [$right['totalIncidents'], $left['areaName']]
                <=> [$left['totalIncidents'], $right['areaName']];
        });

        $mapAreaIds = $areas->pluck('id');
        $filteredIncidents = $incidents
            ->whereIn('area_id', $mapAreaIds)
            ->values();

        $uniqueReporters = $filteredIncidents
            ->map(fn (Incident $incident) => $incident->reporter_id.'|'.$incident->reporter_name.'|'.$incident->reporter_nik)
            ->unique()
            ->count();

        $topArea = collect($hotspots)->first(
            fn (array $hotspot) => $hotspot['totalIncidents'] > 0
        );
        $linkedCapas = Capa::query()
            ->whereIn('incident_id', $incidents->pluck('id'))
            ->with('logs:id,capa_id,action,timestamp')
            ->get([
                'id',
                'capa_code',
                'incident_id',
                'incident_code',
                'description',
                'due_date',
                'priority',
                'status',
                'assignee_name',
            ]);
        $analytics = $this->buildCommandCenterAnalytics(
            $incidents,
            $linkedCapas,
            (int) ($data['latest_page'] ?? 1)
        );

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
            'analytics' => $analytics,
        ]);
    }

    /**
     * Build filtered dashboard summaries on the server so incident records are
     * not transferred to the client for analytics calculations.
     *
     * @param  Collection<int, Incident>  $incidents
     * @param  Collection<int, Capa>  $capas
     * @return array<string, mixed>
     */
    private function buildCommandCenterAnalytics(
        Collection $incidents,
        Collection $capas,
        int $latestPage
    ): array {
        $total = $incidents->count();
        $uniqueReporters = $incidents
            ->map(fn (Incident $incident) => $incident->reporter_id.'|'.$incident->reporter_name.'|'.$incident->reporter_nik)
            ->unique()
            ->count();
        $guestReports = $incidents->where('reporter_id', 'guest')->count();
        $byDate = $incidents
            ->groupBy(fn (Incident $incident) => $incident->incident_date?->toDateString())
            ->map(fn (Collection $rows, ?string $date) => [
                'date' => $date,
                'total' => $rows->count(),
            ])
            ->sortBy('date')
            ->values();

        $byLocation = $this->rankIncidents(
            $incidents,
            fn (Incident $incident) => $incident->area?->location ?: $incident->area_name
        );
        $byArea = $this->rankIncidents(
            $incidents,
            fn (Incident $incident) => $incident->area_name ?: 'Area tidak tercatat'
        );
        $employeeIncidents = $incidents
            ->filter(fn (Incident $incident) => $incident->reporter_id !== 'guest');
        $departmentGroups = $employeeIncidents->groupBy(
            fn (Incident $incident) => $incident->departmentRecord?->name
                ?: ($incident->reporter?->department ?: 'Departemen tidak tercatat')
        );
        $departments = $departmentGroups
            ->map(fn (Collection $rows, string $department) => [
                'department' => $department,
                'incidents' => $rows->count(),
                'reporters' => $rows
                    ->map(fn (Incident $incident) => $incident->reporter_id.'|'.$incident->reporter_name.'|'.$incident->reporter_nik)
                    ->unique()
                    ->count(),
            ])
            ->sortByDesc('incidents')
            ->values();
        $reporters = $incidents
            ->groupBy(fn (Incident $incident) => $incident->reporter_id.'|'.$incident->reporter_name.'|'.$incident->reporter_nik)
            ->map(fn (Collection $rows) => [
                'name' => $rows->first()->reporter_name ?: 'Pelapor tidak tercatat',
                'total' => $rows->count(),
            ])
            ->sortByDesc('total')
            ->take(8)
            ->values();

        $topArea = $incidents
            ->groupBy(fn (Incident $incident) => $incident->area_id ?: $incident->area_name)
            ->map(fn (Collection $rows) => [
                'name' => $rows->first()->area_name ?: 'Area tidak tercatat',
                'count' => $rows->count(),
            ])
            ->sortByDesc('count')
            ->first();

        $pending = $incidents->where('status', 'PENDING_APPROVAL');
        $approved = $incidents->where('status', 'APPROVED');
        $approvalDurations = $approved
            ->filter(fn (Incident $incident) => $incident->created_at && $incident->approved_at
                && $incident->approved_at->greaterThanOrEqualTo($incident->created_at))
            ->map(fn (Incident $incident) => $incident->created_at->diffInMinutes($incident->approved_at) / 60);
        $today = Carbon::today();
        $agingBuckets = [
            ['key' => '0-7 hari', 'total' => 0],
            ['key' => '8-30 hari', 'total' => 0],
            ['key' => '>30 hari', 'total' => 0],
        ];
        foreach ($pending as $incident) {
            if (! $incident->incident_date) {
                continue;
            }

            $age = max(0, $incident->incident_date->diffInDays($today, false));
            $bucketIndex = $age <= 7 ? 0 : ($age <= 30 ? 1 : 2);
            $agingBuckets[$bucketIndex]['total']++;
        }

        $unitIncidents = $incidents->filter(
            fn (Incident $incident) => in_array($incident->incident_type, ['UNIT', 'KORBAN_DAN_UNIT'], true)
        );
        $damageCounts = [
            'RINGAN' => $unitIncidents->where('damage_level', 'RINGAN')->count(),
            'SEDANG' => $unitIncidents->where('damage_level', 'SEDANG')->count(),
            'BERAT' => $unitIncidents->whereIn('damage_level', ['BERAT', 'PARAH'])->count(),
            'TIDAK_TERCATAT' => $unitIncidents->filter(fn (Incident $incident) => ! $incident->damage_level)->count(),
        ];
        $approvedIncidents = $approved;
        $causeCounts = $this->rankIncidents(
            $approvedIncidents->filter(fn (Incident $incident) => filled($incident->cause_type)),
            fn (Incident $incident) => $incident->cause_type
        );
        $repeatClusters = [
            'area' => $this->repeatClusters(
                $incidents,
                fn (Incident $incident) => $incident->area_id ?: $incident->area_name,
                fn (Incident $incident) => $incident->area_name ?: 'Area tidak tercatat'
            ),
            'category' => $this->repeatClusters(
                $incidents,
                fn (Incident $incident) => $incident->incident_type,
                fn (Incident $incident) => $incident->incident_type ?: 'Kategori tidak tercatat'
            ),
            'rootCause' => $this->repeatClusters(
                $approvedIncidents->filter(fn (Incident $incident) => filled($incident->cause_type)),
                fn (Incident $incident) => $incident->cause_type,
                fn (Incident $incident) => $incident->cause_type
            ),
            'equipment' => $this->repeatClusters(
                $incidents->filter(fn (Incident $incident) => filled($incident->unit_name)),
                fn (Incident $incident) => $incident->unit_name,
                fn (Incident $incident) => $incident->unit_name
            ),
        ];
        $capaStatusCounts = $capas->countBy('status');
        $priorityOrder = ['HIGH' => 0, 'MEDIUM' => 1, 'LOW' => 2];
        $overdueCapas = $capas
            ->filter(fn (Capa $capa) => $capa->status !== 'CLOSED'
                && $capa->due_date
                && $capa->due_date->lt($today))
            ->sort(function (Capa $left, Capa $right) use ($priorityOrder): int {
                return [
                    $priorityOrder[$left->priority] ?? 3,
                    $left->due_date?->toDateString(),
                ] <=> [
                    $priorityOrder[$right->priority] ?? 3,
                    $right->due_date?->toDateString(),
                ];
            });
        $revisionRequests = $capas
            ->flatMap(fn (Capa $capa) => $capa->logs)
            ->filter(fn ($log) => str_contains(mb_strtolower($log->action), 'revisi'))
            ->count();
        $capaByIncident = $capas->groupBy('incident_id');
        $latestPerPage = 5;
        $latestItems = $incidents
            ->sortByDesc(fn (Incident $incident) => $incident->created_at?->timestamp ?? 0)
            ->values();
        $latestTotal = $latestItems->count();
        $lastPage = max(1, (int) ceil($latestTotal / $latestPerPage));
        $latestPage = min($latestPage, $lastPage);
        $latestRows = $latestItems
            ->forPage($latestPage, $latestPerPage)
            ->map(fn (Incident $incident) => [
                'id' => $incident->id,
                'incidentCode' => $incident->incident_code,
                'incidentDate' => $incident->incident_date?->toDateString(),
                'areaName' => $incident->area_name,
                'location' => $incident->area?->location,
                'incidentType' => $incident->incident_type,
                'reporterName' => $incident->reporter_name,
                'reporterDepartment' => $incident->reporter?->department,
                'reporterType' => $incident->reporter_id === 'guest' ? 'GUEST' : 'EMPLOYEE',
                'status' => $incident->status,
                'damageLevel' => $incident->damage_level,
                'updatedAt' => $incident->updated_at?->toIso8601String(),
                'capaStatuses' => ($capaByIncident->get($incident->id, collect()))
                    ->pluck('status')
                    ->values(),
            ])
            ->values();
        $injuryTypes = ['KORBAN', 'KORBAN_DAN_UNIT'];
        $incidentTypeCounts = $this->rankIncidents(
            $incidents,
            fn (Incident $incident) => $incident->incident_type ?: 'Tipe tidak tercatat'
        );
        $injuryParts = $this->rankIncidents(
            $incidents->filter(fn (Incident $incident) => filled($incident->injury_part)),
            fn (Incident $incident) => $incident->injury_part
        );
        $equipment = $this->rankIncidents(
            $incidents->filter(fn (Incident $incident) => filled($incident->unit_name)),
            fn (Incident $incident) => $incident->unit_name
        );
        $reporterTypeCounts = [
            'EMPLOYEE' => $incidents->filter(fn (Incident $incident) => $incident->reporter_id !== 'guest')->count(),
            'GUEST' => $guestReports,
        ];
        $daysOfWeek = $incidents
            ->filter(fn (Incident $incident) => $incident->incident_date)
            ->groupBy(fn (Incident $incident) => $incident->incident_date->dayOfWeek)
            ->map(fn (Collection $rows, int $day) => [
                'dayOfWeek' => $day,
                'total' => $rows->count(),
            ])
            ->sortBy('dayOfWeek')
            ->values();
        $missingInjuryDetails = $incidents
            ->filter(fn (Incident $incident) => in_array($incident->incident_type, $injuryTypes, true)
                && (! filled($incident->victim_name) || ! filled($incident->injury_part)))
            ->count();
        $missingCauses = $approvedIncidents
            ->filter(fn (Incident $incident) => ! filled($incident->cause_type))
            ->count();
        $missingDocuments = $incidents
            ->filter(fn (Incident $incident) => $incident->documents->isEmpty())
            ->count();
        $weekdayNames = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];

        return [
            'overview' => [
                'totalIncidents' => $total,
                'uniqueReporters' => $uniqueReporters,
                'guestReports' => $guestReports,
                'pendingApproval' => $pending->count(),
                'approved' => $approved->count(),
                'criticalUnitDamage' => $damageCounts['BERAT'],
                'overdueCapas' => $overdueCapas->count(),
                'topArea' => $topArea,
            ],
            'trend' => $byDate,
            'rankings' => [
                'locations' => $byLocation->take(6)->values(),
                'areas' => $byArea->take(5)->values(),
                'departments' => $departments->values(),
                'reporters' => $reporters,
            ],
            'alerts' => [
                'criticalUnitDamage' => $damageCounts['BERAT'],
                'pendingApproval' => $pending->count(),
                'overdueCapas' => $overdueCapas->count(),
            ],
            'responseAging' => [
                'averageApprovalHours' => $approvalDurations->isEmpty()
                    ? null
                    : round($approvalDurations->avg(), 1),
                'approvalDurationSampleCount' => $approvalDurations->count(),
                'averageResponseHours' => null,
                'averageInvestigationHours' => null,
                'slaComplianceRate' => null,
                'agingBuckets' => $agingBuckets,
            ],
            'repeatClusters' => $repeatClusters,
            'actualUnitDamage' => $damageCounts,
            'rootCause' => [
                'byType' => $causeCounts->take(8)->values(),
                'missingCount' => $missingCauses,
            ],
            'capa' => [
                'total' => $capas->count(),
                'byStatus' => $capaStatusCounts,
                'overdue' => $overdueCapas->count(),
                'revisionRequests' => $revisionRequests,
                'effectivenessRate' => null,
                'reopenedCount' => null,
                'overdueItems' => $overdueCapas->take(8)->map(fn (Capa $capa) => [
                    'capaCode' => $capa->capa_code,
                    'incidentCode' => $capa->incident_code,
                    'description' => $capa->description,
                    'dueDate' => $capa->due_date?->toDateString(),
                    'priority' => $capa->priority,
                    'status' => $capa->status,
                    'assigneeName' => $capa->assignee_name,
                ])->values(),
            ],
            'exposure' => [
                'available' => false,
                'missingFields' => ['actual_work_hours', 'business_unit_hierarchy'],
            ],
            'supporting' => [
                'incidentTypes' => $incidentTypeCounts,
                'injuryParts' => $injuryParts->take(8)->values(),
                'equipment' => $equipment->take(8)->values(),
                'reporterTypes' => $reporterTypeCounts,
                'daysOfWeek' => $daysOfWeek
                    ->map(fn (array $day) => [
                        ...$day,
                        'label' => $weekdayNames[$day['dayOfWeek']],
                    ])
                    ->values(),
                'shiftDataAvailable' => false,
                'incidentHourAvailable' => false,
            ],
            'dataQuality' => [
                'pendingApproval' => $pending->count(),
                'missingRootCause' => $missingCauses,
                'missingDocumentation' => $missingDocuments,
                'missingInjuryDetails' => $missingInjuryDetails,
                'investigationRevisionCount' => null,
            ],
            'latest' => [
                'data' => $latestRows,
                'currentPage' => $latestPage,
                'lastPage' => $lastPage,
                'total' => $latestTotal,
                'perPage' => $latestPerPage,
            ],
        ];
    }

    /**
     * @param  Collection<int, Incident>  $incidents
     * @return Collection<int, array{name: string, total: int}>
     */
    private function rankIncidents(Collection $incidents, callable $label): Collection
    {
        return $incidents
            ->groupBy(fn (Incident $incident) => $label($incident))
            ->map(fn (Collection $rows, string $name) => [
                'name' => $name,
                'total' => $rows->count(),
            ])
            ->sortByDesc('total')
            ->values();
    }

    /**
     * @param  Collection<int, Incident>  $incidents
     * @return Collection<int, array{name: string, total: int, latestDate: ?string, windows: array<string, int>}>
     */
    private function repeatClusters(Collection $incidents, callable $key, callable $label): Collection
    {
        $today = Carbon::today();

        return $incidents
            ->groupBy(fn (Incident $incident) => $key($incident))
            ->filter(fn (Collection $rows) => $rows->count() > 1)
            ->map(function (Collection $rows) use ($label, $today): array {
                $latestDate = $rows
                    ->map(fn (Incident $incident) => $incident->incident_date?->toDateString())
                    ->filter()
                    ->max();

                $windows = collect([30, 90, 180])
                    ->mapWithKeys(fn (int $days) => [
                        (string) $days => $rows
                            ->filter(fn (Incident $incident) => $incident->incident_date
                                && $incident->incident_date->greaterThanOrEqualTo($today->copy()->subDays($days))
                                && $incident->incident_date->lessThanOrEqualTo($today))
                            ->count(),
                    ])
                    ->all();

                return [
                    'name' => $label($rows->first()),
                    'total' => $rows->count(),
                    'latestDate' => $latestDate,
                    'windows' => $windows,
                ];
            })
            ->sortByDesc('total')
            ->take(8)
            ->values();
    }

    /**
     * Map the legacy damage levels to map severity labels.
     */
    private function severityForDamageLevel(?string $damageLevel): ?string
    {
        return match ($damageLevel) {
            'BERAT', 'PARAH' => 'PARAH',
            'SEDANG' => 'SEDANG',
            'RINGAN' => 'RINGAN',
            default => null,
        };
    }

    /**
     * Apply a severity filter to the incident query.
     */
    private function applySeverityFilter($query, string $severity): void
    {
        match ($severity) {
            'PARAH' => $query->whereIn('damage_level', ['BERAT', 'PARAH']),
            'SEDANG' => $query->where('damage_level', 'SEDANG'),
            'RINGAN' => $query->where('damage_level', 'RINGAN'),
        };
    }
}
