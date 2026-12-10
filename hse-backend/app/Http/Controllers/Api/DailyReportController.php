<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\DailyReportResource;
use App\Models\DailyReport;
use App\Support\SequenceNumber;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class DailyReportController extends Controller
{
    /**
     * List daily reports.
     */
    public function index(Request $request)
    {
        $query = DailyReport::query()->with('tasks');

        if ($authorNik = $request->query('authorNik')) {
            $query->where('author_nik', $authorNik);
        }

        if ($department = $request->query('department')) {
            $query->where('department', $department);
        }

        if ($from = $request->query('dateFrom')) {
            $query->whereDate('report_date', '>=', $from);
        }

        if ($to = $request->query('dateTo')) {
            $query->whereDate('report_date', '<=', $to);
        }

        if ($search = $request->query('search')) {
            $term = '%'.mb_strtolower($search).'%';
            $query->where(function ($q) use ($term) {
                $q->whereRaw('LOWER(report_code) LIKE ?', [$term])
                    ->orWhereRaw('LOWER(author_name) LIKE ?', [$term])
                    ->orWhereRaw('LOWER(summary) LIKE ?', [$term]);
            });
        }

        return response()->json(
            DailyReportResource::collection(
                $query->orderByDesc('report_date')->get()
            )->resolve()
        );
    }

    /**
     * Create a daily report.
     */
    public function store(Request $request)
    {
        $data = $this->validateReport($request);

        $report = DB::transaction(function () use ($data) {
            $reportCode = SequenceNumber::make(
                'DR',
                DailyReport::query()->pluck('report_code'),
                $data['reportDate'],
                3
            );

            $report = DailyReport::query()->create([
                'report_code' => $reportCode,
                'report_date' => $data['reportDate'],
                'author_name' => $data['authorName'],
                'author_nik' => $data['authorNik'],
                'department' => $data['department'],
                'shift' => $data['shift'],
                'report_format' => $data['reportFormat'] ?? 'legacy',
                'summary' => $data['summary'] ?? null,
                'issues' => $data['issues'] ?? null,
                'next_day_plan' => $data['nextDayPlan'] ?? null,
            ]);

            $this->replaceTasks($report, $data['tasks'] ?? []);

            return $report;
        });

        return response()->json(
            (new DailyReportResource($report->load('tasks')))->resolve(),
            201
        );
    }

    /**
     * Show a daily report.
     */
    public function show(DailyReport $dailyReport)
    {
        return response()->json(
            (new DailyReportResource($dailyReport->load('tasks')))->resolve()
        );
    }

    /**
     * Update a daily report.
     */
    public function update(Request $request, DailyReport $dailyReport)
    {
        $data = $request->validate([
            'reportDate' => ['sometimes', 'date'],
            'authorName' => ['sometimes', 'string', 'max:255'],
            'authorNik' => ['sometimes', 'string', 'max:50'],
            'department' => ['sometimes', 'string', 'max:255'],
            'shift' => ['sometimes', 'string', 'max:255'],
            'reportFormat' => ['sometimes', 'in:legacy,sections'],
            'summary' => ['sometimes', 'nullable', 'string'],
            'issues' => ['sometimes', 'nullable', 'string'],
            'nextDayPlan' => ['sometimes', 'nullable', 'string'],
            'tasks' => ['sometimes', 'array'],
            'tasks.*.timeSlot' => ['required_with:tasks', 'string', 'max:100'],
            'tasks.*.activity' => ['required_with:tasks', 'string'],
            'tasks.*.location' => ['required_with:tasks', 'string', 'max:255'],
            'tasks.*.status' => ['required_with:tasks', 'in:SELESAI,PROGRES,TERTUNDA'],
        ]);

        $attributes = [];

        foreach ([
            'reportDate' => 'report_date',
            'authorName' => 'author_name',
            'authorNik' => 'author_nik',
            'department' => 'department',
            'shift' => 'shift',
            'reportFormat' => 'report_format',
            'summary' => 'summary',
            'issues' => 'issues',
            'nextDayPlan' => 'next_day_plan',
        ] as $input => $column) {
            if (array_key_exists($input, $data)) {
                $attributes[$column] = $data[$input];
            }
        }

        DB::transaction(function () use ($dailyReport, $attributes, $data) {
            $dailyReport->update($attributes);

            if (array_key_exists('tasks', $data)) {
                $dailyReport->tasks()->delete();
                $this->replaceTasks($dailyReport, $data['tasks']);
            } elseif ($dailyReport->report_format === 'sections') {
                // Laporan format ringkasan tidak memakai rincian aktivitas per jam.
                $dailyReport->tasks()->delete();
            }
        });

        return response()->json(
            (new DailyReportResource($dailyReport->fresh('tasks')))->resolve()
        );
    }

    /**
     * Delete a daily report.
     */
    public function destroy(DailyReport $dailyReport)
    {
        $dailyReport->delete();

        return response()->json(['message' => 'Daily report deleted.']);
    }

    /**
     * @return array<string, mixed>
     */
    private function validateReport(Request $request): array
    {
        return $request->validate([
            'reportDate' => ['required', 'date'],
            'authorName' => ['required', 'string', 'max:255'],
            'authorNik' => ['required', 'string', 'max:50'],
            'department' => ['required', 'string', 'max:255'],
            'shift' => ['required', 'string', 'max:255'],
            'reportFormat' => ['sometimes', 'in:legacy,sections'],
            'summary' => ['nullable', 'string'],
            'issues' => ['nullable', 'string'],
            'nextDayPlan' => ['nullable', 'string'],
            'tasks' => ['exclude_if:reportFormat,sections', 'required', 'array', 'min:1'],
            'tasks.*.timeSlot' => ['required_with:tasks', 'string', 'max:100'],
            'tasks.*.activity' => ['required_with:tasks', 'string'],
            'tasks.*.location' => ['required_with:tasks', 'string', 'max:255'],
            'tasks.*.status' => ['required_with:tasks', 'in:SELESAI,PROGRES,TERTUNDA'],
        ]);
    }

    /**
     * @param  array<int, array<string, mixed>>  $tasks
     */
    private function replaceTasks(DailyReport $report, array $tasks): void
    {
        foreach ($tasks as $index => $task) {
            $report->tasks()->create([
                'time_slot' => $task['timeSlot'],
                'activity' => $task['activity'],
                'location' => $task['location'],
                'status' => $task['status'],
                'sort_order' => $index,
            ]);
        }
    }
}
