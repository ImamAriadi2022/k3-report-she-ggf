<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\MasterAreaResource;
use App\Models\MasterArea;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

class MasterAreaController extends Controller
{
    /**
     * List master areas.
     */
    public function index(Request $request)
    {
        $query = MasterArea::query();

        if ($status = $request->query('status')) {
            $query->where('status', $status);
        }

        if ($nik = $request->query('k3RepNik')) {
            $query->where('k3_rep_nik', $nik);
        }

        if ($search = $request->query('search')) {
            $term = '%'.mb_strtolower($search).'%';
            $query->where(function ($q) use ($term) {
                $q->whereRaw('LOWER(area_code) LIKE ?', [$term])
                    ->orWhereRaw('LOWER(area_name) LIKE ?', [$term])
                    ->orWhereRaw('LOWER(location) LIKE ?', [$term])
                    ->orWhereRaw('LOWER(k3_rep_name) LIKE ?', [$term]);
            });
        }

        return response()->json(
            MasterAreaResource::collection($query->orderBy('area_name')->get())->resolve()
        );
    }

    /**
     * List active master areas for the public guest reporting form.
     */
    public function publicIndex()
    {
        return response()->json(
            MasterAreaResource::collection(
                MasterArea::query()
                    ->where('status', 'ACTIVE')
                    ->orderBy('area_name')
                    ->get()
            )->resolve()
        );
    }

    /**
     * Create a master area.
     */
    public function store(Request $request)
    {
        $data = $this->validateArea($request);

        $area = MasterArea::query()->create($this->toAttributes($data));

        return response()->json((new MasterAreaResource($area))->resolve(), 201);
    }

    /**
     * Show a master area.
     */
    public function show(MasterArea $area)
    {
        return response()->json((new MasterAreaResource($area))->resolve());
    }

    /**
     * Update a master area.
     */
    public function update(Request $request, MasterArea $area)
    {
        $data = $this->validateArea($request, $area->id);

        $area->update($this->toAttributes($data));

        return response()->json((new MasterAreaResource($area->fresh()))->resolve());
    }

    /**
     * Update a master area's editable map boundary.
     */
    public function updateBoundary(Request $request, MasterArea $area)
    {
        $data = $request->validate([
            'boundary' => ['required', 'array', 'min:3', 'max:300'],
            'boundary.*' => ['required', 'array:lat,lng'],
            'boundary.*.lat' => ['required', 'numeric', 'between:-90,90'],
            'boundary.*.lng' => ['required', 'numeric', 'between:-180,180'],
        ]);

        $boundary = collect($data['boundary'])
            ->map(fn (array $point) => [
                'lat' => (float) $point['lat'],
                'lng' => (float) $point['lng'],
            ])
            ->values();

        $distinctPoints = $boundary
            ->map(fn (array $point) => $point['lat'].','.$point['lng'])
            ->unique()
            ->count();

        if ($distinctPoints < 3) {
            return response()->json([
                'message' => 'Batas area harus memiliki minimal tiga titik yang berbeda.',
                'errors' => [
                    'boundary' => ['Tambahkan minimal tiga titik koordinat yang berbeda.'],
                ],
            ], 422);
        }

        $area->update(['boundary' => $boundary->all()]);

        return response()->json((new MasterAreaResource($area->fresh()))->resolve());
    }

    /**
     * Delete a master area.
     */
    public function destroy(MasterArea $area)
    {
        $area->delete();

        return response()->json(['message' => 'Master area deleted.']);
    }

    /**
     * Group master areas by K3 Rep.
     */
    public function groupedByK3Rep()
    {
        $groups = MasterArea::query()
            ->orderBy('area_name')
            ->get()
            ->groupBy('k3_rep_nik')
            ->map(function ($rows) {
                $first = $rows->first();

                return [
                    'k3RepNik' => $first->k3_rep_nik,
                    'k3RepName' => $first->k3_rep_name,
                    'k3RepEmail' => $first->k3_rep_email,
                    'status' => $first->status,
                    'areas' => MasterAreaResource::collection($rows)->resolve(),
                ];
            })
            ->values();

        return response()->json($groups);
    }

    /**
     * Create or update a K3 Rep together with their areas.
     */
    public function saveK3Rep(Request $request)
    {
        $data = $request->validate([
            'previousNik' => ['nullable', 'string', 'max:50'],
            'k3RepName' => ['required', 'string', 'max:255'],
            'k3RepNik' => ['required', 'string', 'max:50'],
            'k3RepEmail' => ['required', 'email', 'max:255'],
            'status' => ['required', 'in:ACTIVE,INACTIVE'],
            'areas' => ['required', 'array', 'min:1'],
            'areas.*.id' => ['nullable', 'uuid'],
            'areas.*.areaCode' => ['required', 'string', 'max:50'],
            'areas.*.areaName' => ['required', 'string', 'max:255'],
            'areas.*.location' => ['required', 'string', 'max:255'],
        ]);

        $previousNik = $data['previousNik'] ?? null;
        $targetNik = $previousNik ?: $data['k3RepNik'];

        try {
            DB::transaction(function () use ($data, $previousNik, $targetNik) {
                if ($previousNik && $previousNik !== $data['k3RepNik']) {
                    MasterArea::query()->where('k3_rep_nik', $previousNik)->delete();
                }

                $keptIds = [];

                foreach ($data['areas'] as $entry) {
                    $attributes = [
                        'area_code' => $entry['areaCode'],
                        'area_name' => $entry['areaName'],
                        'location' => $entry['location'],
                        'k3_rep_name' => $data['k3RepName'],
                        'k3_rep_nik' => $data['k3RepNik'],
                        'k3_rep_email' => $data['k3RepEmail'],
                        'status' => $data['status'],
                    ];

                    $area = ! empty($entry['id'])
                        ? MasterArea::query()->find($entry['id'])
                        : null;

                    if ($area) {
                        $area->update($attributes);
                    } else {
                        $area = MasterArea::query()->create($attributes);
                    }

                    $keptIds[] = $area->id;
                }

                MasterArea::query()
                    ->where('k3_rep_nik', $targetNik)
                    ->when($keptIds !== [], fn ($q) => $q->whereNotIn('id', $keptIds))
                    ->delete();
            });
        } catch (\Illuminate\Database\QueryException $e) {
            return response()->json([
                'message' => 'Gagal menyimpan K3 Rep. Pastikan kode area unik.',
            ], 422);
        }

        $areas = MasterArea::query()
            ->where('k3_rep_nik', $data['k3RepNik'])
            ->orderBy('area_name')
            ->get();

        return response()->json(MasterAreaResource::collection($areas)->resolve());
    }

    /**
     * Delete all areas belonging to a K3 Rep.
     */
    public function destroyByK3Rep(string $nik)
    {
        MasterArea::query()->where('k3_rep_nik', $nik)->delete();

        return response()->json(['message' => 'K3 Rep dan area terkait berhasil dihapus.']);
    }

    /**
     * @return array<string, mixed>
     */
    private function validateArea(Request $request, ?string $ignoreId = null): array
    {
        $data = $request->validate([
            'areaCode' => [
                'required',
                'string',
                'max:50',
                Rule::unique('master_areas', 'area_code')->ignore($ignoreId),
            ],
            'areaName' => ['required', 'string', 'max:255'],
            'location' => ['required', 'string', 'max:255'],
            'latitude' => ['required', 'numeric', 'between:-90,90'],
            'longitude' => ['required', 'numeric', 'between:-180,180'],
            'description' => ['nullable', 'string', 'max:2000'],
            'boundary' => ['sometimes', 'array', 'min:3', 'max:300'],
            'boundary.*' => ['required_with:boundary', 'array:lat,lng'],
            'boundary.*.lat' => ['required_with:boundary', 'numeric', 'between:-90,90'],
            'boundary.*.lng' => ['required_with:boundary', 'numeric', 'between:-180,180'],
            'k3RepName' => ['required', 'string', 'max:255'],
            'k3RepNik' => ['required', 'string', 'max:50'],
            'k3RepEmail' => ['required', 'email', 'max:255'],
            'status' => ['sometimes', 'in:ACTIVE,INACTIVE'],
        ]);

        if (isset($data['boundary'])) {
            $distinctPoints = collect($data['boundary'])
                ->map(fn (array $point) => $point['lat'].','.$point['lng'])
                ->unique()
                ->count();

            if ($distinctPoints < 3) {
                throw \Illuminate\Validation\ValidationException::withMessages([
                    'boundary' => ['Batas area harus memiliki minimal tiga titik yang berbeda.'],
                ]);
            }
        }

        return $data;
    }

    /**
     * @param  array<string, mixed>  $data
     * @return array<string, mixed>
     */
    private function toAttributes(array $data): array
    {
        $latitude = (float) $data['latitude'];
        $longitude = (float) $data['longitude'];

        return [
            'area_code' => $data['areaCode'],
            'area_name' => $data['areaName'],
            'location' => $data['location'],
            'latitude' => $latitude,
            'longitude' => $longitude,
            'description' => $data['description'] ?? null,
            'boundary' => $data['boundary']
                ?? MasterArea::makeBoundary($latitude, $longitude, 80),
            'k3_rep_name' => $data['k3RepName'],
            'k3_rep_nik' => $data['k3RepNik'],
            'k3_rep_email' => $data['k3RepEmail'],
            'status' => $data['status'] ?? 'ACTIVE',
        ];
    }
}
