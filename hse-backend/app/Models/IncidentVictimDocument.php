<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class IncidentVictimDocument extends Model
{
    use HasFactory, HasUuids;

    protected $fillable = [
        'incident_id',
        'ktp_korban_nik',
        'ktp_korban_full_name',
        'ktp_korban_number',
        'ktp_korban_address',
        'ktp_korban_source',
        'ktp_saksi_nik',
        'ktp_saksi_full_name',
        'ktp_saksi_number',
        'ktp_saksi_department',
        'ktp_saksi_source',
        'slip_gaji_period',
        'slip_gaji_employee_name',
        'slip_gaji_bpjs_tk_number',
        'slip_gaji_base_salary_label',
        'slip_gaji_source',
        'maps_location',
        'police_report_file_name',
        'police_report_uploaded_at',
    ];

    protected $casts = [
        'police_report_uploaded_at' => 'datetime',
    ];

    public function incident(): BelongsTo
    {
        return $this->belongsTo(Incident::class, 'incident_id');
    }
}
