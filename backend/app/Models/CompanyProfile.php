<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class CompanyProfile extends Model
{
    protected $fillable = [
        'company_name',
        'address',
        'phone',
        'email',
        'google_maps_url',
        'company_profile_video_url',
        'about_description_id',
        'about_description_en',
        'vision_id',
        'vision_en',
        'mission_id',
        'mission_en',
        'tagline_id',
        'tagline_en',
        'tagline_subtitle_id',
        'tagline_subtitle_en',
    ];
}
