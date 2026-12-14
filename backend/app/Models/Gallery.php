<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Gallery extends Model
{
    protected $table = 'gallery';

    protected $fillable = [
        'category_id',
        'placement_id',
        'title_id',
        'title_en',
        'description_id',
        'description_en',
        'image',
        'sort_order',
    ];

    protected $casts = [
        'category_id' => 'integer',
        'placement_id' => 'integer',
        'sort_order' => 'integer',
    ];

    protected $appends = ['image_url'];

    public function getImageUrlAttribute(): ?string
    {
        return ! empty($this->image) ? asset('storage/' . $this->image) : null;
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(GalleryCategory::class, 'category_id');
    }

    public function placement(): BelongsTo
    {
        return $this->belongsTo(GalleryPlacement::class, 'placement_id');
    }
}