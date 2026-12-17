<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class HeroSlide extends Model
{
    public const FIXED_SECONDARY_LABEL_ID = 'Hubungi Tim Kami';
    public const FIXED_SECONDARY_LABEL_EN = 'Contact Our Team';
    public const FIXED_SECONDARY_URL = '/contact';

    protected $table = 'hero_slides';

    protected $fillable = [
        'image',
        'title_id',
        'title_en',
        'description_id',
        'description_en',
        'primary_btn_label_id',
        'primary_btn_label_en',
        'primary_btn_url',
        'secondary_btn_label_id',
        'secondary_btn_label_en',
        'secondary_btn_url',
        'sort_order',
        'is_active',
    ];

    protected $casts = [
        'sort_order' => 'integer',
        'is_active' => 'boolean',
    ];

    protected $appends = ['image_url'];

    public function getImageUrlAttribute(): ?string
    {
        return ! empty($this->image) ? asset('storage/' . $this->image) : null;
    }
}