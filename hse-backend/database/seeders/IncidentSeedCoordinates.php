<?php

namespace Database\Seeders;

use App\Models\MasterArea;
use RuntimeException;

final class IncidentSeedCoordinates
{
    /**
     * Generate repeatable demo coordinates near an area's center.
     *
     * These coordinates are illustrative and are not verified incident locations.
     *
     * @return array{latitude: float, longitude: float}
     */
    public static function forIncident(MasterArea $area, string $incidentCode): array
    {
        if ($area->latitude === null || $area->longitude === null) {
            throw new RuntimeException(
                "Area {$area->area_code} must have map coordinates before incident seeding."
            );
        }

        $hash = (int) hexdec(substr(hash('sha256', $incidentCode), 0, 8));
        $angle = deg2rad(($hash % 36000) / 100);
        $distance = 10 + (($hash >> 16) % 36);
        $metersPerLatitudeDegree = 111_320;
        $metersPerLongitudeDegree = $metersPerLatitudeDegree
            * cos(deg2rad($area->latitude));

        return [
            'latitude' => round(
                $area->latitude + (cos($angle) * $distance / $metersPerLatitudeDegree),
                7
            ),
            'longitude' => round(
                $area->longitude + (sin($angle) * $distance / $metersPerLongitudeDegree),
                7
            ),
        ];
    }
}
