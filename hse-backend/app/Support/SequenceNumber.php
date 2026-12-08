<?php

namespace App\Support;

use Illuminate\Support\Carbon;

class SequenceNumber
{
    /**
     * Build a daily sequence number, e.g. INS/20261208/001.
     *
     * @param  iterable<int, string>  $existingCodes
     */
    public static function make(string $prefix, iterable $existingCodes, ?string $date = null, int $pad = 3): string
    {
        $dateKey = $date
            ? Carbon::parse($date)->format('Ymd')
            : Carbon::now()->format('Ymd');

        $codePrefix = "{$prefix}/{$dateKey}/";
        $max = 0;

        foreach ($existingCodes as $code) {
            if (! is_string($code) || ! str_starts_with($code, $codePrefix)) {
                continue;
            }

            $sequence = (int) substr($code, strlen($codePrefix));
            $max = max($max, $sequence);
        }

        return $codePrefix.str_pad((string) ($max + 1), $pad, '0', STR_PAD_LEFT);
    }
}
