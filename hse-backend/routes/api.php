<?php

use App\Http\Controllers\Api\AppDownloadSettingController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\CapaController;
use App\Http\Controllers\Api\DailyReportController;
use App\Http\Controllers\Api\IncidentController;
use App\Http\Controllers\Api\InspectionController;
use App\Http\Controllers\Api\MasterAreaController;
use App\Http\Controllers\Api\PlatformFeatureController;
use App\Http\Controllers\Api\UserController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
|
| All routes are prefixed with /api by the framework. JSON payloads use
| camelCase keys to match the existing React frontend types.
|
*/

Route::post('auth/login', [AuthController::class, 'login']);

// Public endpoints used by the guest incident report & download pages.
Route::get('public/master-areas', [MasterAreaController::class, 'publicIndex']);
Route::post('public/incidents', [IncidentController::class, 'store']);
Route::get('public/platform-features', [PlatformFeatureController::class, 'publicIndex']);
Route::get('public/app-download-settings', [AppDownloadSettingController::class, 'publicShow']);

// Daily reports can be viewed without a login; mutations remain protected below.
Route::get('daily-reports', [DailyReportController::class, 'index']);
Route::get('daily-reports/{dailyReport}', [DailyReportController::class, 'show']);

Route::middleware('auth.token')->group(function () {
    Route::get('auth/me', [AuthController::class, 'me']);
    Route::post('auth/logout', [AuthController::class, 'logout']);

    Route::get('users', [UserController::class, 'index']);
    Route::get('users/{user}', [UserController::class, 'show']);

    // Master areas & K3 Rep grouping
    Route::get('master-areas/grouped-by-k3-rep', [MasterAreaController::class, 'groupedByK3Rep']);
    Route::post('master-areas/k3-reps', [MasterAreaController::class, 'saveK3Rep']);
    Route::delete('master-areas/k3-reps/{nik}', [MasterAreaController::class, 'destroyByK3Rep']);
    Route::apiResource('master-areas', MasterAreaController::class)
        ->parameters(['master-areas' => 'area']);

    // Incidents
    Route::post('incidents/{incident}/approve', [IncidentController::class, 'approve']);
    Route::post('incidents/{incident}/capa', [IncidentController::class, 'createCapa']);
    Route::patch('incidents/{incident}/victim-documents', [IncidentController::class, 'updateVictimDocuments']);
    Route::post('incidents/{incident}/police-report', [IncidentController::class, 'uploadPoliceReport']);
    Route::apiResource('incidents', IncidentController::class);

    // CAPA workflow
    Route::get('capas/my-tasks', [CapaController::class, 'myTasks']);
    Route::get('capas/stats', [CapaController::class, 'stats']);
    Route::post('capas/{capa}/delegate', [CapaController::class, 'delegate']);
    Route::post('capas/{capa}/start', [CapaController::class, 'start']);
    Route::post('capas/{capa}/submit', [CapaController::class, 'submitEvidence']);
    Route::post('capas/{capa}/verify', [CapaController::class, 'verify']);
    Route::post('capas/{capa}/reject', [CapaController::class, 'reject']);
    Route::get('capas/{capa}/logs', [CapaController::class, 'logs']);
    Route::apiResource('capas', CapaController::class);

    // Inspections
    Route::post('inspections/{inspection}/capa', [InspectionController::class, 'createCapa']);
    Route::apiResource('inspections', InspectionController::class);

    // Daily reports
    Route::apiResource('daily-reports', DailyReportController::class)
        ->except(['index', 'show'])
        ->parameters(['daily-reports' => 'dailyReport']);

    // Developer: Website & Mobile feature comparison CRUD & Store links
    Route::apiResource('platform-features', PlatformFeatureController::class)
        ->except(['show']);
    Route::put('app-download-settings', [AppDownloadSettingController::class, 'update']);
});
