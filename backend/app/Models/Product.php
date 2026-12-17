<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Product extends Model
{
    protected $fillable = [
        'category_id',
        'name',
        'name_en',
        'slug',
        'industry_tag',
        'industry_tag_en',
        'principal_name',
        'summary',
        'summary_en',
        'description',
        'description_en',
        'features',
        'features_en',
        'image',
        'datasheet',
        'is_featured',
        'show_on_compro',
        'sort_order',
    ];

    protected $casts = [
        'features' => 'array',
        'features_en' => 'array',
        'is_featured' => 'boolean',
        'show_on_compro' => 'boolean',
        'sort_order' => 'integer',
    ];

    protected $appends = ['image_url', 'datasheet_url'];

    public function category(): BelongsTo
    {
        return $this->belongsTo(ProductCategory::class, 'category_id');
    }

    public function getImageUrlAttribute(): ?string
    {
        return ! empty($this->image) ? asset('storage/' . $this->image) : null;
    }

    public function getDatasheetUrlAttribute(): ?string
    {
        return ! empty($this->datasheet) ? asset('storage/' . $this->datasheet) : null;
    }

    public function scopeVisiblePublic(Builder $query): Builder
    {
        return $query->where('show_on_compro', true)
            ->with('category')
            ->orderBy('sort_order')
            ->orderByDesc('created_at')
            ->orderByDesc('id');
    }
}