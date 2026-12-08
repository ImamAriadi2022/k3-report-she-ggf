<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class IncidentVictimDocumentResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'ktpKorban' => [
                'nik' => $this->ktp_korban_nik,
                'fullName' => $this->ktp_korban_full_name,
                'ktpNumber' => $this->ktp_korban_number,
                'address' => $this->ktp_korban_address,
                'source' => $this->ktp_korban_source,
            ],
            'ktpSaksi' => [
                'nik' => $this->ktp_saksi_nik,
                'fullName' => $this->ktp_saksi_full_name,
                'ktpNumber' => $this->ktp_saksi_number,
                'department' => $this->ktp_saksi_department,
                'source' => $this->ktp_saksi_source,
            ],
            'slipGaji' => [
                'period' => $this->slip_gaji_period,
                'employeeName' => $this->slip_gaji_employee_name,
                'bpjsTkNumber' => $this->slip_gaji_bpjs_tk_number,
                'baseSalaryLabel' => $this->slip_gaji_base_salary_label,
                'source' => $this->slip_gaji_source,
            ],
            'absensi3Hari' => IncidentAttendanceRecordResource::collection(
                $this->incident?->attendanceRecords ?? collect()
            )->resolve(),
            'mapsLocation' => $this->maps_location,
            'policeReportFileName' => $this->police_report_file_name,
            'policeReportUploadedAt' => $this->police_report_uploaded_at?->toIso8601String(),
        ];
    }
}
