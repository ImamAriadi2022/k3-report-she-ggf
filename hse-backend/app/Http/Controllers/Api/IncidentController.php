<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\CapaResource;
use App\Http\Resources\IncidentDocumentResource;
use App\Http\Resources\IncidentResource;
use App\Models\Incident;
use App\Models\User;
use App\Services\CapaManager;
use App\Support\SequenceNumber;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;
use RuntimeException;
use Throwable;

class IncidentController extends Controller
{
    public function __construct(private readonly CapaManager $capaManager) {}

    /**
     * List incidents.
     */
    public function index(Request $request)
    {
        $query = Incident::query()->with([
            'area',
            'reporter',
            'departmentRecord',
            'k3Rep',
            'victimDocument',
            'victimDocument.incident.attendanceRecords',
        ]);

        $user = $request->user();

        if ($this->isSelfOnlyRole($user)) {
            $query->where(function ($q) use ($user) {
                $q->where('reporter_id', $user->user_code);

                if ($user->nik) {
                    $q->orWhere('reporter_nik', $user->nik);
                }
            });
        }

        if ($status = $request->query('status')) {
            $query->where('status', $status);
        }

        if ($areaId = $request->query('areaId')) {
            $query->where('area_id', $areaId);
        }

        if ($type = $request->query('incidentType')) {
            $query->where('incident_type', $type);
        }

        if ($from = $request->query('dateFrom')) {
            $query->whereDate('incident_date', '>=', $from);
        }

        if ($to = $request->query('dateTo')) {
            $query->whereDate('incident_date', '<=', $to);
        }

        if ($search = $request->query('search')) {
            $term = '%'.mb_strtolower($search).'%';
            $query->where(function ($q) use ($term) {
                $q->whereRaw('LOWER(incident_code) LIKE ?', [$term])
                    ->orWhereRaw('LOWER(area_name) LIKE ?', [$term])
                    ->orWhereRaw('LOWER(reporter_name) LIKE ?', [$term])
                    ->orWhereRaw('LOWER(victim_name) LIKE ?', [$term])
                    ->orWhereRaw('LOWER(unit_name) LIKE ?', [$term]);
            });
        }

        return response()->json(
            IncidentResource::collection(
                $query->orderByDesc('created_at')->get()
            )->resolve()
        );
    }

    /**
     * Create an incident.
     */
    public function store(Request $request)
    {
        $data = $request->validate([
            'incidentDate' => ['required', 'date'],
            'reportedTo' => ['required', 'string', 'max:255'],
            'areaId' => ['required', 'uuid', 'exists:master_areas,id'],
            'areaName' => ['required', 'string', 'max:255'],
            'departmentId' => ['nullable', 'uuid', 'exists:departments,id'],
            'k3RepId' => [
                'nullable',
                'string',
                'max:50',
                Rule::exists('users', 'user_code')->where(
                    fn ($query) => $query->where('role', 'K3_REP')
                ),
            ],
            'unit' => ['nullable', 'string', 'max:100'],
            'nopol' => ['nullable', 'string', 'max:50'],
            'latitude' => ['nullable', 'required_with:longitude', 'numeric', 'between:-90,90'],
            'longitude' => ['nullable', 'required_with:latitude', 'numeric', 'between:-180,180'],
            'picName' => ['required', 'string', 'max:255'],
            'picNik' => ['required', 'string', 'max:50'],
            'incidentType' => ['required', 'in:KORBAN,UNIT,KORBAN_DAN_UNIT'],
            'victimInfo' => ['nullable', 'array'],
            'victimInfo.victimName' => ['required_if:incidentType,KORBAN,KORBAN_DAN_UNIT', 'nullable', 'string', 'max:255'],
            'victimInfo.victimNik' => ['required_if:incidentType,KORBAN,KORBAN_DAN_UNIT', 'nullable', 'string', 'max:50'],
            'victimInfo.injuryPart' => ['nullable', 'string', 'max:255'],
            'victimInfo.victimNotes' => ['nullable', 'string'],
            'unitInfo' => ['nullable', 'array'],
            'unitInfo.unitCode' => ['required_if:incidentType,UNIT,KORBAN_DAN_UNIT', 'nullable', 'string', 'max:50'],
            'unitInfo.unitName' => ['required_if:incidentType,UNIT,KORBAN_DAN_UNIT', 'nullable', 'string', 'max:255'],
            'unitInfo.damageLevel' => ['required_if:incidentType,UNIT,KORBAN_DAN_UNIT', 'nullable', 'in:RINGAN,SEDANG,BERAT'],
            'unitInfo.chronology' => ['nullable', 'string'],
            'reporterId' => ['required', 'string', 'max:50'],
            'reporterName' => ['required', 'string', 'max:255'],
            'reporterNik' => ['required', 'string', 'max:50'],
            'victimDocs' => ['nullable', 'array'],
        ]);

        $incident = DB::transaction(function () use ($data) {
            $incidentCode = SequenceNumber::make(
                'INS',
                Incident::query()->pluck('incident_code'),
                $data['incidentDate'],
                3
            );

            $involvesVictim = $this->involvesVictim($data['incidentType']);
            $involvesUnit = $this->involvesUnit($data['incidentType']);
            $victimInfo = $involvesVictim ? ($data['victimInfo'] ?? []) : [];
            $unitInfo = $involvesUnit ? ($data['unitInfo'] ?? []) : [];

            $incident = Incident::query()->create([
                'incident_code' => $incidentCode,
                'incident_date' => $data['incidentDate'],
                'reported_to' => $data['reportedTo'],
                'area_id' => $data['areaId'],
                'area_name' => $data['areaName'],
                'department_id' => $data['departmentId'] ?? null,
                'k3_rep_id' => $data['k3RepId'] ?? null,
                'latitude' => $data['latitude'] ?? null,
                'longitude' => $data['longitude'] ?? null,
                'pic_name' => $data['picName'],
                'pic_nik' => $data['picNik'],
                'incident_type' => $data['incidentType'],
                'victim_name' => $victimInfo['victimName'] ?? null,
                'victim_nik' => $victimInfo['victimNik'] ?? null,
                'injury_part' => $victimInfo['injuryPart'] ?? null,
                'victim_notes' => $victimInfo['victimNotes'] ?? null,
                'unit_code' => $unitInfo['unitCode'] ?? null,
                'unit_name' => $unitInfo['unitName'] ?? null,
                'unit' => $data['unit'] ?? null,
                'nopol' => $data['nopol'] ?? null,
                'damage_level' => $unitInfo['damageLevel'] ?? null,
                'chronology' => $unitInfo['chronology'] ?? null,
                'status' => 'PENDING_APPROVAL',
                'reporter_id' => $data['reporterId'],
                'reporter_name' => $data['reporterName'],
                'reporter_nik' => $data['reporterNik'],
            ]);

            if ($involvesVictim) {
                $this->createVictimDocument(
                    $incident,
                    $victimInfo,
                    $data['victimDocs'] ?? null
                );
            }

            return $incident;
        });

        return response()->json(
            (new IncidentResource($this->loadIncident($incident)))->resolve(),
            201
        );
    }

    /**
     * Show an incident.
     */
    public function show(Request $request, Incident $incident)
    {
        if ($this->isSelfOnlyRole($request->user()) && ! $this->ownsIncident($request->user(), $incident)) {
            return response()->json(['message' => 'Anda hanya dapat melihat laporan insiden milik sendiri.'], 403);
        }

        return response()->json(
            (new IncidentResource($this->loadIncident($incident)))->resolve()
        );
    }

    /**
     * Update editable incident fields.
     */
    public function update(Request $request, Incident $incident)
    {
        if ($this->isSelfOnlyRole($request->user()) && ! $this->ownsIncident($request->user(), $incident)) {
            return response()->json(['message' => 'Anda hanya dapat mengubah laporan insiden milik sendiri.'], 403);
        }

        $data = $request->validate([
            'incidentDate' => ['sometimes', 'date'],
            'reportedTo' => ['sometimes', 'string', 'max:255'],
            'departmentId' => ['sometimes', 'nullable', 'uuid', 'exists:departments,id'],
            'k3RepId' => [
                'sometimes',
                'nullable',
                'string',
                'max:50',
                Rule::exists('users', 'user_code')->where(
                    fn ($query) => $query->where('role', 'K3_REP')
                ),
            ],
            'unit' => ['sometimes', 'nullable', 'string', 'max:100'],
            'nopol' => ['sometimes', 'nullable', 'string', 'max:50'],
            'latitude' => ['sometimes', 'nullable', 'required_with:longitude', 'numeric', 'between:-90,90'],
            'longitude' => ['sometimes', 'nullable', 'required_with:latitude', 'numeric', 'between:-180,180'],
            'picName' => ['sometimes', 'string', 'max:255'],
            'picNik' => ['sometimes', 'string', 'max:50'],
            'causeType' => ['sometimes', 'nullable', 'string', 'max:255'],
            'causeNotes' => ['sometimes', 'nullable', 'string'],
            'victimInfo' => ['sometimes', 'nullable', 'array'],
            'victimInfo.victimName' => ['sometimes', 'string', 'max:255'],
            'victimInfo.victimNik' => ['sometimes', 'string', 'max:50'],
            'victimInfo.injuryPart' => ['sometimes', 'nullable', 'string', 'max:255'],
            'victimInfo.victimNotes' => ['sometimes', 'nullable', 'string'],
            'unitInfo' => ['sometimes', 'nullable', 'array'],
            'unitInfo.unitCode' => ['sometimes', 'string', 'max:50'],
            'unitInfo.unitName' => ['sometimes', 'string', 'max:255'],
            'unitInfo.damageLevel' => ['sometimes', 'in:RINGAN,SEDANG,BERAT'],
            'unitInfo.chronology' => ['sometimes', 'nullable', 'string'],
        ]);

        $attributes = [];

        foreach ([
            'incidentDate' => 'incident_date',
            'reportedTo' => 'reported_to',
            'departmentId' => 'department_id',
            'k3RepId' => 'k3_rep_id',
            'unit' => 'unit',
            'nopol' => 'nopol',
            'latitude' => 'latitude',
            'longitude' => 'longitude',
            'picName' => 'pic_name',
            'picNik' => 'pic_nik',
            'causeType' => 'cause_type',
            'causeNotes' => 'cause_notes',
        ] as $input => $column) {
            if (array_key_exists($input, $data)) {
                $attributes[$column] = $data[$input];
            }
        }

        if (array_key_exists('victimInfo', $data) && $this->involvesVictim($incident->incident_type)) {
            $victim = $data['victimInfo'] ?? [];
            $attributes += [
                'victim_name' => $victim['victimName'] ?? $incident->victim_name,
                'victim_nik' => $victim['victimNik'] ?? $incident->victim_nik,
                'injury_part' => $victim['injuryPart'] ?? $incident->injury_part,
                'victim_notes' => $victim['victimNotes'] ?? $incident->victim_notes,
            ];
        }

        if (array_key_exists('unitInfo', $data) && $this->involvesUnit($incident->incident_type)) {
            $unit = $data['unitInfo'] ?? [];
            $attributes += [
                'unit_code' => $unit['unitCode'] ?? $incident->unit_code,
                'unit_name' => $unit['unitName'] ?? $incident->unit_name,
                'damage_level' => $unit['damageLevel'] ?? $incident->damage_level,
                'chronology' => $unit['chronology'] ?? $incident->chronology,
            ];
        }

        $incident->update($attributes);

        return response()->json(
            (new IncidentResource($this->loadIncident($incident->fresh())))->resolve()
        );
    }

    /**
     * Delete an incident.
     */
    public function destroy(Request $request, Incident $incident)
    {
        if ($this->isSelfOnlyRole($request->user()) && ! $this->ownsIncident($request->user(), $incident)) {
            return response()->json(['message' => 'Anda hanya dapat menghapus laporan insiden milik sendiri.'], 403);
        }

        $incident->delete();

        return response()->json(['message' => 'Incident deleted.']);
    }

    /**
     * Approve an incident and record the root cause.
     */
    public function approve(Request $request, Incident $incident)
    {
        $data = $request->validate([
            'incidentType' => ['sometimes', 'in:KORBAN,UNIT,KORBAN_DAN_UNIT'],
            'causeType' => ['required', 'string', 'max:255'],
            'causeNotes' => ['required', 'string'],
            'approverName' => ['nullable', 'string', 'max:255'],
        ]);

        if ($incident->status === 'APPROVED') {
            return response()->json(['message' => 'Insiden sudah disetujui.'], 422);
        }

        $incidentType = $data['incidentType'] ?? $incident->incident_type;
        $approverName = $data['approverName'] ?? $request->user()?->name;

        $incident->update([
            'incident_type' => $incidentType,
            'cause_type' => $data['causeType'],
            'cause_notes' => $data['causeNotes'],
            'status' => 'APPROVED',
            'approved_by' => $approverName,
            'approved_at' => now(),
        ]);

        if ($this->involvesVictim($incidentType) && ! $incident->victimDocument) {
            $this->createVictimDocument($incident, [
                'victimName' => $incident->victim_name,
                'victimNik' => $incident->victim_nik,
            ]);
        }

        return response()->json(
            (new IncidentResource($this->loadIncident($incident->fresh())))->resolve()
        );
    }

    /**
     * Create a CAPA from an incident.
     */
    public function createCapa(Request $request, Incident $incident)
    {
        $data = $request->validate([
            'description' => ['required', 'string'],
            'dueDate' => ['required', 'date'],
            'department' => ['required', 'string', 'max:255'],
            'priority' => ['sometimes', 'in:HIGH,MEDIUM,LOW'],
            'createdBy' => ['nullable', 'string', 'max:255'],
            'actorRole' => ['nullable', 'string', 'max:50'],
        ]);

        $capa = $this->capaManager->create([
            'incident_id' => $incident->id,
            'incident_code' => $incident->incident_code,
            'description' => $data['description'],
            'due_date' => $data['dueDate'],
            'department' => $data['department'],
            'priority' => $data['priority'] ?? 'MEDIUM',
            'created_by' => $data['createdBy'] ?? $request->user()?->name,
            'actor_role' => $data['actorRole'] ?? $request->user()?->role,
        ]);

        return response()->json((new CapaResource($capa))->resolve(), 201);
    }

    /**
     * Update the victim document metadata.
     */
    public function updateVictimDocuments(Request $request, Incident $incident)
    {
        $data = $request->validate([
            'mapsLocation' => ['sometimes', 'nullable', 'string'],
            'policeReportFileName' => ['sometimes', 'nullable', 'string', 'max:255'],
        ]);

        $docs = $incident->victimDocument;

        if (! $docs) {
            return response()->json(['message' => 'Insiden ini tidak memiliki dokumen korban.'], 404);
        }

        $fileName = array_key_exists('policeReportFileName', $data)
            ? $data['policeReportFileName']
            : $docs->police_report_file_name;

        $docs->update([
            'maps_location' => array_key_exists('mapsLocation', $data)
                ? $data['mapsLocation']
                : $docs->maps_location,
            'police_report_file_name' => $fileName,
            'police_report_uploaded_at' => $fileName
                ? ($docs->police_report_uploaded_at ?? now())
                : $docs->police_report_uploaded_at,
        ]);

        return response()->json(
            (new IncidentResource($this->loadIncident($incident->fresh())))->resolve()
        );
    }

    /**
     * Upload a police report file for the incident.
     */
    public function uploadPoliceReport(Request $request, Incident $incident)
    {
        $request->validate([
            'file' => ['required', 'file', 'mimes:pdf,jpg,jpeg,png', 'max:5120'],
        ]);

        $docs = $incident->victimDocument;

        if (! $docs) {
            return response()->json(['message' => 'Insiden ini tidak memiliki dokumen korban.'], 404);
        }

        $path = $request->file('file')->store('police-reports', 'public');

        $docs->update([
            'police_report_file_name' => basename($path),
            'police_report_uploaded_at' => now(),
        ]);

        return response()->json([
            'fileName' => basename($path),
            'url' => Storage::disk('public')->url($path),
            'uploadedAt' => $docs->police_report_uploaded_at?->toIso8601String(),
        ]);
    }

    /**
     * Upload photo documentation for an incident.
     */
    public function uploadDocuments(Request $request, Incident $incident)
    {
        $user = $request->user();
        abort_unless($this->canManageDocuments($user, $incident), 403);

        $data = $request->validate([
            'photos' => ['required', 'array', 'min:1', 'max:8'],
            'photos.*' => ['required', 'image', 'mimes:jpeg,jpg,png,webp', 'max:5120'],
        ]);

        $storedPaths = [];

        try {
            $documents = DB::transaction(function () use ($data, $incident, $user, &$storedPaths) {
                $documents = [];

                /** @var UploadedFile $photo */
                foreach ($data['photos'] as $photo) {
                    $path = $photo->store('incident-documents/'.$incident->id, 'public');

                    if (! $path) {
                        throw new RuntimeException('Gagal menyimpan foto dokumentasi insiden.');
                    }

                    $storedPaths[] = $path;
                    $documents[] = $incident->documents()->create([
                        'file_name' => $photo->getClientOriginalName(),
                        'file_path' => $path,
                        'uploaded_by_id' => $user->user_code,
                        'uploaded_by_name' => $user->name,
                    ]);
                }

                return $documents;
            });
        } catch (Throwable $error) {
            foreach ($storedPaths as $path) {
                Storage::disk('public')->delete($path);
            }

            throw $error;
        }

        return response()->json(
            IncidentDocumentResource::collection(collect($documents))->resolve(),
            201
        );
    }

    private function canManageDocuments(?User $user, Incident $incident): bool
    {
        if (! $user) {
            return false;
        }

        return $user->role === 'K3_SUPER'
            || ($user->role === 'K3_REP' && $incident->pic_nik === $user->nik)
            || ($this->isSelfOnlyRole($user) && $this->ownsIncident($user, $incident));
    }

    private function isSelfOnlyRole(?User $user): bool
    {
        return $user !== null
            && in_array($user->role, ['EMPLOYEE', 'LEADER_DEPT', 'AKTOR_CAPA'], true);
    }

    private function ownsIncident(?User $user, Incident $incident): bool
    {
        if ($user === null) {
            return false;
        }

        return $incident->reporter_id === $user->user_code
            || ($user->nik && $incident->reporter_nik === $user->nik);
    }

    private function involvesVictim(string $incidentType): bool
    {
        return in_array($incidentType, ['KORBAN', 'KORBAN_DAN_UNIT'], true);
    }

    private function involvesUnit(string $incidentType): bool
    {
        return in_array($incidentType, ['UNIT', 'KORBAN_DAN_UNIT'], true);
    }

    private function loadIncident(Incident $incident): Incident
    {
        return $incident->load([
            'area',
            'reporter',
            'departmentRecord',
            'k3Rep',
            'victimDocument',
            'victimDocument.incident.attendanceRecords',
            'documents',
        ]);
    }

    /**
     * @param  array<string, mixed>  $victimInfo
     * @param  array<string, mixed>|null  $docs
     */
    private function createVictimDocument(Incident $incident, array $victimInfo, ?array $docs = null): void
    {
        $victimName = $victimInfo['victimName'] ?? $incident->reporter_name;
        $victimNik = $victimInfo['victimNik'] ?? $incident->reporter_nik;

        $incident->victimDocument()->create([
            'ktp_korban_nik' => data_get($docs, 'ktpKorban.nik', $victimNik),
            'ktp_korban_full_name' => data_get($docs, 'ktpKorban.fullName', $victimName),
            'ktp_korban_number' => data_get($docs, 'ktpKorban.ktpNumber'),
            'ktp_korban_address' => data_get($docs, 'ktpKorban.address'),
            'ktp_korban_source' => data_get($docs, 'ktpKorban.source', 'Data Karyawan HR'),
            'ktp_saksi_nik' => data_get($docs, 'ktpSaksi.nik'),
            'ktp_saksi_full_name' => data_get($docs, 'ktpSaksi.fullName'),
            'ktp_saksi_number' => data_get($docs, 'ktpSaksi.ktpNumber'),
            'ktp_saksi_department' => data_get($docs, 'ktpSaksi.department'),
            'ktp_saksi_source' => data_get($docs, 'ktpSaksi.source', 'Data Karyawan HR'),
            'slip_gaji_period' => data_get($docs, 'slipGaji.period'),
            'slip_gaji_employee_name' => data_get($docs, 'slipGaji.employeeName', $victimName),
            'slip_gaji_bpjs_tk_number' => data_get($docs, 'slipGaji.bpjsTkNumber'),
            'slip_gaji_base_salary_label' => data_get($docs, 'slipGaji.baseSalaryLabel'),
            'slip_gaji_source' => data_get($docs, 'slipGaji.source', 'Data Payroll HR'),
            'maps_location' => data_get($docs, 'mapsLocation'),
            'police_report_file_name' => data_get($docs, 'policeReportFileName'),
        ]);

        foreach ((array) data_get($docs, 'absensi3Hari', []) as $row) {
            $incident->attendanceRecords()->create([
                'date' => $row['date'] ?? now()->toDateString(),
                'fromsys_shift' => $row['fromsysShift'] ?? '-',
                'fromsys_status' => $row['fromsysStatus'] ?? '-',
                'genesys_check_in' => $row['genesysCheckIn'] ?? '-',
                'genesys_check_out' => $row['genesysCheckOut'] ?? '-',
            ]);
        }
    }
}
