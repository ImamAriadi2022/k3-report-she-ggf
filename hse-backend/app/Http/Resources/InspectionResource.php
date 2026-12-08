<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class InspectionResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'inspectionCode' => $this->inspection_code,
            'inspectionDate' => $this->inspection_date?->toDateString(),
            'category' => $this->category,
            'areaId' => $this->area_id,
            'areaName' => $this->area_name,
            'inspectorName' => $this->inspector_name,
            'inspectorNik' => $this->inspector_nik,
            'items' => $this->whenLoaded(
                'items',
                fn () => InspectionItemResource::collection($this->items)->resolve()
            ),
            'summaryNotes' => $this->summary_notes,
            'status' => $this->status,
            'createdAt' => $this->created_at?->toIso8601String(),
        ];
    }
}
