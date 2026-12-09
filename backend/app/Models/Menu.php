<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Menu extends Model
{
    protected $fillable = [
        'title',
        'route',
        'icon',
        'is_dropdown',
        'parent_id',
        'sort_order',
        'is_active',
    ];

    protected $casts = [
        'is_dropdown' => 'boolean',
        'sort_order' => 'integer',
        'parent_id' => 'integer',
        'is_active' => 'boolean',
    ];

    public function children()
    {
        return $this->hasMany(Menu::class, 'parent_id')
            ->orderBy('sort_order')
            ->orderBy('id');
    }

    public function parent()
    {
        return $this->belongsTo(Menu::class, 'parent_id');
    }
}