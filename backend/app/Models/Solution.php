<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Solution extends Model
{
    protected $fillable = [
        'icon',
        'title_id',
        'title_en',
        'short_description_id',
        'short_description_en',
        'full_description_id',
        'full_description_en',
        'sort_order',
    ];
}
