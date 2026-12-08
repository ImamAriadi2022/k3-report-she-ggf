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
        Schema::create('incidents', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->string('incident_code')->unique();
            $table->date('incident_date')->index();
            $table->string('reported_to');
            $table->foreignUuid('area_id')->nullable()->constrained('master_areas')->nullOnDelete();
            $table->string('area_name');
            $table->string('pic_name');
            $table->string('pic_nik');
            $table->string('incident_type');

            // Data korban (nullable, hanya untuk tipe KORBAN / KORBAN_DAN_UNIT)
            $table->string('victim_name')->nullable();
            $table->string('victim_nik')->nullable();
            $table->string('injury_part')->nullable();
            $table->text('victim_notes')->nullable();

            // Data unit (nullable, hanya untuk tipe UNIT / KORBAN_DAN_UNIT)
            $table->string('unit_code')->nullable();
            $table->string('unit_name')->nullable();
            $table->string('damage_level')->nullable();
            $table->text('chronology')->nullable();

            $table->string('status')->default('PENDING_APPROVAL')->index();
            $table->string('reporter_id');
            $table->string('reporter_name');
            $table->string('reporter_nik');
            $table->string('cause_type')->nullable();
            $table->text('cause_notes')->nullable();
            $table->string('approved_by')->nullable();
            $table->timestamp('approved_at')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('incidents');
    }
};
