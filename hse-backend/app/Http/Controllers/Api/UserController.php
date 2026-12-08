<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\UserResource;
use App\Models\User;
use Illuminate\Http\Request;

class UserController extends Controller
{
    /**
     * List users, optionally filtered by role or search term.
     */
    public function index(Request $request)
    {
        $query = User::query();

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
     * Show a user by user code (usr-...) or numeric id.
     */
    public function show(string $user)
    {
        $query = User::query()->where('user_code', $user);

        if (ctype_digit($user)) {
            $query->orWhere('id', $user);
        }

        $record = $query->firstOrFail();

        return response()->json((new UserResource($record))->resolve());
    }
}
