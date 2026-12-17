<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class PageSection extends Model
{
    protected $fillable = [
        'section_key',
        'title_id',
        'title_en',
        'description_id',
        'description_en',
    ];

    public static function forKey(string $key, array $defaults = []): self
    {
        return static::firstOrCreate(
            ['section_key' => $key],
            $defaults
        );
    }
}