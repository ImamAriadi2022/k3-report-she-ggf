<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class CapaResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'capaCode' => $this->capa_code,
            'incidentId' => $this->incident_id,
            'incidentCode' => $this->incident_code,
            'description' => $this->description,
            'dueDate' => $this->due_date?->toDateString(),
            'department' => $this->department,
            'priority' => $this->priority,
            'status' => $this->status,
            'createdBy' => $this->created_by,
            'assigneeId' => $this->assignee_id,
            'assigneeName' => $this->assignee_name,
            'delegatedBy' => $this->delegated_by,
            'delegatedAt' => $this->delegated_at?->toIso8601String(),
            'evidencePhotoUrl' => $this->evidence_photo_url,
            'evidenceFileName' => $this->evidence_file_name,
            'evidenceNotes' => $this->evidence_notes,
            'submittedAt' => $this->submitted_at?->toIso8601String(),
            'verifiedBy' => $this->verified_by,
            'verifiedAt' => $this->verified_at?->toIso8601String(),
            'revisionNote' => $this->revision_note,
            'createdAt' => $this->created_at?->toIso8601String(),
            'updatedAt' => $this->updated_at?->toIso8601String(),
            'logs' => $this->whenLoaded(
                'logs',
                fn () => CapaLogResource::collection($this->logs)->resolve()
            ),
        ];
    }
}
