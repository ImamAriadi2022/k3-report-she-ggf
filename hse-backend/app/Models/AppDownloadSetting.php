<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class AppDownloadSetting extends Model
{
    use HasFactory;

    protected $fillable = [
        'app_name',
        'version',
        'android_url',
        'ios_url',
    ];
}
