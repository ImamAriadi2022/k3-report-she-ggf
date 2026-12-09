<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Facades\Storage;

class IncidentDocumentResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'fileName' => $this->file_name,
            'url' => Storage::disk('public')->url($this->file_path),
            'uploadedById' => $this->uploaded_by_id,
            'uploadedByName' => $this->uploaded_by_name,
            'createdAt' => $this->created_at?->toIso8601String(),
        ];
    }
}
