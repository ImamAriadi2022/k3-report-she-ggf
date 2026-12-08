<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class CapaLog extends Model
{
    use HasFactory, HasUuids;

    protected $fillable = [
        'capa_id',
        'capa_code',
        'timestamp',
        'actor_name',
        'actor_role',
        'action',
        'from_status',
        'to_status',
        'notes',
    ];

    protected $casts = [
        'timestamp' => 'datetime',
    ];

    public function capa(): BelongsTo
    {
        return $this->belongsTo(Capa::class, 'capa_id');
    }
}
