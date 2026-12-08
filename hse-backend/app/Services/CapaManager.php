<?php

namespace App\Services;

use App\Models\Capa;
use App\Models\CapaLog;
use App\Support\SequenceNumber;

class CapaManager
{
    /**
     * Create a new CAPA and its initial audit log.
     *
     * @param  array<string, mixed>  $data
     */
    public function create(array $data): Capa
    {
        $capaCode = SequenceNumber::make(
            'CAPA',
            Capa::query()->pluck('capa_code'),
            now()->toDateString(),
            4
        );

        $capa = Capa::query()->create([
            'capa_code' => $capaCode,
            'incident_id' => $data['incident_id'] ?? null,
            'incident_code' => $data['incident_code'] ?? null,
            'description' => $data['description'],
            'due_date' => $data['due_date'],
            'department' => $data['department'],
            'priority' => $data['priority'] ?? 'MEDIUM',
            'status' => 'OPEN',
            'created_by' => $data['created_by'],
        ]);

        $this->appendLog($capa, [
            'actor_name' => $data['created_by'],
            'actor_role' => $data['actor_role'] ?? 'SYSTEM',
            'action' => 'Membuat CAPA baru dari insiden '.($data['incident_code'] ?? '-'),
            'to_status' => 'OPEN',
            'notes' => $data['description'],
        ]);

        return $capa->load('logs');
    }

    /**
     * Move a CAPA to another status and record an audit log.
     *
     * @param  array{actor_name: string, actor_role: string, action: string, notes?: string|null, patch?: array<string, mixed>}  $meta
     */
    public function transition(Capa $capa, string $toStatus, array $meta): Capa
    {
        $fromStatus = $capa->status;

        if (! empty($meta['patch'])) {
            $capa->fill($meta['patch']);
        }

        $capa->status = $toStatus;
        $capa->save();

        $this->appendLog($capa, [
            'actor_name' => $meta['actor_name'],
            'actor_role' => $meta['actor_role'],
            'action' => $meta['action'],
            'from_status' => $fromStatus,
            'to_status' => $toStatus,
            'notes' => $meta['notes'] ?? null,
        ]);

        return $capa->fresh('logs');
    }

    /**
     * Append an audit log entry for a CAPA.
     *
     * @param  array<string, mixed>  $entry
     */
    public function appendLog(Capa $capa, array $entry): CapaLog
    {
        return $capa->logs()->create([
            'capa_code' => $capa->capa_code,
            'timestamp' => now(),
            'actor_name' => $entry['actor_name'],
            'actor_role' => $entry['actor_role'],
            'action' => $entry['action'],
            'from_status' => $entry['from_status'] ?? null,
            'to_status' => $entry['to_status'],
            'notes' => $entry['notes'] ?? null,
        ]);
    }
}
