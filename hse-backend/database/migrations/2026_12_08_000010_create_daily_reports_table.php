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
        Schema::create('daily_reports', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->string('report_code')->unique();
            $table->date('report_date')->index();
            $table->string('author_name');
            $table->string('author_nik');
            $table->string('department');
            $table->string('shift');
            $table->text('summary')->nullable();
            $table->text('issues')->nullable();
            $table->text('next_day_plan')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('daily_reports');
    }
};
