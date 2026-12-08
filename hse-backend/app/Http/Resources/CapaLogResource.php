<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class CapaLogResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'capaId' => $this->capa_id,
            'capaCode' => $this->capa_code,
            'timestamp' => $this->timestamp?->toIso8601String(),
            'actorName' => $this->actor_name,
            'actorRole' => $this->actor_role,
            'action' => $this->action,
            'fromStatus' => $this->from_status,
            'toStatus' => $this->to_status,
            'notes' => $this->notes,
        ];
    }
}
