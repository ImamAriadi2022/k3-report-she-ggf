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
        Schema::create('capa_logs', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('capa_id')->constrained('capas')->cascadeOnDelete();
            $table->string('capa_code')->index();
            $table->timestamp('timestamp');
            $table->string('actor_name');
            $table->string('actor_role');
            $table->string('action');
            $table->string('from_status')->nullable();
            $table->string('to_status');
            $table->text('notes')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('capa_logs');
    }
};
