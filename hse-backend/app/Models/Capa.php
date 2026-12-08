<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Capa extends Model
{
    use HasFactory, HasUuids;

    protected $fillable = [
        'capa_code',
        'incident_id',
        'incident_code',
        'description',
        'due_date',
        'department',
        'priority',
        'status',
        'created_by',
        'assignee_id',
        'assignee_name',
        'delegated_by',
        'delegated_at',
        'evidence_photo_url',
        'evidence_file_name',
        'evidence_notes',
        'submitted_at',
        'verified_by',
        'verified_at',
        'revision_note',
    ];

    protected $casts = [
        'due_date' => 'date',
        'delegated_at' => 'datetime',
        'submitted_at' => 'datetime',
        'verified_at' => 'datetime',
    ];

    public function incident(): BelongsTo
    {
        return $this->belongsTo(Incident::class, 'incident_id');
    }

    public function logs(): HasMany
    {
        return $this->hasMany(CapaLog::class, 'capa_id')->orderBy('timestamp');
    }
}
