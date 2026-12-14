<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class CompanyValue extends Model
{
    protected $fillable = [
        'icon',
        'title_id',
        'title_en',
        'description_id',
        'description_en',
        'sort_order',
    ];
}
