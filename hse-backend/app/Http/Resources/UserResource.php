<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class UserResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->user_code ?: (string) $this->id,
            'nik' => $this->nik ?? '',
            'name' => $this->name,
            'email' => $this->email,
            'department' => $this->department ?? '',
            'role' => $this->role,
            'isActive' => (bool) $this->is_active,
            'avatarInitials' => $this->avatar_initials ?? '',
        ];
    }
}
