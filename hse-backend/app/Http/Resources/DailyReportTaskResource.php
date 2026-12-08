<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class DailyReportTaskResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'timeSlot' => $this->time_slot,
            'activity' => $this->activity,
            'location' => $this->location,
            'status' => $this->status,
        ];
    }
}
