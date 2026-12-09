<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\PlatformFeatureResource;
use App\Models\PlatformFeature;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class PlatformFeatureController extends Controller
{
    /**
     * Public endpoint for /download page (active features only).
     */
    public function publicIndex()
    {
        $features = PlatformFeature::query()
            ->where('is_active', true)
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get();

        return response()->json(
            PlatformFeatureResource::collection($features)->resolve()
        );
    }

    /**
     * List all features for DEVELOPER management.
     */
    public function index(Request $request)
    {
        $this->ensureDeveloper($request);

        $features = PlatformFeature::query()
            ->orderBy('platform')
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get();

        return response()->json(
            PlatformFeatureResource::collection($features)->resolve()
        );
    }

    /**
     * Create a new website/mobile feature.
     */
    public function store(Request $request)
    {
        $this->ensureDeveloper($request);

        $data = $this->validateFeature($request);

        $feature = PlatformFeature::query()->create($this->toAttributes($data));

        return response()->json(
            (new PlatformFeatureResource($feature))->resolve(),
            201
        );
    }

    /**
     * Update an existing website/mobile feature.
     */
    public function update(Request $request, PlatformFeature $platformFeature)
    {
        $this->ensureDeveloper($request);

        $data = $this->validateFeature($request);

        $platformFeature->update($this->toAttributes($data));

        return response()->json(
            (new PlatformFeatureResource($platformFeature->fresh()))->resolve()
        );
    }

    /**
     * Delete a website/mobile feature.
     */
    public function destroy(Request $request, PlatformFeature $platformFeature)
    {
        $this->ensureDeveloper($request);

        $platformFeature->delete();

        return response()->json(['message' => 'Fitur berhasil dihapus.']);
    }

    private function ensureDeveloper(Request $request): void
    {
        if ($request->user()?->role !== 'DEVELOPER') {
            abort(403, 'Akses khusus untuk akun Developer.');
        }
    }

    /**
     * @return array<string, mixed>
     */
    private function validateFeature(Request $request): array
    {
        return $request->validate([
            'platform' => ['required', 'string', Rule::in(['WEB', 'MOBILE'])],
            'title' => ['required', 'string', 'max:255'],
            'description' => ['required', 'string', 'max:1000'],
            'category' => ['nullable', 'string', 'max:100'],
            'sortOrder' => ['nullable', 'integer', 'min:0', 'max:9999'],
            'isActive' => ['nullable', 'boolean'],
        ]);
    }

    /**
     * @param  array<string, mixed>  $data
     * @return array<string, mixed>
     */
    private function toAttributes(array $data): array
    {
        return [
            'platform' => $data['platform'],
            'title' => $data['title'],
            'description' => $data['description'],
            'category' => $data['category'] ?? 'Umum',
            'sort_order' => $data['sortOrder'] ?? 0,
            'is_active' => $data['isActive'] ?? true,
        ];
    }
}
