<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\UserResource;
use App\Models\ApiToken;
use App\Models\Department;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class UserController extends Controller
{
    private const ASSIGNABLE_ROLES = [
        'EMPLOYEE',
        'K3_SUPER',
        'K3_REP',
        'LEADER_DEPT',
        'AKTOR_CAPA',
    ];

    /**
     * List active users for role-specific selectors.
     */
    public function index(Request $request)
    {
        $query = User::query()->with('departmentRecord')->where('is_active', true);

        if ($role = $request->query('role')) {
            $query->where('role', $role);
        }

        if ($search = $request->query('search')) {
            $term = '%'.mb_strtolower($search).'%';
            $query->where(function ($q) use ($term) {
                $q->whereRaw('LOWER(name) LIKE ?', [$term])
                    ->orWhereRaw('LOWER(nik) LIKE ?', [$term])
                    ->orWhereRaw('LOWER(email) LIKE ?', [$term])
                    ->orWhereRaw('LOWER(department) LIKE ?', [$term])
                    ->orWhereRaw('LOWER(business_unit) LIKE ?', [$term]);
            });
        }

        return response()->json(
            UserResource::collection($query->orderBy('name')->get())->resolve()
        );
    }

    /**
     * List all accounts for the Super K3 user-management page.
     */
    public function manageIndex(Request $request)
    {
        $query = User::query()->with('departmentRecord')->where('role', '!=', 'DEVELOPER');

        if ($role = $request->query('role')) {
            $query->where('role', $role);
        }

        if (($status = $request->query('status')) === 'ACTIVE') {
            $query->where('is_active', true);
        } elseif ($status === 'INACTIVE') {
            $query->where('is_active', false);
        }

        if ($search = $request->query('search')) {
            $term = '%'.mb_strtolower($search).'%';
            $query->where(function (Builder $q) use ($term) {
                $q->whereRaw('LOWER(name) LIKE ?', [$term])
                    ->orWhereRaw('LOWER(nik) LIKE ?', [$term])
                    ->orWhereRaw('LOWER(email) LIKE ?', [$term])
                    ->orWhereRaw('LOWER(department) LIKE ?', [$term])
                    ->orWhereRaw('LOWER(business_unit) LIKE ?', [$term]);
            });
        }

        return response()->json(
            UserResource::collection($query->orderBy('name')->get())->resolve()
        );
    }

    /**
     * Update an account's profile, role, and status.
     */
    public function update(Request $request, string $user): JsonResponse
    {
        $target = $this->findUser($user);
        if ($target->role === 'DEVELOPER') {
            abort(404);
        }

        if ($target->is($request->user())) {
            abort(403, 'Anda tidak dapat mengubah akun sendiri dari halaman ini.');
        }

        $data = $request->validate([
            'name' => ['sometimes', 'string', 'max:255'],
            'email' => [
                'sometimes',
                'email',
                'max:255',
                Rule::unique('users', 'email')->ignore($target->id),
            ],
            'role' => ['sometimes', 'string', Rule::in(self::ASSIGNABLE_ROLES)],
            'isActive' => ['sometimes', 'boolean'],
            'departmentId' => ['sometimes', 'nullable', 'uuid', 'exists:departments,id'],
            'businessUnit' => ['sometimes', 'nullable', 'string', 'max:255'],
        ]);

        $role = $data['role'] ?? $target->role;
        $isActive = array_key_exists('isActive', $data)
            ? $request->boolean('isActive')
            : (bool) $target->is_active;

        return DB::transaction(function () use ($target, $data, $role, $isActive): JsonResponse {
            $target = User::query()->whereKey($target->getKey())->lockForUpdate()->firstOrFail();

            if (
                $target->is_active &&
                $target->role === 'K3_SUPER' &&
                ($role !== 'K3_SUPER' || ! $isActive)
            ) {
                $activeAdmins = User::query()
                    ->where('role', 'K3_SUPER')
                    ->where('is_active', true)
                    ->orderBy('id')
                    ->lockForUpdate()
                    ->get(['id']);

                if ($activeAdmins->count() <= 1) {
                    throw ValidationException::withMessages([
                        'role' => ['Minimal satu akun Admin HSE aktif harus dipertahankan.'],
                    ]);
                }
            }

            $attributes = [
                'role' => $role,
                'is_active' => $isActive,
            ];

            if (array_key_exists('name', $data)) {
                $attributes['name'] = $data['name'];
            }

            if (array_key_exists('email', $data)) {
                $attributes['email'] = $data['email'];
            }

            if (array_key_exists('departmentId', $data)) {
                $department = $data['departmentId']
                    ? Department::query()->find($data['departmentId'])
                    : null;

                $attributes['department_id'] = $data['departmentId'];
                $attributes['department'] = $department?->name;

                if (
                    ! array_key_exists('businessUnit', $data) &&
                    $department?->business_unit
                ) {
                    $attributes['business_unit'] = $department->business_unit;
                }
            }

            if (array_key_exists('businessUnit', $data)) {
                $attributes['business_unit'] = $data['businessUnit'];
            }

            $hasAccessChanges = $target->role !== $role
                || (bool) $target->is_active !== $isActive;

            $target->forceFill($attributes)->save();

            if ($hasAccessChanges) {
                ApiToken::query()->where('user_id', $target->id)->delete();
            }

            $resource = new UserResource($target->fresh()->load('departmentRecord'));

            return response()->json($resource->resolve());
        });
    }

    /**
     * Show a user by user code (usr-...) or numeric id.
     */
    public function show(string $user)
    {
        $resource = new UserResource($this->findUser($user));

        return response()->json($resource->resolve());
    }

    private function findUser(string $identifier): User
    {
        $query = User::query()->where('user_code', $identifier);

        if (ctype_digit($identifier)) {
            $query->orWhere('id', $identifier);
        }

        return $query->firstOrFail();
    }
}
