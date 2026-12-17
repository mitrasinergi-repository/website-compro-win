<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Service extends Model
{
     protected $fillable = [
        'title_id',
        'title_en',
        'detail_id',
        'detail_en',
        'icon',
        'sort_order',
        'gallery_id',

    ];

    protected $casts = [
        'gallery_id' => 'integer',
        'sort_order' => 'integer',
    ];

    public function gallery(): BelongsTo
    {
        return $this->belongsTo(Gallery::class, 'gallery_id');
    }
}
