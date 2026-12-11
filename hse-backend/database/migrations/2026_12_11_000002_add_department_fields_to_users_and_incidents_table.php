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
        Schema::table('users', function (Blueprint $table) {
            $table->foreignUuid('department_id')
                ->nullable()
                ->after('department')
                ->constrained('departments')
                ->nullOnDelete();
            $table->string('business_unit')
                ->nullable()
                ->after('department_id');
        });

        Schema::table('incidents', function (Blueprint $table) {
            $table->foreignUuid('department_id')
                ->nullable()
                ->after('area_name')
                ->constrained('departments')
                ->nullOnDelete();
            $table->string('k3_rep_id', 50)
                ->nullable()
                ->after('department_id')
                ->index();
            $table->string('unit', 100)
                ->nullable()
                ->after('unit_name');
            $table->string('nopol', 50)
                ->nullable()
                ->after('unit');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('incidents', function (Blueprint $table) {
            $table->dropIndex(['k3_rep_id']);
            $table->dropConstrainedForeignId('department_id');
            $table->dropColumn(['unit', 'nopol']);
        });

        Schema::table('users', function (Blueprint $table) {
            $table->dropConstrainedForeignId('department_id');
            $table->dropColumn('business_unit');
        });
    }
};
