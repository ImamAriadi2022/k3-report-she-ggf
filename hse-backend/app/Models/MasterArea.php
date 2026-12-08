<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class MasterArea extends Model
{
    use HasFactory, HasUuids;

    protected $fillable = [
        'area_code',
        'area_name',
        'location',
        'k3_rep_name',
        'k3_rep_nik',
        'k3_rep_email',
        'status',
    ];

    public function incidents(): HasMany
    {
        return $this->hasMany(Incident::class, 'area_id');
    }

    public function inspections(): HasMany
    {
        return $this->hasMany(Inspection::class, 'area_id');
    }
}
