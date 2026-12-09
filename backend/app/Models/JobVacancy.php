<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Builder;

class JobVacancy extends Model
{
    protected $table = 'job_vacancies';

    protected $fillable = [
        'title',
        'title_en',
        'departments',
        'departments_en',
        'employment_type',
        'employment_type_en',
        'location',
        'location_en',
        'specifications',
        'specifications_en',
        'expires_at',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'specifications' => 'array',
            'specifications_en' => 'array',
            'expires_at' => 'date:Y-m-d',
            'is_active' => 'boolean',
        ];
    }

    public function scopeActivePublic(Builder $query): Builder
    {
        return $query
            ->where('is_active', true)
            ->where(function (Builder $q) {
                $q->whereNull('expires_at')
                    ->orWhereDate('expires_at', '>=', today());
            });
    }
}
