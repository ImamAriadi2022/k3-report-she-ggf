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
            'departmentId' => $this->department_id,
            'departmentName' => $this->departmentRecord?->name
                ?? $this->reporter?->department,
            'k3RepId' => $this->k3_rep_id,
            'k3RepName' => $this->k3Rep?->name ?? $this->pic_name,
            'areaLocation' => $this->area?->location,
            'areaLatitude' => $this->area?->latitude,
            'areaLongitude' => $this->area?->longitude,
            'latitude' => $this->latitude,
            'longitude' => $this->longitude,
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
            'unit' => $this->unit,
            'nopol' => $this->nopol,
            'status' => $this->status,
            'reporterId' => $this->reporter_id,
            'reporterName' => $this->reporter_name,
            'reporterNik' => $this->reporter_nik,
            'reporterDepartment' => $this->reporter?->department,
            'reporterType' => $this->reporter_id === 'guest' ? 'GUEST' : 'EMPLOYEE',
            'causeType' => $this->cause_type,
            'causeNotes' => $this->cause_notes,
            'approvedBy' => $this->approved_by,
            'approvedAt' => $this->approved_at?->toIso8601String(),
            'victimDocs' => $this->victimDocument
                ? new IncidentVictimDocumentResource($this->victimDocument)
                : null,
            'documents' => IncidentDocumentResource::collection(
                $this->whenLoaded('documents')
            ),
            'createdAt' => $this->created_at?->toIso8601String(),
        ];
    }
}
