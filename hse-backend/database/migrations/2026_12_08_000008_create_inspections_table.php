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
        Schema::create('inspections', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->string('inspection_code')->unique();
            $table->date('inspection_date')->index();
            $table->string('category')->index();
            $table->foreignUuid('area_id')->nullable()->constrained('master_areas')->nullOnDelete();
            $table->string('area_name');
            $table->string('inspector_name');
            $table->string('inspector_nik');
            $table->text('summary_notes')->nullable();
            $table->string('status')->default('SELESAI')->index();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('inspections');
    }
};
