<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Inspection extends Model
{
    use HasFactory, HasUuids;

    protected $fillable = [
        'inspection_code',
        'inspection_date',
        'category',
        'area_id',
        'area_name',
        'inspector_name',
        'inspector_nik',
        'summary_notes',
        'status',
    ];

    protected $casts = [
        'inspection_date' => 'date',
    ];

    public function area(): BelongsTo
    {
        return $this->belongsTo(MasterArea::class, 'area_id');
    }

    public function items(): HasMany
    {
        return $this->hasMany(InspectionItem::class, 'inspection_id')->orderBy('sort_order');
    }
}
