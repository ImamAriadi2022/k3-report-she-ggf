<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\DepartmentRequest;
use App\Http\Resources\DepartmentResource;
use App\Models\Department;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class DepartmentController extends Controller
{
    /**
     * List departments for the Master Departemen page.
     */
    public function index(Request $request)
    {
        $query = Department::query()->withCount(['users', 'incidents']);

        if (($status = $request->query('status')) === 'ACTIVE') {
            $query->where('is_active', true);
        } elseif ($status === 'INACTIVE') {
            $query->where('is_active', false);
        }

        if ($businessUnit = $request->query('businessUnit')) {
            $query->where('business_unit', $businessUnit);
        }

        if ($search = $request->query('search')) {
            $term = '%'.mb_strtolower($search).'%';
            $query->where(function ($q) use ($term) {
                $q->whereRaw('LOWER(code) LIKE ?', [$term])
                    ->orWhereRaw('LOWER(name) LIKE ?', [$term])
                    ->orWhereRaw('LOWER(business_unit) LIKE ?', [$term]);
            });
        }

        return response()->json(
            DepartmentResource::collection(
                $query->orderBy('business_unit')->orderBy('name')->get()
            )->resolve()
        );
    }

    /**
     * List active departments for authenticated forms.
     */
    public function activeIndex()
    {
        return response()->json(
            DepartmentResource::collection(
                Department::query()
                    ->where('is_active', true)
                    ->orderBy('name')
                    ->get()
            )->resolve()
        );
    }

    /**
     * List active departments for the public guest form.
     */
    public function publicIndex()
    {
        return response()->json(
            DepartmentResource::collection(
                Department::query()
                    ->where('is_active', true)
                    ->orderBy('name')
                    ->get()
            )->resolve()
        );
    }

    /**
     * Create a department.
     */
    public function store(DepartmentRequest $request)
    {
        $data = $request->validated();

        $department = Department::query()->create([
            'code' => $data['code'] ?? null,
            'name' => $data['name'],
            'business_unit' => $data['businessUnit'],
            'is_active' => $data['isActive'] ?? true,
        ]);

        return response()->json(
            (new DepartmentResource($department->loadCount(['users', 'incidents'])))->resolve(),
            201
        );
    }

    /**
     * Show a department.
     */
    public function show(Department $department)
    {
        return response()->json(
            (new DepartmentResource($department->loadCount(['users', 'incidents'])))->resolve()
        );
    }

    /**
     * Update a department.
     */
    public function update(DepartmentRequest $request, Department $department)
    {
        $data = $request->validated();
        $previousName = $department->name;

        DB::transaction(function () use ($department, $data, $previousName): void {
            $department->update([
                'code' => $data['code'] ?? null,
                'name' => $data['name'],
                'business_unit' => $data['businessUnit'],
                'is_active' => $data['isActive'] ?? $department->is_active,
            ]);

            if ($previousName !== $department->name) {
                User::query()
                    ->where('department_id', $department->id)
                    ->update(['department' => $department->name]);
            }
        });

        return response()->json(
            (new DepartmentResource($department->fresh()->loadCount(['users', 'incidents'])))->resolve()
        );
    }

    /**
     * Delete a department.
     */
    public function destroy(Department $department)
    {
        DB::transaction(function () use ($department): void {
            User::query()
                ->where('department_id', $department->id)
                ->update(['department' => null]);

            $department->delete();
        });

        return response()->json(['message' => 'Master departemen berhasil dihapus.']);
    }
}
