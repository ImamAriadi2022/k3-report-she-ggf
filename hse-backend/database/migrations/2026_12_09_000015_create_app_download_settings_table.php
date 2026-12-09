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
        Schema::create('app_download_settings', function (Blueprint $table) {
            $table->id();
            $table->string('app_name', 120)->default('GGF Genesys HSE');
            $table->string('version', 40)->default('v2.4.1');
            $table->string('android_url', 500)->nullable();
            $table->string('ios_url', 500)->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('app_download_settings');
    }
};
