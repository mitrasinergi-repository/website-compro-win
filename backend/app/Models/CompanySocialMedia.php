<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class CompanySocialMedia extends Model
{
    protected $fillable = [
        'platform',
        'url',
        'sort_order',
    ];
}
