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
        Schema::create('master_areas', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->string('area_code')->unique();
            $table->string('area_name');
            $table->string('location');
            $table->string('k3_rep_name');
            $table->string('k3_rep_nik')->index();
            $table->string('k3_rep_email');
            $table->string('status')->default('ACTIVE')->index();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('master_areas');
    }
};
