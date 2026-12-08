<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\CapaResource;
use App\Http\Resources\InspectionResource;
use App\Models\Inspection;
use App\Services\CapaManager;
use App\Support\SequenceNumber;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class InspectionController extends Controller
{
    public function __construct(private readonly CapaManager $capaManager) {}

    /**
     * List inspections.
     */
    public function index(Request $request)
    {
        $query = Inspection::query()->with('items');

        if ($category = $request->query('category')) {
            $query->where('category', $category);
        }

        if ($areaId = $request->query('areaId')) {
            $query->where('area_id', $areaId);
        }

        if ($status = $request->query('status')) {
            $query->where('status', $status);
        }

        if ($from = $request->query('dateFrom')) {
            $query->whereDate('inspection_date', '>=', $from);
        }

        if ($to = $request->query('dateTo')) {
            $query->whereDate('inspection_date', '<=', $to);
        }

        if ($search = $request->query('search')) {
            $term = '%'.mb_strtolower($search).'%';
            $query->where(function ($q) use ($term) {
                $q->whereRaw('LOWER(inspection_code) LIKE ?', [$term])
                    ->orWhereRaw('LOWER(area_name) LIKE ?', [$term])
                    ->orWhereRaw('LOWER(inspector_name) LIKE ?', [$term]);
            });
        }

        return response()->json(
            InspectionResource::collection(
                $query->orderByDesc('created_at')->get()
            )->resolve()
        );
    }

    /**
     * Create an inspection report.
     */
    public function store(Request $request)
    {
        $data = $request->validate([
            'inspectionDate' => ['required', 'date'],
            'category' => ['required', 'in:SAFETY_PATROL,APAR_HYDRANT,AUDIT_5R'],
            'areaId' => ['required', 'uuid', 'exists:master_areas,id'],
            'areaName' => ['required', 'string', 'max:255'],
            'inspectorName' => ['required', 'string', 'max:255'],
            'inspectorNik' => ['required', 'string', 'max:50'],
            'items' => ['required', 'array', 'min:1'],
            'items.*.question' => ['required', 'string'],
            'items.*.answer' => ['required', 'in:AMAN,TIDAK_AMAN,NA'],
            'items.*.notes' => ['nullable', 'string'],
            'summaryNotes' => ['nullable', 'string'],
        ]);

        $inspection = DB::transaction(function () use ($data) {
            $inspectionCode = SequenceNumber::make(
                'INSP',
                Inspection::query()->pluck('inspection_code'),
                $data['inspectionDate'],
                3
            );

            $inspection = Inspection::query()->create([
                'inspection_code' => $inspectionCode,
                'inspection_date' => $data['inspectionDate'],
                'category' => $data['category'],
                'area_id' => $data['areaId'],
                'area_name' => $data['areaName'],
                'inspector_name' => $data['inspectorName'],
                'inspector_nik' => $data['inspectorNik'],
                'summary_notes' => $data['summaryNotes'] ?? null,
                'status' => $this->statusFor($data['items']),
            ]);

            $this->replaceItems($inspection, $data['items']);

            return $inspection;
        });

        return response()->json(
            (new InspectionResource($inspection->load('items')))->resolve(),
            201
        );
    }

    /**
     * Show an inspection report.
     */
    public function show(Inspection $inspection)
    {
        return response()->json(
            (new InspectionResource($inspection->load('items')))->resolve()
        );
    }

    /**
     * Update an inspection report.
     */
    public function update(Request $request, Inspection $inspection)
    {
        $data = $request->validate([
            'inspectionDate' => ['sometimes', 'date'],
            'category' => ['sometimes', 'in:SAFETY_PATROL,APAR_HYDRANT,AUDIT_5R'],
            'areaId' => ['sometimes', 'uuid', 'exists:master_areas,id'],
            'areaName' => ['sometimes', 'string', 'max:255'],
            'inspectorName' => ['sometimes', 'string', 'max:255'],
            'inspectorNik' => ['sometimes', 'string', 'max:50'],
            'items' => ['sometimes', 'array', 'min:1'],
            'items.*.question' => ['required_with:items', 'string'],
            'items.*.answer' => ['required_with:items', 'in:AMAN,TIDAK_AMAN,NA'],
            'items.*.notes' => ['nullable', 'string'],
            'summaryNotes' => ['sometimes', 'nullable', 'string'],
        ]);

        $attributes = [];

        foreach ([
            'inspectionDate' => 'inspection_date',
            'category' => 'category',
            'areaId' => 'area_id',
            'areaName' => 'area_name',
            'inspectorName' => 'inspector_name',
            'inspectorNik' => 'inspector_nik',
            'summaryNotes' => 'summary_notes',
        ] as $input => $column) {
            if (array_key_exists($input, $data)) {
                $attributes[$column] = $data[$input];
            }
        }

        if (array_key_exists('items', $data)) {
            $attributes['status'] = $this->statusFor($data['items']);
        }

        DB::transaction(function () use ($inspection, $attributes, $data) {
            $inspection->update($attributes);

            if (array_key_exists('items', $data)) {
                $inspection->items()->delete();
                $this->replaceItems($inspection, $data['items']);
            }
        });

        return response()->json(
            (new InspectionResource($inspection->fresh('items')))->resolve()
        );
    }

    /**
     * Delete an inspection report.
     */
    public function destroy(Inspection $inspection)
    {
        $inspection->delete();

        return response()->json(['message' => 'Inspection deleted.']);
    }

    /**
     * Create a CAPA from an inspection finding.
     */
    public function createCapa(Request $request, Inspection $inspection)
    {
        $data = $request->validate([
            'description' => ['required', 'string'],
            'dueDate' => ['required', 'date'],
            'department' => ['required', 'string', 'max:255'],
            'priority' => ['sometimes', 'in:HIGH,MEDIUM,LOW'],
            'createdBy' => ['nullable', 'string', 'max:255'],
            'actorRole' => ['nullable', 'string', 'max:50'],
        ]);

        $capa = $this->capaManager->create([
            'incident_id' => null,
            'incident_code' => $inspection->inspection_code,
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
     * @param  array<int, array<string, mixed>>  $items
     */
    private function replaceItems(Inspection $inspection, array $items): void
    {
        foreach ($items as $index => $item) {
            $inspection->items()->create([
                'question' => $item['question'],
                'answer' => $item['answer'],
                'notes' => $item['notes'] ?? null,
                'sort_order' => $index,
            ]);
        }
    }

    /**
     * @param  array<int, array<string, mixed>>  $items
     */
    private function statusFor(array $items): string
    {
        foreach ($items as $item) {
            if (($item['answer'] ?? null) === 'TIDAK_AMAN') {
                return 'PERLU_TINDAK_LANJUT';
            }
        }

        return 'SELESAI';
    }
}
