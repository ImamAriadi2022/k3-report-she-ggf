<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class IncidentAttendanceRecord extends Model
{
    use HasFactory, HasUuids;

    protected $fillable = [
        'incident_id',
        'date',
        'fromsys_shift',
        'fromsys_status',
        'genesys_check_in',
        'genesys_check_out',
    ];

    protected $casts = [
        'date' => 'date',
    ];

    public function incident(): BelongsTo
    {
        return $this->belongsTo(Incident::class, 'incident_id');
    }
}
