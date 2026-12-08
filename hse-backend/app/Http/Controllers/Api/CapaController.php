<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\CapaLogResource;
use App\Http\Resources\CapaResource;
use App\Models\Capa;
use App\Models\Incident;
use App\Services\CapaManager;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

class CapaController extends Controller
{
    public function __construct(private readonly CapaManager $capaManager) {}

    /**
     * List CAPA records.
     */
    public function index(Request $request)
    {
        $query = Capa::query();

        if ($status = $request->query('status')) {
            $query->where('status', $status);
        }

        if ($department = $request->query('department')) {
            $query->where('department', $department);
        }

        if ($priority = $request->query('priority')) {
            $query->where('priority', $priority);
        }

        if ($assigneeId = $request->query('assigneeId')) {
            $query->where('assignee_id', $assigneeId);
        }

        if ($incidentId = $request->query('incidentId')) {
            $query->where('incident_id', $incidentId);
        }

        if ($from = $request->query('dateFrom')) {
            $query->whereDate('created_at', '>=', $from);
        }

        if ($to = $request->query('dateTo')) {
            $query->whereDate('created_at', '<=', $to);
        }

        if ($search = $request->query('search')) {
            $term = '%'.mb_strtolower($search).'%';
            $query->where(function ($q) use ($term) {
                $q->whereRaw('LOWER(capa_code) LIKE ?', [$term])
                    ->orWhereRaw('LOWER(description) LIKE ?', [$term])
                    ->orWhereRaw('LOWER(incident_code) LIKE ?', [$term]);
            });
        }

        return response()->json(
            CapaResource::collection(
                $query->with('logs')->orderByDesc('created_at')->get()
            )->resolve()
        );
    }

    /**
     * Create a CAPA.
     */
    public function store(Request $request)
    {
        $data = $request->validate([
            'incidentId' => ['nullable', 'string', 'max:100'],
            'incidentCode' => ['nullable', 'string', 'max:100'],
            'description' => ['required', 'string'],
            'dueDate' => ['required', 'date'],
            'department' => ['required', 'string', 'max:255'],
            'priority' => ['sometimes', 'in:HIGH,MEDIUM,LOW'],
            'createdBy' => ['nullable', 'string', 'max:255'],
            'actorRole' => ['nullable', 'string', 'max:50'],
        ]);

        $incident = ! empty($data['incidentId'])
            ? Incident::query()->find($data['incidentId'])
            : null;

        $capa = $this->capaManager->create([
            'incident_id' => $incident?->id,
            'incident_code' => $data['incidentCode'] ?? $incident?->incident_code,
            'description' => $data['description'],
            'due_date' => $data['dueDate'],
            'department' => $data['department'],
            'priority' => $data['priority'] ?? 'MEDIUM',
            'created_by' => $data['createdBy'] ?? $request->user()?->name,
            'actor_role' => $data['actorRole'] ?? $request->user()?->role,
        ]);

        return response()->json((new CapaResource($capa))->resolve(), 201);
    }

    /**
     * Show a CAPA with its audit logs.
     */
    public function show(Capa $capa)
    {
        return response()->json(
            (new CapaResource($capa->load('logs')))->resolve()
        );
    }

    /**
     * Update CAPA details.
     */
    public function update(Request $request, Capa $capa)
    {
        $data = $request->validate([
            'description' => ['sometimes', 'string'],
            'dueDate' => ['sometimes', 'date'],
            'department' => ['sometimes', 'string', 'max:255'],
            'priority' => ['sometimes', 'in:HIGH,MEDIUM,LOW'],
        ]);

        $capa->update([
            'description' => $data['description'] ?? $capa->description,
            'due_date' => $data['dueDate'] ?? $capa->due_date,
            'department' => $data['department'] ?? $capa->department,
            'priority' => $data['priority'] ?? $capa->priority,
        ]);

        return response()->json((new CapaResource($capa->fresh('logs')))->resolve());
    }

    /**
     * Delete a CAPA.
     */
    public function destroy(Capa $capa)
    {
        $capa->delete();

        return response()->json(['message' => 'CAPA deleted.']);
    }

    /**
     * Delegate a CAPA to an executor.
     */
    public function delegate(Request $request, Capa $capa)
    {
        if (! in_array($capa->status, ['OPEN', 'DELEGATED'], true)) {
            abort(422, "CAPA hanya dapat ditugaskan saat status OPEN atau DELEGATED, saat ini {$capa->status}.");
        }

        $data = $request->validate([
            'assigneeId' => ['required', 'string', 'max:50'],
            'assigneeName' => ['required', 'string', 'max:255'],
            'actorName' => ['nullable', 'string', 'max:255'],
            'actorRole' => ['nullable', 'string', 'max:50'],
            'notes' => ['nullable', 'string'],
        ]);

        $actorName = $data['actorName'] ?? $request->user()?->name;

        $capa = $this->capaManager->transition($capa, 'DELEGATED', [
            'actor_name' => $actorName,
            'actor_role' => $data['actorRole'] ?? $request->user()?->role,
            'action' => 'Menugaskan CAPA ke '.$data['assigneeName'],
            'notes' => $data['notes'] ?? 'Ditugaskan oleh '.$actorName,
            'patch' => [
                'assignee_id' => $data['assigneeId'],
                'assignee_name' => $data['assigneeName'],
                'delegated_by' => $actorName,
                'delegated_at' => now(),
            ],
        ]);

        return response()->json((new CapaResource($capa))->resolve());
    }

    /**
     * Mark a delegated CAPA as started.
     */
    public function start(Request $request, Capa $capa)
    {
        $this->ensureStatus($capa, 'DELEGATED');

        $data = $request->validate([
            'actorName' => ['nullable', 'string', 'max:255'],
            'actorRole' => ['nullable', 'string', 'max:50'],
        ]);

        $capa = $this->capaManager->transition($capa, 'IN_PROGRESS', [
            'actor_name' => $data['actorName'] ?? $request->user()?->name,
            'actor_role' => $data['actorRole'] ?? $request->user()?->role,
            'action' => 'Memulai pengerjaan tugas CAPA',
            'notes' => 'Eksekutor mulai mengerjakan tindak lanjut di lapangan.',
        ]);

        return response()->json((new CapaResource($capa))->resolve());
    }

    /**
     * Submit evidence for a CAPA (data URL or uploaded photo).
     */
    public function submitEvidence(Request $request, Capa $capa)
    {
        $this->ensureStatus($capa, 'IN_PROGRESS');

        $data = $request->validate([
            'evidencePhotoUrl' => ['nullable', 'string'],
            'evidenceFileName' => ['nullable', 'string', 'max:255'],
            'evidenceNotes' => ['required', 'string'],
            'actorName' => ['nullable', 'string', 'max:255'],
            'actorRole' => ['nullable', 'string', 'max:50'],
            'photo' => ['nullable', 'file', 'image', 'max:5120'],
        ]);

        $photoUrl = $data['evidencePhotoUrl'] ?? null;
        $fileName = $data['evidenceFileName'] ?? null;

        if ($request->hasFile('photo')) {
            $path = $request->file('photo')->store('capa-evidence', 'public');
            $photoUrl = Storage::disk('public')->url($path);
            $fileName = $fileName ?? basename($path);
        }

        if (! $photoUrl) {
            return response()->json([
                'message' => 'Foto bukti wajib diunggah (file atau evidencePhotoUrl).',
            ], 422);
        }

        $capa = $this->capaManager->transition($capa, 'NEED_VERIFICATION', [
            'actor_name' => $data['actorName'] ?? $request->user()?->name,
            'actor_role' => $data['actorRole'] ?? $request->user()?->role,
            'action' => 'Mengunggah foto bukti tindak lanjut',
            'notes' => $data['evidenceNotes'],
            'patch' => [
                'evidence_photo_url' => $photoUrl,
                'evidence_file_name' => $fileName,
                'evidence_notes' => $data['evidenceNotes'],
                'submitted_at' => now(),
                'revision_note' => null,
            ],
        ]);

        return response()->json((new CapaResource($capa))->resolve());
    }

    /**
     * Approve submitted evidence and close the CAPA.
     */
    public function verify(Request $request, Capa $capa)
    {
        $this->ensureStatus($capa, 'NEED_VERIFICATION');

        $data = $request->validate([
            'notes' => ['nullable', 'string'],
            'actorName' => ['nullable', 'string', 'max:255'],
            'actorRole' => ['nullable', 'string', 'max:50'],
        ]);

        $actorName = $data['actorName'] ?? $request->user()?->name;

        $capa = $this->capaManager->transition($capa, 'CLOSED', [
            'actor_name' => $actorName,
            'actor_role' => $data['actorRole'] ?? $request->user()?->role,
            'action' => 'Verifikasi foto bukti disetujui',
            'notes' => $data['notes'] ?? 'Tindak lanjut dinyatakan sesuai standar K3.',
            'patch' => [
                'verified_by' => $actorName,
                'verified_at' => now(),
                'revision_note' => null,
            ],
        ]);

        return response()->json((new CapaResource($capa))->resolve());
    }

    /**
     * Reject submitted evidence and request a revision.
     */
    public function reject(Request $request, Capa $capa)
    {
        $this->ensureStatus($capa, 'NEED_VERIFICATION');

        $data = $request->validate([
            'revisionNote' => ['required', 'string'],
            'actorName' => ['nullable', 'string', 'max:255'],
            'actorRole' => ['nullable', 'string', 'max:50'],
        ]);

        $capa = $this->capaManager->transition($capa, 'IN_PROGRESS', [
            'actor_name' => $data['actorName'] ?? $request->user()?->name,
            'actor_role' => $data['actorRole'] ?? $request->user()?->role,
            'action' => 'Menolak hasil & meminta revisi pengerjaan',
            'notes' => $data['revisionNote'],
            'patch' => [
                'revision_note' => $data['revisionNote'],
            ],
        ]);

        return response()->json((new CapaResource($capa))->resolve());
    }

    /**
     * List CAPA tasks assigned to the current user (or all for K3 Super).
     */
    public function myTasks(Request $request)
    {
        $user = $request->user();
        $query = Capa::query()->whereNotNull('assignee_id');

        if ($request->has('assigneeId')) {
            $query->where('assignee_id', $request->query('assigneeId'));
        } elseif ($user?->role !== 'K3_SUPER') {
            $query->where('assignee_id', $user?->user_code ?: (string) $user?->id);
        }

        if ($status = $request->query('status')) {
            $query->where('status', $status);
        }

        return response()->json(
            CapaResource::collection(
                $query->orderBy('due_date')->get()
            )->resolve()
        );
    }

    /**
     * List audit logs for a CAPA.
     */
    public function logs(Capa $capa)
    {
        return response()->json(
            CapaLogResource::collection(
                $capa->logs()->orderBy('timestamp')->get()
            )->resolve()
        );
    }

    /**
     * Aggregate CAPA statistics for dashboards.
     */
    public function stats()
    {
        $byStatus = Capa::query()
            ->select('status', DB::raw('count(*) as total'))
            ->groupBy('status')
            ->pluck('total', 'status');

        $byDepartment = Capa::query()
            ->select('department', DB::raw('count(*) as total'))
            ->groupBy('department')
            ->pluck('total', 'department');

        $byPriority = Capa::query()
            ->select('priority', DB::raw('count(*) as total'))
            ->groupBy('priority')
            ->pluck('total', 'priority');

        return response()->json([
            'total' => Capa::query()->count(),
            'open' => Capa::query()->whereNotIn('status', ['CLOSED'])->count(),
            'closed' => Capa::query()->where('status', 'CLOSED')->count(),
            'overdue' => Capa::query()
                ->whereDate('due_date', '<', now()->toDateString())
                ->where('status', '!=', 'CLOSED')
                ->count(),
            'byStatus' => $byStatus,
            'byDepartment' => $byDepartment,
            'byPriority' => $byPriority,
        ]);
    }

    private function ensureStatus(Capa $capa, string $expected): void
    {
        if ($capa->status !== $expected) {
            abort(422, "Status CAPA harus {$expected}, saat ini {$capa->status}.");
        }
    }
}
