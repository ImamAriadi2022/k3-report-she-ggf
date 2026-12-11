<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Incident extends Model
{
    use HasFactory, HasUuids;

    protected $fillable = [
        'incident_code',
        'incident_date',
        'reported_to',
        'area_id',
        'area_name',
        'department_id',
        'k3_rep_id',
        'latitude',
        'longitude',
        'pic_name',
        'pic_nik',
        'incident_type',
        'victim_name',
        'victim_nik',
        'injury_part',
        'victim_notes',
        'unit_code',
        'unit_name',
        'unit',
        'nopol',
        'damage_level',
        'chronology',
        'status',
        'reporter_id',
        'reporter_name',
        'reporter_nik',
        'cause_type',
        'cause_notes',
        'approved_by',
        'approved_at',
    ];

    protected $casts = [
        'incident_date' => 'date',
        'latitude' => 'float',
        'longitude' => 'float',
        'approved_at' => 'datetime',
    ];

    public function area(): BelongsTo
    {
        return $this->belongsTo(MasterArea::class, 'area_id');
    }

    public function reporter(): BelongsTo
    {
        return $this->belongsTo(User::class, 'reporter_id', 'user_code');
    }

    public function departmentRecord(): BelongsTo
    {
        return $this->belongsTo(Department::class, 'department_id');
    }

    public function k3Rep(): BelongsTo
    {
        return $this->belongsTo(User::class, 'k3_rep_id', 'user_code');
    }

    public function victimDocument(): HasOne
    {
        return $this->hasOne(IncidentVictimDocument::class, 'incident_id');
    }

    public function attendanceRecords(): HasMany
    {
        return $this->hasMany(IncidentAttendanceRecord::class, 'incident_id');
    }

    public function documents(): HasMany
    {
        return $this->hasMany(IncidentDocument::class, 'incident_id')->latest();
    }

    public function capas(): HasMany
    {
        return $this->hasMany(Capa::class, 'incident_id');
    }
}
