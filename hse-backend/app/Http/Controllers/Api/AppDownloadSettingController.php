<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AppDownloadSetting;
use Illuminate\Http\Request;

class AppDownloadSettingController extends Controller
{
    /**
     * Public endpoint for /download page.
     */
    public function publicShow()
    {
        $setting = AppDownloadSetting::query()->first();

        return response()->json([
            'appName' => $setting?->app_name ?? 'GGF Genesys HSE',
            'version' => $setting?->version ?? 'v2.4.1',
            'androidUrl' => $setting?->android_url ?: null,
            'iosUrl' => $setting?->ios_url ?: null,
            'updatedAt' => $setting?->updated_at?->toISOString(),
        ]);
    }

    /**
     * Update Play Store & App Store links (DEVELOPER only).
     */
    public function update(Request $request)
    {
        if ($request->user()?->role !== 'DEVELOPER') {
            abort(403, 'Akses khusus untuk akun Developer.');
        }

        $data = $request->validate([
            'appName' => ['nullable', 'string', 'max:120'],
            'version' => ['nullable', 'string', 'max:40'],
            'androidUrl' => ['nullable', 'url', 'max:500'],
            'iosUrl' => ['nullable', 'url', 'max:500'],
        ]);

        $setting = AppDownloadSetting::query()->first() ?? new AppDownloadSetting();
        $setting->app_name = $data['appName'] ?: 'GGF Genesys HSE';
        $setting->version = $data['version'] ?: 'v2.4.1';
        $setting->android_url = $data['androidUrl'] ?: null;
        $setting->ios_url = $data['iosUrl'] ?: null;
        $setting->save();

        return response()->json([
            'appName' => $setting->app_name,
            'version' => $setting->version,
            'androidUrl' => $setting->android_url,
            'iosUrl' => $setting->ios_url,
            'updatedAt' => $setting->updated_at?->toISOString(),
        ]);
    }
}
