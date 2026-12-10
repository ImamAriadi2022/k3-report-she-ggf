<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class DailyReportResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'reportCode' => $this->report_code,
            'reportDate' => $this->report_date?->toDateString(),
            'authorName' => $this->author_name,
            'authorNik' => $this->author_nik,
            'department' => $this->department,
            'shift' => $this->shift,
            'reportFormat' => $this->report_format ?? 'legacy',
            'summary' => $this->summary,
            'tasks' => $this->whenLoaded(
                'tasks',
                fn () => DailyReportTaskResource::collection($this->tasks)->resolve()
            ),
            'issues' => $this->issues,
            'nextDayPlan' => $this->next_day_plan,
            'createdAt' => $this->created_at?->toIso8601String(),
            'updatedAt' => $this->updated_at?->toIso8601String(),
        ];
    }
}
