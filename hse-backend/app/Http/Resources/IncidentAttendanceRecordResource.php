<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class IncidentAttendanceRecordResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'date' => $this->date?->toDateString(),
            'fromsysShift' => $this->fromsys_shift,
            'fromsysStatus' => $this->fromsys_status,
            'genesysCheckIn' => $this->genesys_check_in,
            'genesysCheckOut' => $this->genesys_check_out,
        ];
    }
}
