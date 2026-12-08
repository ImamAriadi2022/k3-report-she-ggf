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
        Schema::create('capas', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->string('capa_code')->unique();
            $table->foreignUuid('incident_id')->nullable()->constrained('incidents')->nullOnDelete();
            $table->string('incident_code')->nullable();
            $table->text('description');
            $table->date('due_date')->index();
            $table->string('department')->index();
            $table->string('priority')->default('MEDIUM');
            $table->string('status')->default('OPEN')->index();
            $table->string('created_by');

            $table->string('assignee_id')->nullable();
            $table->string('assignee_name')->nullable();
            $table->string('delegated_by')->nullable();
            $table->timestamp('delegated_at')->nullable();

            $table->text('evidence_photo_url')->nullable();
            $table->string('evidence_file_name')->nullable();
            $table->text('evidence_notes')->nullable();
            $table->timestamp('submitted_at')->nullable();

            $table->string('verified_by')->nullable();
            $table->timestamp('verified_at')->nullable();
            $table->text('revision_note')->nullable();

            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('capas');
    }
};
