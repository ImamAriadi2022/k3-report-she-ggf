<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class IncidentResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'incidentCode' => $this->incident_code,
            'incidentDate' => $this->incident_date?->toDateString(),
            'reportedTo' => $this->reported_to,
            'areaId' => $this->area_id,
            'areaName' => $this->area_name,
            'picName' => $this->pic_name,
            'picNik' => $this->pic_nik,
            'incidentType' => $this->incident_type,
            'victimInfo' => $this->victim_name ? [
                'victimName' => $this->victim_name,
                'victimNik' => $this->victim_nik,
                'injuryPart' => $this->injury_part,
                'victimNotes' => $this->victim_notes,
            ] : null,
            'unitInfo' => $this->unit_code ? [
                'unitCode' => $this->unit_code,
                'unitName' => $this->unit_name,
                'damageLevel' => $this->damage_level,
                'chronology' => $this->chronology,
            ] : null,
            'status' => $this->status,
            'reporterId' => $this->reporter_id,
            'reporterName' => $this->reporter_name,
            'reporterNik' => $this->reporter_nik,
            'causeType' => $this->cause_type,
            'causeNotes' => $this->cause_notes,
            'approvedBy' => $this->approved_by,
            'approvedAt' => $this->approved_at?->toIso8601String(),
            'victimDocs' => $this->victimDocument
                ? new IncidentVictimDocumentResource($this->victimDocument)
                : null,
            'createdAt' => $this->created_at?->toIso8601String(),
        ];
    }
}
