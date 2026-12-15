<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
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
        'about_image_1_id',
        'about_image_2_id',
        'about_image_3_id',
        'vision_mission_image_id',
    ];

    public function aboutImage1(): BelongsTo
    {
        return $this->belongsTo(Gallery::class, 'about_image_1_id');
    }

    public function aboutImage2(): BelongsTo
    {
        return $this->belongsTo(Gallery::class, 'about_image_2_id');
    }

    public function aboutImage3(): BelongsTo
    {
        return $this->belongsTo(Gallery::class, 'about_image_3_id');
    }

    public function visionMissionImage(): BelongsTo
    {
        return $this->belongsTo(Gallery::class, 'vision_mission_image_id');
    }
}
