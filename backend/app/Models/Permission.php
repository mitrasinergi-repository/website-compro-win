<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Permission extends Model
{
    public $timestamps = false;

    protected $fillable = [
        'module',
        'route',
    ];

    public function groups()
    {
        return $this->belongsToMany(UserGroup::class, 'group_permissions', 'permission_id', 'group_id');
    }
}