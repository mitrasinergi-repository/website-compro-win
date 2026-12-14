<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Service extends Model
{
     protected $fillable = [
        'title_id',
        'title_en',
        'detail_id',
        'detail_en',
        'icon',
        'sort_order',
    ];
}
