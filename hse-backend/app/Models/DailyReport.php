<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class DailyReport extends Model
{
    use HasFactory, HasUuids;

    protected $fillable = [
        'report_code',
        'report_date',
        'author_name',
        'author_nik',
        'department',
        'shift',
        'report_format',
        'summary',
        'issues',
        'next_day_plan',
    ];

    protected $casts = [
        'report_date' => 'date',
    ];

    public function tasks(): HasMany
    {
        return $this->hasMany(DailyReportTask::class, 'daily_report_id')->orderBy('sort_order');
    }
}
