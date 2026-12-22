<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Client extends Model
{
    protected $table = 'clients';

    protected $fillable = [
        'name',
        'logo',
        'website_url',
        'show_on_compro',
        'sort_order',
    ];

    protected $casts = [
        'show_on_compro' => 'boolean',
        'sort_order' => 'integer',
    ];

    protected $appends = ['logo_url'];

    public function getLogoUrlAttribute(): ?string
    {
        return ! empty($this->logo) ? asset('storage/' . $this->logo) : null;
    }
}
