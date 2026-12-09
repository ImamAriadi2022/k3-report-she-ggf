<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureRole
{
    /**
     * Restrict a route to one or more application roles.
     */
    public function handle(Request $request, Closure $next, string ...$roles): Response
    {
        $role = $request->user()?->role;

        if (! $role || ! in_array($role, $roles, true)) {
            abort(403, 'Akses ditolak. Role Anda tidak memiliki izin untuk aksi ini.');
        }

        return $next($request);
    }
}
