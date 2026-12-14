<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Project extends Model
{
    protected $fillable = [
        'category_id',
        'title',
        'title_en',
        'slug',
        'client_name',
        'project_year',
        'summary',
        'summary_en',
        'description',
        'description_en',
        'is_featured',
        'show_on_compro',
        'sort_order',
    ];

    protected $casts = [
        'is_featured' => 'boolean',
        'show_on_compro' => 'boolean',
        'sort_order' => 'integer',
    ];

    protected $appends = ['cover_url'];

    public function category(): BelongsTo
    {
        return $this->belongsTo(ProjectCategory::class, 'category_id');
    }

    public function images(): HasMany
    {
        return $this->hasMany(ProjectImage::class, 'project_id')
            ->orderByDesc('is_primary')
            ->orderBy('sort_order')
            ->orderBy('id');
    }

    public function getCoverUrlAttribute(): ?string
    {
        if ($this->relationLoaded('images')) {
            $primary = $this->images->firstWhere('is_primary', true) ?? $this->images->first();
            return $primary?->image_url;
        }

        $first = $this->images()->first();
        return $first?->image_url;
    }

    public function scopeVisiblePublic(Builder $query): Builder
    {
        return $query->where('show_on_compro', true)
            ->with(['category', 'images'])
            ->orderBy('sort_order')
            ->orderByDesc('created_at')
            ->orderByDesc('id');
    }
}