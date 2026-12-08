<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class MasterAreaResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'areaCode' => $this->area_code,
            'areaName' => $this->area_name,
            'location' => $this->location,
            'k3RepName' => $this->k3_rep_name,
            'k3RepNik' => $this->k3_rep_nik,
            'k3RepEmail' => $this->k3_rep_email,
            'status' => $this->status,
            'updatedAt' => $this->updated_at?->toIso8601String(),
        ];
    }
}
