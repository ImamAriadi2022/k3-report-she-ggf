<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('incident_victim_documents', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('incident_id')->unique()->constrained('incidents')->cascadeOnDelete();

            // KTP Korban
            $table->string('ktp_korban_nik')->nullable();
            $table->string('ktp_korban_full_name')->nullable();
            $table->string('ktp_korban_number')->nullable();
            $table->text('ktp_korban_address')->nullable();
            $table->string('ktp_korban_source')->nullable();

            // KTP Saksi
            $table->string('ktp_saksi_nik')->nullable();
            $table->string('ktp_saksi_full_name')->nullable();
            $table->string('ktp_saksi_number')->nullable();
            $table->string('ktp_saksi_department')->nullable();
            $table->string('ktp_saksi_source')->nullable();

            // Slip Gaji
            $table->string('slip_gaji_period')->nullable();
            $table->string('slip_gaji_employee_name')->nullable();
            $table->string('slip_gaji_bpjs_tk_number')->nullable();
            $table->string('slip_gaji_base_salary_label')->nullable();
            $table->string('slip_gaji_source')->nullable();

            $table->text('maps_location')->nullable();
            $table->string('police_report_file_name')->nullable();
            $table->timestamp('police_report_uploaded_at')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('incident_victim_documents');
    }
};
