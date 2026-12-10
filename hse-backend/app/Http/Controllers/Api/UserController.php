<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\UserResource;
use App\Models\ApiToken;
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
        $query = User::query()->where('is_active', true);

        if ($role = $request->query('role')) {
            $query->where('role', $role);
        }

        if ($search = $request->query('search')) {
            $term = '%'.mb_strtolower($search).'%';
            $query->where(function ($q) use ($term) {
                $q->whereRaw('LOWER(name) LIKE ?', [$term])
                    ->orWhereRaw('LOWER(nik) LIKE ?', [$term])
                    ->orWhereRaw('LOWER(email) LIKE ?', [$term]);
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
        $query = User::query()->where('role', '!=', 'DEVELOPER');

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
                    ->orWhereRaw('LOWER(department) LIKE ?', [$term]);
            });
        }

        return response()->json(
            UserResource::collection($query->orderBy('name')->get())->resolve()
        );
    }

    /**
     * Update an account's status and role.
     */
    public function update(Request $request, string $user): JsonResponse
    {
        $target = $this->findUser($user);
        if ($target->role === 'DEVELOPER') {
            abort(404);
        }

        $data = $request->validate([
            'role' => ['required', 'string', Rule::in(self::ASSIGNABLE_ROLES)],
            'isActive' => ['required', 'boolean'],
        ]);
        $isActive = $request->boolean('isActive');

        if ($target->is($request->user())) {
            abort(403, 'Anda tidak dapat mengubah status atau hak akses akun sendiri.');
        }

        return DB::transaction(function () use ($target, $data, $isActive): JsonResponse {
            $target = User::query()->whereKey($target->getKey())->lockForUpdate()->firstOrFail();

            if (
                $target->is_active &&
                $target->role === 'K3_SUPER' &&
                ($data['role'] !== 'K3_SUPER' || ! $isActive)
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

            $hasChanges = $target->role !== $data['role']
                || (bool) $target->is_active !== $isActive;

            $target->forceFill([
                'role' => $data['role'],
                'is_active' => $isActive,
            ])->save();

            if ($hasChanges) {
                ApiToken::query()->where('user_id', $target->id)->delete();
            }

            $resource = new UserResource($target->fresh());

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
