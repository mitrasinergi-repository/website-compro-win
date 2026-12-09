<?php

namespace App\Models;

use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Illuminate\Support\Facades\DB;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    use HasFactory, Notifiable;

    protected $fillable = [
        'name',
        'username',
        'password',
        'group_id',
        'phone',
        'photo',
        'is_active',
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];

    protected function casts(): array
    {
        return [
            'is_active' => 'boolean',
            'password' => 'hashed',
        ];
    }

    public function group()
    {
        return $this->belongsTo(UserGroup::class, 'group_id');
    }

    // Daftar route yang boleh diakses user (di-cache per request)
    public function permissionRoutes(): array
    {
        return once(function () {
            if (! $this->group_id) {
                return [];
            }

            // Super Admin (group_id = 1) selalu memiliki akses ke seluruh route/permission
            if ((int) $this->group_id === 1) {
                return DB::table('permissions')->pluck('route')->all();
            }

            return DB::table('group_permissions')
                ->join('permissions', 'permissions.id', '=', 'group_permissions.permission_id')
                ->where('group_permissions.group_id', $this->group_id)
                ->pluck('permissions.route')
                ->all();
        });
    }

    public function canAccess(string $route): bool
    {
        if ((int) $this->group_id === 1) {
            return true;
        }

        return in_array(trim($route, '/'), $this->permissionRoutes(), true);
    }
}