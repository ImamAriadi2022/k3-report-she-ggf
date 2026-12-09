<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class IncidentDocument extends Model
{
    use HasUuids;

    protected $fillable = [
        'incident_id',
        'file_name',
        'file_path',
        'uploaded_by_id',
        'uploaded_by_name',
    ];

    public function incident(): BelongsTo
    {
        return $this->belongsTo(Incident::class);
    }
}
