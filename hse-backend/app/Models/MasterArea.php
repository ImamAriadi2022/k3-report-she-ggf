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
        'latitude',
        'longitude',
        'description',
        'boundary',
        'k3_rep_name',
        'k3_rep_nik',
        'k3_rep_email',
        'status',
    ];

    protected $casts = [
        'latitude' => 'float',
        'longitude' => 'float',
        'boundary' => 'array',
    ];

    public function incidents(): HasMany
    {
        return $this->hasMany(Incident::class, 'area_id');
    }

    public function inspections(): HasMany
    {
        return $this->hasMany(Inspection::class, 'area_id');
    }

    /**
     * Build an irregular polygon around a centre point.
     *
     * The result is stored in master_areas.boundary and rendered by Leaflet as
     * a perimeter, instead of only showing a circular marker.
     *
     * @return array<int, array{lat: float, lng: float}>
     */
    public static function makeBoundary(
        float $latitude,
        float $longitude,
        float $radiusMeters = 80,
        float $rotationDegrees = 0
    ): array {
        // Unit offsets describe a slightly irregular block/compound shape.
        $shape = [
            [-1.0, -0.55],
            [-0.45, -1.0],
            [0.35, -1.15],
            [1.1, -0.6],
            [1.25, 0.2],
            [0.75, 0.95],
            [-0.15, 1.2],
            [-1.0, 0.75],
            [-1.3, -0.1],
        ];

        $rotation = deg2rad($rotationDegrees);
        $metersPerLatDegree = 111_320;
        $metersPerLngDegree = 111_320 * cos(deg2rad($latitude));

        return array_map(function (array $point) use (
            $latitude,
            $longitude,
            $radiusMeters,
            $rotation,
            $metersPerLatDegree,
            $metersPerLngDegree
        ): array {
            [$eastUnits, $northUnits] = $point;

            $east = ($eastUnits * cos($rotation) - $northUnits * sin($rotation)) * $radiusMeters;
            $north = ($eastUnits * sin($rotation) + $northUnits * cos($rotation)) * $radiusMeters;

            return [
                'lat' => round($latitude + ($north / $metersPerLatDegree), 7),
                'lng' => round($longitude + ($east / $metersPerLngDegree), 7),
            ];
        }, $shape);
    }
}
